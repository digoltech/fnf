import json
from pathlib import Path

from app.ai.drafts import sample
from app.engine.schema import Graph
from app.main import app

for path, data in [
    ("contracts/openapi.json", app.openapi()),
    ("contracts/graph.schema.json", Graph.model_json_schema()),
    ("examples/lead.json", sample().model_dump()),
    ("examples/input.json", {"priority": "high", "name": "Demo Lead"}),
]:
    (Path(__file__).resolve().parent.parent / path).write_text(
        json.dumps(data, indent=2) + "\n", encoding="utf-8"
    )
