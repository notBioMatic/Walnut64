"""Reject retired branding in paths, app source, Windows resources and archives."""
import os
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
PATTERN = re.compile(r"(?:knight[\s_.-]*shift|wood[\s_.-]*push)", re.IGNORECASE)
# Exact migration declarations only. A matching string in UI text must fail.
ALLOWED = {
    "persistence.go": {'legacyName = "Knight' + 'Shift"', 'previousName = "Wood' + 'push"'},
    "installer/Walnut64.iss": {'#define PreviousName "Wood' + 'push"'},
}
GENERATED = ["app/bundle.js"]


def source_files():
    # Source ZIPs have no Git index. Scan the unpacked project without build
    # output or locally installed dependencies, even inside another checkout.
    if not (ROOT / ".git").exists():
        paths = []
        for directory, dirs, files in os.walk(ROOT):
            dirs[:] = [d for d in dirs if d not in {
                ".git", "node_modules", "dist", "staging", "__pycache__",
            }]
            for name in files:
                path = (Path(directory) / name).relative_to(ROOT)
                if path.as_posix() != "source.zip":
                    paths.append(path.as_posix())
        return paths
    out = subprocess.run(
        ["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True
    ).stdout.decode("utf-8")
    return [p for p in out.split("\0") if p]


def scan(name, data, problems, exceptions):
    if PATTERN.search(name):
        problems.append(f"{name}: file name contains the legacy name")
    if b"\0" in data[:8192]:
        if name.endswith(".syso") and PATTERN.search(data.replace(b"\0", b"").decode("latin1")):
            problems.append(f"{name}: stale Windows metadata")
        return
    text = data.decode("utf-8", errors="replace")
    for number, line in enumerate(text.splitlines(), 1):
        if not PATTERN.search(line):
            continue
        entry = f"{name}:{number}: {line.strip()}"
        rel = name.split("!Walnut64/", 1)[-1]
        if " ".join(line.split()) in ALLOWED.get(rel, set()):
            exceptions.append(entry)
        else:
            problems.append(entry)


def main(argv):
    problems, exceptions = [], []
    paths = sorted(set(source_files() + [p for p in GENERATED if (ROOT / p).is_file()]))
    for rel in paths:
        path = ROOT / rel
        if path.is_file() and not path.is_symlink():
            scan(rel, path.read_bytes(), problems, exceptions)
    if "--zip" in argv:
        archive = ROOT / argv[argv.index("--zip") + 1]
        with ZipFile(archive) as zf:
            for member in zf.namelist():
                if not member.endswith(".zip"):
                    scan(f"{archive.name}!{member}", zf.read(member), problems, exceptions)
    for entry in exceptions:
        print(f"allowed (save migration): {entry}")
    if problems:
        print("Legacy product name found:", file=sys.stderr)
        for entry in problems:
            print(f"  {entry}", file=sys.stderr)
        return 1
    print(f"Branding check passed ({len(paths)} files, {len(exceptions)} allowed exception(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
