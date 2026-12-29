# Releasing Woodpush

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada.

## Generated files

`app/bundle.js` (esbuild), `rsrc_windows_amd64.syso` (icon, manifest and version info from `winres.json`) and `source.zip` (allowlisted source from `package.py`) are build outputs. Copies are kept in git for convenience, but CI and the release workflow regenerate all three on every run, so a stale copy can never ship.

## Automated release (recommended)

1. Set `version` in `package.json` (and the four version fields in `winres.json`, plus `AppVersion` default in `installer/Woodpush.iss` if you build locally without `/DAppVersion`).
2. Update `.github/RELEASE_NOTES.md`.
3. Merge to `main` and wait for CI to pass.
4. Tag and push: `git tag v2.6.0 && git push origin v2.6.0`.
5. The **Release** workflow runs CI, builds everything on `windows-latest`, smoke-tests a silent install, launch and uninstall, uploads the files as an artifact and creates a **draft** release. Review it, then publish.

You can also run the **Release** workflow manually (Actions → Release → Run workflow) on any branch; it then only uploads the files as a workflow artifact.

## Local build on Windows

Requirements: Go 1.24.2+, Node.js 24, Python 3, Inno Setup 6.3+.

    powershell -ExecutionPolicy Bypass -File installer\build-release.ps1

The script runs, in order:

    npm ci
    npm run build
    npm test
    python check_branding.py
    go run github.com/tc-hib/go-winres@latest make --in winres.json --arch amd64
    python package.py
    python check_branding.py --zip source.zip
    python -B -m unittest package_test.py
    go build -mod=vendor -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o dist\Woodpush.exe .
    "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" /DAppVersion=2.6.0 installer\Woodpush.iss
    python installer\sha256sums.py dist

Go tests (`go test -mod=vendor ./...` and `-race`) run on Linux in CI.

## Portable build

`Woodpush-<ver>-portable-x64.exe` is the same binary as the installed one. Both store saves in `%APPDATA%\Woodpush`, so moving between portable and installed builds keeps the same games, and the one-time save migration behaves identically. There is no separate portable-data mode.

## Legacy name

`python check_branding.py` scans all tracked files, the generated bundle and (with `--zip`) the source archive, case-insensitively, and fails on any occurrence of the old product name. The only allowed exception is the `legacyName` constant in `main_windows.go`, which names the pre-2.5 save folder that is read (never written or deleted) to migrate `games.json`. Because that constant is compiled in, the string also appears inside the executable; it is never shown in the UI.

## Optional: clean public history

Rewriting history removes the old name from past commits, but:

- every existing commit SHA changes, so links to old commits, PRs, issues and CI runs break or point to unreachable commits;
- forks, clones and open PRs must be re-created or hard-reset;
- GitHub keeps `refs/pull/*` and cached views of old commits; removing those needs GitHub Support;
- the rename redirect from the old repository URL keeps working until another repository takes that name.

If you still want it, on a fresh mirror clone:

    git clone --mirror git@github.com:romn4rch/Woodpush.git woodpush-rewrite
    cd woodpush-rewrite
    printf 'regex:(?i)knight[\\s_.-]*shift==>Woodpush\n' > ../replacements.txt
    git filter-repo --replace-text ../replacements.txt
    git push --force --mirror origin

This also rewrites the `legacyName` constant. Restore the old folder name in `main_windows.go` in a new commit afterwards, or save migration stops working. Safer alternative: start a new repository from the current tree (`git checkout --orphan clean && git commit`) and archive the old one.

## Manual release checklist

- [ ] CI is green on the tagged commit; `check_branding.py` lists only the `main_windows.go` exception.
- [ ] Clean Windows 10/11 VM (or Windows Sandbox): run the setup, accept the default per-user install, tick the desktop shortcut.
- [ ] Start menu and desktop shortcuts are named Woodpush and show the Woodpush icon; Settings → Apps shows Woodpush, publisher and version.
- [ ] Game starts; window title and About dialog (Help) say Woodpush and show the copyright.
- [ ] Theme: Light, Dark and Auto (switch Windows dark mode) all render correctly; Display dialog colours apply; F11 toggles fullscreen.
- [ ] Play a few moves, close, reopen: the game resumes.
- [ ] Copy a pre-2.5 `games.json` into the previous version's `%APPDATA%` folder on a fresh profile, launch Woodpush: games appear and the old file is unchanged.
- [ ] Run the setup again while Woodpush is open: it asks to close the game and upgrades without losing saves.
- [ ] Uninstall: program files and shortcuts are removed; `%APPDATA%\Woodpush\games.json` remains.
- [ ] Help → Source code and licenses downloads `Woodpush-2.6.0-source.zip`; it contains LICENSE, CREDITS.md, licenses/ and stockfish-source.zip, and no `.env`, tokens or build output.
- [ ] `SHA256SUMS.txt` matches the uploaded files; publish the draft release.
