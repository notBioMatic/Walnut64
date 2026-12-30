import unittest
from zipfile import ZipFile

from package import ROOT, allowed, archive_paths


class PackageTests(unittest.TestCase):
    def test_allowlist_excludes_unexpected_and_hidden_files(self):
        self.assertTrue(allowed("app/bundle.js"))
        self.assertTrue(allowed("app/theme.js"))
        self.assertTrue(allowed("app/theme.css"))
        self.assertTrue(allowed("vendor/github.com/gorilla/websocket/conn.go"))
        self.assertTrue(allowed("installer/Walnut64.iss"))
        self.assertTrue(allowed("winres.json"))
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

    def test_source_archive_contains_required_licensed_sources(self):
        paths = {path.relative_to(ROOT).as_posix() for path in archive_paths()}
        self.assertTrue({
            "LICENSE", "CREDITS.md", "stockfish-source.zip", "vendor/modules.txt",
            "analysis.js", "sound.js", "app/play.css", "app/marble.svg",
            "app/silhouette/wK.svg", "fullscreen_windows.go",
            "licenses/Copying.txt", "app/theme.js", "app/theme.css",
            "frame_windows.go", "engines.js", "i18n.js", "i18n.test.js",
            "app/stockfish-19-lite-single.js", "app/stockfish-19-lite-single.wasm",
            "app/stockfish-18-lite-single.js", "app/stockfish-18-lite-single.wasm",
            "stockfish-18-source.zip", "stockfish-19-source.zip",
            "app/stockfish-17.1-lite-single-03e3232.js",
            "app/stockfish-17.1-lite-single-03e3232.wasm",
            "installer/Walnut64.iss", "winres.json",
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
