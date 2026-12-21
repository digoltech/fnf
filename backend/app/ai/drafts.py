"""Offline example plus an opt-in OpenAI-compatible endpoint (including LiteLLM proxy)."""

import json
import re

import httpx

from app.config import settings
from app.engine.schema import Graph


def sample(field="priority", value="high"):
    return Graph.model_validate(
        dict(
            name="Lead triage",
            nodes=[
                dict(id="start", kind="manual", label="New lead", x=0, y=118),
                dict(
                    id="tag",
                    kind="set",
                    label="Tag source",
                    field="source",
                    value="Website",
                    x=226,
                    y=118,
                ),
                dict(
                    id="check",
                    kind="if",
                    label="Check priority",
                    field=field,
                    value=value,
                    x=452,
                    y=118,
                ),
                dict(
                    id="alert",
                    kind="notify",
                    label="Alert sales",
                    value="A lead needs attention",
                    x=690,
                    y=30,
                ),
                dict(
                    id="later",
                    kind="set",
                    label="Queue follow-up",
                    field="status",
                    value="follow-up",
                    x=690,
                    y=206,
                ),
            ],
            edges=[
                dict(source="start", target="tag"),
                dict(source="tag", target="check"),
                dict(source="check", target="alert", port="yes"),
                dict(source="check", target="later", port="no"),
            ],
        )
    )


async def draft(prompt: str) -> Graph:
    if not settings.ai_model:
        match = re.search(r"([A-Za-z]\w*)\s*=\s*([\w-]+)", prompt)
        return sample(*match.groups()) if match else sample()
    headers = {"Authorization": f"Bearer {settings.ai_key.get_secret_value()}"}
    instruction = (
        "Return only JSON matching this workflow schema. Exactly one manual trigger. if tests exact equality, requires yes and no routes. stop is terminal. All other nodes use next. No loops. Keep nodes 225px apart. "
        + json.dumps(Graph.model_json_schema())
    )
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            settings.ai_url.rstrip("/") + "/chat/completions",
            headers=headers,
            json={
                "model": settings.ai_model,
                "messages": [
                    {"role": "system", "content": instruction},
                    {"role": "user", "content": prompt},
                ],
                "response_format": {"type": "json_object"},
            },
        )
        r.raise_for_status()
        return Graph.model_validate_json(r.json()["choices"][0]["message"]["content"])
