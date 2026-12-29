"""Write a sha256sum-compatible SHA256SUMS.txt for every file in a directory."""
import hashlib
import sys
from pathlib import Path

directory = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
lines = []
for path in sorted(directory.iterdir()):
    if path.is_file() and path.name != "SHA256SUMS.txt":
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        lines.append(f"{digest}  {path.name}\n")
(directory / "SHA256SUMS.txt").write_text("".join(lines), encoding="ascii", newline="\n")
print("".join(lines), end="")
