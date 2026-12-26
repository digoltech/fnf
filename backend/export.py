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
    target = Path(__file__).resolve().parent.parent / path
    # Create the directory rather than assuming it: a fresh clone has no
    # examples/ until this script writes it, and CI compares these files with
    # `git diff --exit-code`, so a missing directory fails the run with a
    # traceback instead of a diff.
    target.parent.mkdir(parents=True, exist_ok=True)
    # newline="\n" so a Windows and a Linux run produce byte-identical files.
    # Without it, Python rewrites every newline as CRLF on Windows and CI's
    # `git diff --exit-code` on these paths reports a change that is not one.
    with target.open("w", encoding="utf-8", newline="\n") as handle:
        handle.write(json.dumps(data, indent=2) + "\n")
