"""Run from the repository root using Python 3.13."""
import csv
from pathlib import Path

rows=list(csv.DictReader(Path("docs/tasks.csv").read_text(encoding="utf-8").splitlines()))
assert len(rows)==69
for role in ("Backend","AI","Frontend","PM"):
    hours=[sum(int(r[role]) for r in rows if r["Phase"]==str(p)) for p in range(1,7)]
    assert hours==[26,41,36,36,35,30],(role,hours)
print("69 tasks, 816 planned hours plus 144 hours of contingency")
