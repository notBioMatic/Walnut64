import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from scripts.package import ROOT, allowed, archive_paths


class PackageTests(unittest.TestCase):
    def test_allowlist_excludes_unexpected_and_hidden_files(self):
        self.assertTrue(allowed("app/bundle.js"))
        self.assertTrue(allowed("app/theme.js"))
        self.assertTrue(allowed("app/theme.css"))
        self.assertTrue(allowed("vendor/github.com/gorilla/websocket/conn.go"))
        self.assertTrue(allowed("installer/Walnut64.iss"))
        self.assertTrue(allowed("winres.json"))
        for unexpected in (
            "src/unexpected.js", "scripts/local.py", "tests/local.test.js",
            "third_party/unknown.zip", "assets/.env", "docs/private.md",
            "game.js", "package.py", "app/theme.test.js",
        ):
            with self.subTest(path=unexpected):
                self.assertFalse(allowed(unexpected))
        self.assertFalse(allowed("app/.env"))
        self.assertFalse(allowed(".env"))
        self.assertFalse(allowed(".github/workflows/release.yml"))
        self.assertFalse(allowed("app/unexpected.js"))
        self.assertFalse(allowed("credentials.json"))
        self.assertFalse(allowed("../secret"))
        self.assertFalse(allowed("dist/Walnut64.exe"))
        self.assertFalse(allowed("installer/Output/Walnut64-setup.exe"))
        self.assertFalse(allowed("Walnut64.exe"))
        self.assertFalse(allowed("source.zip"))

    def test_branding_check_works_without_git(self):
        with TemporaryDirectory() as folder:
            with ZipFile(ROOT / "source.zip") as archive:
                archive.extractall(folder)
            project = Path(folder) / "Walnut64"
            command = [sys.executable, str(project / "scripts/check_branding.py")]
            result = subprocess.run(command, cwd=folder, capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            (project / "src/game.js").write_text("Wood" + "push", encoding="utf-8")
            result = subprocess.run(command, cwd=folder, capture_output=True, text=True)
            self.assertEqual(result.returncode, 1)
            self.assertIn("src/game.js", result.stderr)

    def test_source_archive_contains_required_licensed_sources(self):
        paths = {path.relative_to(ROOT).as_posix() for path in archive_paths()}
        self.assertTrue({
            "LICENSE", "CREDITS.md", "third_party/stockfish-source.zip", "vendor/modules.txt",
            "src/analysis.js", "src/sound.js", "app/play.css", "app/marble.svg",
            "app/silhouette/wK.svg", "fullscreen_windows.go",
            "licenses/Copying.txt", "app/theme.js", "app/theme.css",
            "frame_windows.go", "src/engines.js", "src/i18n.js", "tests/i18n.test.js",
            "app/stockfish-19-lite-single.js", "app/stockfish-19-lite-single.wasm",
            "app/stockfish-18-lite-single.js", "app/stockfish-18-lite-single.wasm",
            "third_party/stockfish-18-source.zip", "third_party/stockfish-19-source.zip",
            "app/stockfish-17.1-lite-single-03e3232.js",
            "app/stockfish-17.1-lite-single-03e3232.wasm",
            "installer/Walnut64.iss", "winres.json", "assets/icon.ico",
            "scripts/package.py", "scripts/check_branding.py", "tests/package_test.py",
            "src/game.js", "src/material.ts", "tests/theme.test.js",
            "third_party/js-sources.zip", "docs/ROADMAP.md", "docs/RELEASING.md",
        }.issubset(paths))
        with ZipFile(ROOT / "source.zip") as archive:
            members = {name: archive.read(name) for name in archive.namelist()}
        expected = {
            f"Walnut64/{path.relative_to(ROOT).as_posix()}": path.read_bytes()
            for path in archive_paths()
        }
        self.assertEqual(members, expected)
        self.assertIn("Walnut64/LICENSE", members)
        self.assertNotIn("Walnut64/.env", members)


if __name__ == "__main__":
    unittest.main()
