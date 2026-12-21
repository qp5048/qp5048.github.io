"""Write source/files.json: every tracked file with its size, for the /source/ viewer.

Run from the repo root after adding or removing files:  py source/tools/index-files.py
The local pre-commit hook runs it too.
"""
import json
import pathlib
import subprocess

root = pathlib.Path(__file__).resolve().parents[2]
out = root / "source" / "files.json"

paths = subprocess.run(
    ["git", "ls-files", "-z"], cwd=root, capture_output=True, check=True
).stdout.decode("utf-8").split("\0")

files = []
for p in sorted(x for x in paths if x):
    f = root / p
    if not f.is_file() or p == "source/files.json":
        continue
    files.append([p, f.stat().st_size])

out.write_text(json.dumps({"files": files}, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(files)} files -> {out.relative_to(root)}")
