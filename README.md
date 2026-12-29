# Woodpush 2.6

Copyright © Roman Vahabov & notBioMatic.

Woodpush is a Windows x64 chess game. It uses the Microsoft Edge WebView2 Evergreen Runtime, which is preinstalled on Windows 11. If the runtime is missing, install the Evergreen Runtime from Microsoft's WebView2 download page.

> See ROADMAP.md for what is in 2.6 and what is planned. 3D board, internet matchmaking, profiles, ratings and achievements are planned for 3.0+.

## Installing

Download from GitHub Releases and check the file against `SHA256SUMS.txt` (`Get-FileHash <file> -Algorithm SHA256` in PowerShell).

- **Installer** (`Woodpush-<version>-setup-x64.exe`, recommended). Installs for the current user without admin rights (all-users is optional), adds a Start menu entry, an optional desktop shortcut and an uninstaller. Running a newer installer upgrades in place and asks a running Woodpush to close first. Uninstalling keeps your saves.
- **Portable** (`Woodpush-<version>-portable-x64.exe` or `.zip`). Run it as a normal user; nothing is installed. It uses the same saves as the installed version.

The executable and installer are not code-signed. Windows SmartScreen may show "Windows protected your PC"; after checking the checksum, choose **More info → Run anyway**.

## Display

Use **Theme** in the header to choose Light, Dark or Auto (follows Windows). **Display** opens controls for UI scale, move animation duration, the move highlight and last-move arrow colours, plus a fullscreen toggle. Press **F11** at any time to enter or leave fullscreen. The desktop app stores display preferences with your games. Guests use browser storage.

## The board

Press **B** or click the expand icon beside the board to hide the sidebar. Press **B** again or Escape to return. The status bar shows the side to move, the latest move, the active clock and the material balance. Click the level button to change difficulty in focus mode.

Use Board finish to try Walnut, Maple, Rosewood, Olive, Ebony, Cherry or Teak. Settings also includes Carrara and Onyx marble, flat colors and four piece styles (Carved, Classic, Silhouette and Pewter). You can turn off the grain, last-move arrow and coordinates independently.

## Playing

You start as White against the computer at level 3 with no clock. Click or drag a piece to move. Choose **New game** to pick a side, use a clock or play another human.

- **Computer** uses Stockfish.js 17.1 Lite, single-threaded. The 10 levels change search depth, search time and engine skill. Levels 1 through 5 sometimes choose random legal moves for easier practice. These levels have no Elo calibration. You can change difficulty while playing. If the engine fails, the app displays a warning and plays a random legal move.
- **Pass & play** is for two people at one PC. Enable automatic board rotation in Settings if desired.
- **LAN** supports timed and unlimited games. The host keeps both clocks running even during a disconnect. The host selects a private IPv4 address on their Wi-Fi or Ethernet network and chooses Create invitation. Copy the entire link to your opponent. They open it in a current browser on the same trusted network. If Windows asks about inbound connections, only allow the game on a trusted private network. Keep the app open. The first browser tab to join claims the guest seat. Reload that tab to reconnect. To invite a new guest, start another game. Closing the host or starting a different game closes the room. Guest Wi-Fi isolation and VPN adapters can prevent connections. This is unencrypted local play. There is no public lobby, internet relay or account system.

Use F to flip the board, H for a hint and U to undo. The left and right arrow keys review moves. Home goes to the start and End returns to the latest position. Right-click marks a square and right-drag draws an arrow. Click a square to clear drawings. Use the download icon beside Moves for a PGN file.

Clocks start after White's first move and run while reviewing or opening dialogs. Timed games use casual rules. Threefold repetition and the 50-move rule end games automatically. A timeout against a lone king is drawn. Other timeouts award the opponent a win without testing all possible mating sequences.

### Match controls

Choose **Custom** for 1–180 minutes per side and 0–120 seconds added per move. Press **P** to pause or resume a computer game. During a computer or LAN opponent's turn, queue a premove by moving a piece as usual. Escape cancels it. Only a legal move will play.

