# Releasing Walnut64

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada.

## Generated files

`app/bundle.js` (esbuild), `rsrc_windows_amd64.syso` (icon, manifest and version info from `winres.json`) and `source.zip` (allowlisted source from `scripts/package.py`) are build outputs. The source ZIP is intentionally excluded from Git to prevent a stale copy shipping under a new name. Run `python scripts/package.py` before Go tests or builds on a fresh checkout. CI and the release workflow regenerate all three files.

## Automated release (recommended)

1. Set `version` in `package.json` (and the four version fields in `winres.json`, plus `AppVersion` default in `installer/Walnut64.iss` if you build locally without `/DAppVersion`).
2. Update `.github/RELEASE_NOTES.md`.
3. Merge to `main` and wait for CI to pass.
4. Tag and push: `git tag v2.8.1 && git push origin v2.8.1`.
5. The **Release** workflow runs CI, builds everything on `windows-latest`, smoke-tests a silent install, launch and uninstall, uploads the files as an artifact and creates a **draft** release. Review it, then publish.

You can also run the **Release** workflow manually (Actions → Release → Run workflow) on any branch; it then only uploads the files as a workflow artifact.

## Local build on Windows

Requirements: Go 1.24.2+, Node.js 24, Python 3, Inno Setup 6.3+.

    powershell -ExecutionPolicy Bypass -File installer\build-release.ps1

The script runs, in order:

    npm ci
    npm run build
    npm test
    python scripts/check_branding.py
    go run github.com/tc-hib/go-winres@latest make --in winres.json --arch amd64
    python scripts/package.py
    python scripts/check_branding.py --zip source.zip
    python -B -m unittest discover -s tests -p "*_test.py"
    go build -mod=vendor -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o dist\Walnut64.exe .
    "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" /DAppVersion=2.8.1 installer\Walnut64.iss
    python installer\sha256sums.py dist

Go tests (`go test -mod=vendor ./...` and `-race`) run on Linux in CI.

## Portable build

`Walnut64-<ver>-portable-x64.exe` is the same binary as the installed one. Both store saves in `%APPDATA%\Walnut64`, so moving between portable and installed builds keeps the same games, and the one-time save migration behaves identically. There is no separate portable-data mode.

## Upgrade checks

Run `python scripts/check_branding.py --zip source.zip` to check tracked paths, source and generated files. Only the exact historical directory identifiers used by the upgrade logic are allowed. Keep the installer AppId stable. Rebuild the README previews from the running game if the branding changes.

## Manual release checklist

- [ ] CI is green on the tagged commit; `scripts/check_branding.py` lists only the migration exceptions.
- [ ] Clean Windows 10/11 VM (or Windows Sandbox): run the setup, accept the default per-user install, tick the desktop shortcut.
- [ ] Start menu and desktop shortcuts are named Walnut64 and show the Walnut64 icon; Settings → Apps shows Walnut64, publisher and version.
- [ ] Game starts; window title and About dialog (Help) say Walnut64 and show the copyright.
- [ ] Test the moon and sun, then enable Follow system theme and change Windows appearance. Check title bar, border and caption contrast on Windows 11 after a restart and after leaving F11 fullscreen.
- [ ] At desktop size the board fits without scrolling and Help shows the copyright at the top.
- [ ] Check each language, a saved locale, all three engine versions, the analysis counts and navigation to a blunder.
- [ ] Flip a reviewed position and check both player labels, pictures and the bar. Disable the evaluation bar and restart. Confirm it stays hidden. Check that an active LAN game never shows it.
- [ ] Search Chess.com and Lichess by username, import as Black and confirm the saved game reopens from the correct side. Repeat the import and check for duplicates.
- [ ] Verify a forced mate and a large negative score leave space at both graph edges. Check the legend, tooltip, keyboard navigation, move explanation and reply.
- [ ] Play a few moves, close, reopen: the game resumes.
- [ ] Copy a 2.6.0 or pre-2.5 `games.json` into the previous version's `%APPDATA%` folder on a fresh profile, launch Walnut64: games appear and the old file is unchanged.
- [ ] Run the setup again while Walnut64 is open: it asks to close the game and upgrades without losing saves.
- [ ] Uninstall: program files and shortcuts are removed; `%APPDATA%\Walnut64\games.json` remains.
- [ ] Help → Source code and licenses downloads `Walnut64-2.8.1-source.zip`; it contains LICENSE, CREDITS.md, licenses/ and third_party/stockfish-source.zip, and no `.env`, tokens or build output.
- [ ] `SHA256SUMS.txt` matches the uploaded files; publish the draft release.
