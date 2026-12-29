"""Bundle the corresponding project source for the in-game download."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
with ZipFile(root / "source.zip", "w", ZIP_DEFLATED) as archive:
    for item in sorted(root.rglob("*")):
        rel = item.relative_to(root)
        if not item.is_file() or rel.parts[0] in ("node_modules", ".git", "__pycache__"):
            continue
        if rel.as_posix() == "source.zip" or item.suffix.lower() in (".exe", ".log"):
            continue
        if len(rel.parts) > 1 and rel.parts[0] not in ("app", "vendor", "licenses"):
            continue
        archive.write(item, Path("KnightShift") / rel)