Use **Offer draw** to ask the other player. In a computer game, Stockfish considers draws after ten full moves and accepts if its estimated advantage is at most 0.35 pawns. **Rematch** switches colors against the computer. LAN rematches need both players and keep the same seats and clock settings.

### Sounds

Choose **Wood** for a crisp synthesized knock, **Felt** for a softer sound or **Original** for the bundled Lichess samples. Settings includes a master volume, seven separate levels, optional ticking and a warning at ten seconds.

### Analysis

Use **Evaluate** in computer and pass-and-play games to see the current score from White's perspective. **Analyze game** after play runs Stockfish locally on the main line, up to depth 12 or 180 ms per position. Select a bar in the graph to jump to a position or click the suggested move to show its arrow. Live LAN games disable hints, undo and evaluation.

The accuracy percentage is Woodpush's own estimate. It averages move scores of `100 × exp(−loss / 25)`, where loss is the drop in estimated winning chances in percentage points for the moving side. The engine's first choice gets full credit. Chances use `1 / (1 + exp(−centipawns / 290))`. Drops of at least 5, 10 and 20 points mark inaccuracies, mistakes and blunders respectively. Short searches can miss tactics.

**My games → Import PGN** accepts a single game from the normal starting position, up to 250,000 bytes and 1,000 half-moves. Only the main line and result are kept. Open a saved game with **Review** and select **Analyze game** to evaluate it again.

## Saves and upgrading from earlier versions

Woodpush stores games in %APPDATA%\Woodpush\games.json. On first launch it copies an existing save from the save folder used by releases before 2.5 (first in %APPDATA%, then in %LOCALAPPDATA%). A save is copied only when the Woodpush folder does not already contain one, and the old file is never modified or deleted. Close the old version before the first Woodpush launch. Board and piece preferences stored inside games.json migrate with the save; the theme and display settings start from defaults.

Play in one app window at a time. Computer and pass-and-play positions save after moves and resume on launch. The game keeps up to 50 records plus the current game. Only the host records completed LAN games. Network rooms do not survive a host restart.

## Development

Woodpush uses Go for the native Windows window, local HTTP service, saves, and two-seat WebSocket host. Chessground renders the board. The client uses chess.js and the LAN server validates moves independently with notnil/chess. The program uses selected Lichess components and ports listed in CREDITS.md. It runs independently of Lichess services.

The UI bundle (`app/bundle.js`), the Windows resource object (`rsrc_windows_amd64.syso`, built from `winres.json`) and the embedded source archive (`source.zip`) are generated; CI regenerates them on every run. Use Go 1.24.2 or later, Node.js 24 and Python 3, and run from the project folder:

    npm ci
    npm run build
    npm test
    python check_branding.py
    go run github.com/tc-hib/go-winres@latest make --in winres.json --arch amd64
    python package.py
    python -B -m unittest package_test.py
    go test -mod=vendor -buildvcs=false ./...
    go build -mod=vendor -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o Woodpush.exe .

On Linux, prefix the final build with GOOS=windows GOARCH=amd64. For local browser tests on Linux, run KS_TEST_DATA=/tmp/ks-test go run -buildvcs=false . and open the printed URL. The Linux test host restricts both seats to loopback. The Windows host binds LAN games to the selected private IPv4 interface.

To build the installer, portable files and checksums on Windows, install Inno Setup 6.3+ and run `installer\build-release.ps1`. RELEASING.md describes the automated tag-based release, the manual test checklist and code-signing caveats.

To regenerate the art with Node.js 24, run `node carve.cjs` for the pieces and `node timber.cjs` for the wood. Source for the bundled chess libraries is included in js-sources.zip.

package.py builds source.zip from an explicit allowlist, so local secrets and build output are never included. The archive is embedded in the executable and offered under Help to both the host and network guest.

## License

Woodpush source is licensed under GNU AGPL version 3 or later. See LICENSE and CREDITS.md. Dependencies and assets, including Stockfish (see licenses/ and stockfish-source.zip), retain their respective licenses. This software comes without warranty.
