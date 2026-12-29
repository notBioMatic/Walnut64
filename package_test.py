import unittest
from zipfile import ZipFile

from package import ROOT, allowed, archive_paths


class PackageTests(unittest.TestCase):
    def test_allowlist_excludes_unexpected_and_hidden_files(self):
        self.assertTrue(allowed("app/bundle.js"))
        self.assertTrue(allowed("vendor/github.com/gorilla/websocket/conn.go"))
        self.assertFalse(allowed("app/.env"))
        self.assertFalse(allowed("app/unexpected.js"))
        self.assertFalse(allowed("credentials.json"))
        self.assertFalse(allowed("../secret"))

    def test_source_archive_contains_required_licensed_sources(self):
        paths = {path.relative_to(ROOT).as_posix() for path in archive_paths()}
        self.assertTrue(
            {
                "LICENSE",
                "CREDITS.md",
                "stockfish-source.zip",
                "vendor/modules.txt",
                "licenses/Copying.txt",
                "app/stockfish-17.1-lite-single-03e3232.js",
                "app/stockfish-17.1-lite-single-03e3232.wasm",
            }.issubset(paths)
        )
        with ZipFile(ROOT / "source.zip") as archive:
            members = {name: archive.read(name) for name in archive.namelist()}
        expected = {
            f"KnightShift/{path.relative_to(ROOT).as_posix()}": path.read_bytes()
            for path in archive_paths()
        }
        self.assertEqual(members, expected)
        self.assertIn("KnightShift/LICENSE", members)
        self.assertNotIn("KnightShift/.env", members)


if __name__ == "__main__":
    unittest.main()
