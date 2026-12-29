"""Fail the build if the legacy product name appears anywhere it should not.

Scans every git-tracked text file plus generated UI output, and optionally
the text members of a source archive (--zip source.zip). The single allowed
occurrence is the pre-2.5 save-folder name that main_windows.go reads (never
writes or deletes) to migrate existing games.json files. Each allowed hit is
printed so release notes can list it.
"""
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
# Case-insensitive, tolerant of spaces, dots, dashes and underscores.
PATTERN = re.compile(r"knight[\s_.-]*shift", re.IGNORECASE)
# (path suffix, exact text that must be on the line). Split so this file
# never matches its own pattern.
ALLOWED = [("main_windows.go", "legacyName = \"" + "Knight" + "Shift\"")]
GENERATED = ["app/bundle.js"]


def tracked_files():
    out = subprocess.run(
        ["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True
    ).stdout.decode("utf-8")
    return [p for p in out.split("\0") if p]


def scan(name, data, problems, exceptions):
    if PATTERN.search(name):
        problems.append(f"{name}: file name contains the legacy name")
    if b"\0" in data[:8192]:
        return  # binary; covered by the archive and artifact scans
    text = data.decode("utf-8", errors="replace")
    for number, line in enumerate(text.splitlines(), 1):
        if not PATTERN.search(line):
            continue
        entry = f"{name}:{number}: {line.strip()}"
        if any(name.endswith(path) and snippet in line for path, snippet in ALLOWED):
            exceptions.append(entry)
        else:
            problems.append(entry)


def main(argv):
    problems, exceptions = [], []
    paths = sorted(set(tracked_files() + [p for p in GENERATED if (ROOT / p).is_file()]))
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
