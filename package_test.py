import unittest
from zipfile import ZipFile

from package import ROOT, allowed, archive_paths


class PackageTests(unittest.TestCase):
    def test_allowlist_excludes_unexpected_and_hidden_files(self):
        self.assertTrue(allowed("app/bundle.js"))
        self.assertTrue(allowed("app/theme.js"))
        self.assertTrue(allowed("app/theme.css"))
        self.assertTrue(allowed("vendor/github.com/gorilla/websocket/conn.go"))
        self.assertTrue(allowed("installer/Woodpush.iss"))
        self.assertTrue(allowed("winres.json"))
        self.assertFalse(allowed("app/.env"))
        self.assertFalse(allowed(".env"))
        self.assertFalse(allowed(".github/workflows/release.yml"))
        self.assertFalse(allowed("app/unexpected.js"))
        self.assertFalse(allowed("credentials.json"))
        self.assertFalse(allowed("../secret"))
        self.assertFalse(allowed("dist/Woodpush.exe"))
        self.assertFalse(allowed("installer/Output/Woodpush-setup.exe"))
        self.assertFalse(allowed("Woodpush.exe"))
        self.assertFalse(allowed("source.zip"))

    def test_source_archive_contains_required_licensed_sources(self):
        paths = {path.relative_to(ROOT).as_posix() for path in archive_paths()}
        self.assertTrue({
            "LICENSE", "CREDITS.md", "stockfish-source.zip", "vendor/modules.txt",
            "analysis.js", "sound.js", "app/play.css", "app/marble.svg",
            "app/silhouette/wK.svg", "fullscreen_windows.go",
            "licenses/Copying.txt", "app/theme.js", "app/theme.css",
            "app/stockfish-17.1-lite-single-03e3232.js",
            "app/stockfish-17.1-lite-single-03e3232.wasm",
            "installer/Woodpush.iss", "winres.json",
        }.issubset(paths))
        with ZipFile(ROOT / "source.zip") as archive:
            members = {name: archive.read(name) for name in archive.namelist()}
        expected = {
            f"Woodpush/{path.relative_to(ROOT).as_posix()}": path.read_bytes()
            for path in archive_paths()
        }
        self.assertEqual(members, expected)
        self.assertIn("Woodpush/LICENSE", members)
        self.assertNotIn("Woodpush/.env", members)


if __name__ == "__main__":
    unittest.main()
