"""Bundle the corresponding Walnut64 project source for in-game download.

Only explicitly allowlisted paths are archived, so secrets (.env, tokens),
build output (dist/, staging/, *.exe) and editor junk can never leak in.
"""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
ROOT_FILES = {
    "stockfish-18-source.zip", "stockfish-19-source.zip", "frame_windows.go",
    "i18n.js", "i18n.test.js", "engines.js",
    "analysis.js", "analysis.test.js", "sound.js", "fullscreen_windows.go",
    "BRANDING.md", "CREDITS.md", "LICENSE", "README.md", "RELEASING.md", "ROADMAP.md",
    "app.manifest", "carve.cjs", "check_branding.py", "display-prefs.js",
    "display-prefs.test.js", "display.js",
    "engine.js", "engine.test.js", "game.js", "go.mod",
    "go.sum", "icon.ico", "icon.svg", "js-sources.zip", "main_linux.go",
    "main_windows.go", "lan-sync.js", "lan-sync.test.js", "material.ts",
    "package-lock.json", "package.json", "package.py", "package_test.py",
    "persistence.go", "rsrc_windows_amd64.syso", "server.go", "server_test.go",
    "stockfish-source.zip", "storage.js", "storage.test.js", "timber.cjs",
    "winres.json",
}
README_ASSETS = {
    "docs/readme/analysis.svg",
    "docs/readme/build.svg",
    "docs/readme/walnut64-download.svg",
    "docs/readme/walnut64-270-dark.webp",
    "docs/readme/walnut64-270-light.webp",
    "docs/readme/license.svg",
    "docs/readme/play.svg",
    "docs/readme/roadmap.svg",
    "docs/readme/walnut64-dark.svg",
    "docs/readme/walnut64-light.svg",
}
INSTALLER_FILES = {
    "installer/Walnut64.iss", "installer/build-release.ps1", "installer/sha256sums.py",
}
LICENSE_FILES = {
    "AUTHORS", "Copying.txt", "History.scala.txt", "WebView2Loader.txt",
    "chess.js.txt", "chessground.txt", "ibm-plex-mono.txt", "inter.txt",
    "lila.md", "lucide.txt",
}
APP_FILES = {
    "app/play.css", "app/marble.svg",
    "app/base.css", "app/book.json", "app/bundle.js", "app/dusk.svg",
    "app/grain.png", "app/index.html", "app/inter.woff2", "app/knight.svg",
    "app/stockfish-18-lite-single.js", "app/stockfish-18-lite-single.wasm",
    "app/stockfish-19-lite-single.js", "app/stockfish-19-lite-single.wasm",
    "app/mono.woff2", "app/stockfish-17.1-lite-single-03e3232.js",
    "app/stockfish-17.1-lite-single-03e3232.wasm", "app/style.css",
    "app/theme.css", "app/theme.js", "app/theme.test.js",
}
APP_FILES.update(
    f"app/{directory}/{color}{piece}.svg"
    for directory in ("pieces", "turned", "silhouette")
    for color in ("w", "b")
    for piece in ("B", "K", "N", "P", "Q", "R")
)
APP_FILES.update(
    f"app/sounds/{name}.ogg"
    for name in ("Capture", "Check", "Checkmate", "Confirmation", "LowTime", "Move")
)
VENDOR_ROOTS = {
    "vendor/github.com/gorilla/websocket", "vendor/github.com/jchv/go-webview2",
    "vendor/github.com/jchv/go-winloader", "vendor/github.com/notnil/chess",
    "vendor/golang.org/x/sys",
}
VENDOR_SUFFIXES = {".dll", ".go", ".s", ".syso"}
VENDOR_DOCS = {"AUTHORS", "CONTRIBUTORS", "LICENSE", "PATENTS", "README.md"}
REQUIRED_FILES = {
    "stockfish-18-source.zip", "stockfish-19-source.zip",
    "app/stockfish-18-lite-single.js", "app/stockfish-18-lite-single.wasm",
    "app/stockfish-19-lite-single.js", "app/stockfish-19-lite-single.wasm",
    "CREDITS.md", "LICENSE", "README.md", "app/bundle.js", "app/index.html",
    "app/theme.css", "app/theme.js", "go.mod", "server.go",
    "stockfish-source.zip", "vendor/modules.txt", "licenses/Copying.txt",
}


def allowed(path):
    """Return whether a relative project path belongs in the source archive."""
    rel = Path(path)
    if rel.is_absolute() or not rel.parts or any(part.startswith(".") for part in rel.parts):
        return False
    if len(rel.parts) == 1:
        return rel.name in ROOT_FILES
    top = rel.parts[0]
    if top == "docs":
        return rel.as_posix() in README_ASSETS
    if top == "app":
        return rel.as_posix() in APP_FILES
    if top == "installer":
        return rel.as_posix() in INSTALLER_FILES
    if top == "licenses":
        return len(rel.parts) == 2 and rel.name in LICENSE_FILES
    if top == "vendor":
        path = rel.as_posix()
        return path == "vendor/modules.txt" or any(
            path.startswith(f"{root}/")
            and (rel.suffix.lower() in VENDOR_SUFFIXES or rel.name in VENDOR_DOCS)
            for root in VENDOR_ROOTS
        )
    return False


def archive_paths(root=ROOT):
    candidates = [root / name for name in ROOT_FILES | README_ASSETS]
    for directory in ("app", "installer", "licenses", "vendor"):
        if (root / directory).is_dir():
            candidates.extend((root / directory).rglob("*"))
    paths = sorted(
        path for path in candidates
        if path.is_file() and not path.is_symlink()
        and allowed(path.relative_to(root))
    )
    present = {path.relative_to(root).as_posix() for path in paths}
    missing = REQUIRED_FILES - present
    if missing:
        raise FileNotFoundError(f"Missing source distribution files: {', '.join(sorted(missing))}")
    return paths


def build_archive(root=ROOT):
    output = root / "source.zip"
    with ZipFile(output, "w", ZIP_DEFLATED) as archive:
        for path in archive_paths(root):
            rel = path.relative_to(root).as_posix()
            info = ZipInfo(f"Walnut64/{rel}", (1980, 1, 1, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes())


if __name__ == "__main__":
    build_archive()
