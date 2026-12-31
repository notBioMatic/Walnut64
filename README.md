<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/walnut64-dark.svg">
    <img src="docs/readme/walnut64-light.svg" width="420" alt="Walnut64">
  </picture>
</p>

<h3 align="center">Free, open-source chess for Windows</h3>

<p align="center">
  <a href="#play"><img src="docs/readme/play.svg" alt="Play"></a>
  <a href="#analysis"><img src="docs/readme/analysis.svg" alt="Analysis"></a>
  <a href="#build"><img src="docs/readme/build.svg" alt="Build"></a>
  <a href="docs/ROADMAP.md"><img src="docs/readme/roadmap.svg" alt="Roadmap"></a>
  <a href="LICENSE"><img src="docs/readme/license.svg" alt="License"></a>
</p>

<p align="center">
  <a href="https://github.com/notBioMatic/Walnut64/releases/latest"><img src="docs/readme/walnut64-download.svg" width="800" alt="Download the latest Walnut64 release for Windows x64 — installer and portable ZIP"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/walnut64-270-dark.webp">
    <img src="docs/readme/walnut64-270-light.webp" width="800" alt="Walnut64 showing the Ruy Lopez on a walnut board, with both clocks, move history and board finishes">
  </picture>
</p>

<p align="center">
  Play Stockfish offline, share a board or invite a friend on your local network.<br>
  Review every move on your PC. No account required.
</p>

## Install

[Download the latest Walnut64 release](https://github.com/notBioMatic/Walnut64/releases/latest). You’ll need Windows 10 or 11 x64 and the [Microsoft Edge WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), included with Windows 11.

| Choose | Getting started |
| --- | --- |
| **Installer** | Run `Walnut64-<version>-setup-x64.exe` for a Start menu entry, optional desktop shortcut and uninstaller. Per-user installation needs no admin rights. Run a newer installer to upgrade in place. |
| **Portable** | Extract `Walnut64-<version>-portable-x64.zip` and run `Walnut64.exe`, or download the standalone portable executable. Both editions share your saves. |

The builds are unsigned, so Windows SmartScreen may display a warning. Compare the result of `Get-FileHash .\Walnut64-<version>-setup-x64.exe -Algorithm SHA256` with the matching entry in the release’s `SHA256SUMS.txt`. Substitute the filename you downloaded.

## Play

Open **New game** to choose a mode, side and clock. Your first game starts as White against level 3 Stockfish with unlimited time.

| Mode | How it works |
| --- | --- |
| **Computer** | Pick one of ten Stockfish levels and adjust it during play. Press **P** to pause and resume. |
| **Pass & play** | Share one PC. Turn on automatic board rotation in **Settings** to face the player whose turn it is. |
| **LAN** | Choose a private IPv4 address and select **Create invitation**. Send the link to a friend on the same network. They can join in a browser while you keep Walnut64 open. |

Click or drag a piece to move. To castle, move the king two squares. Queue a premove during your opponent’s turn and press **Esc** to cancel it. Right-click to mark a square or right-drag to draw an arrow. Click a square to clear drawings.

<details>
<summary><strong>Clocks, draw offers and rematches</strong></summary>

Choose **Custom** for 1–180 minutes per side and 0–120 seconds added per move. Clocks start after White’s first move and run during review and dialogs. The LAN host keeps time even if a player disconnects.

Use **Offer draw** to ask the other player. Stockfish considers offers after ten full moves and accepts when its estimated advantage is at most 0.35 pawns. **Rematch** switches colors against the computer. LAN rematches require both players and keep the same seats and clock settings.

Threefold repetition and the 50-move rule end games automatically. A timeout against a lone king is drawn. Other timeouts award the opponent a win without testing all possible mating sequences.

</details>

<details>
<summary><strong>LAN connections and privacy</strong></summary>

LAN play is unencrypted. Use a trusted private Wi-Fi or Ethernet network and allow inbound connections only on that network. Share the entire invitation link privately. The first browser tab to join claims the guest seat. Reload that tab to reconnect.

To invite a different guest, start another game. Closing the host or starting a different game closes the room. Guest Wi-Fi isolation and VPN adapters can prevent connections. Walnut64 has no internet relay or public lobby.

</details>

<details>
<summary><strong>Computer difficulty</strong></summary>

Stockfish 19 is the default. Select 18 or 17.1 in **New game** or **Settings → Chess engine**. The level badge lets you switch during play. All three Stockfish.js Lite engines run offline in a single thread. The selected engine handles computer moves, hints, draw decisions and analysis. Levels change search depth, search time and engine skill. Levels 1–5 sometimes choose random legal moves for easier practice. The levels have no Elo calibration. If the engine fails, Walnut64 displays a warning and plays a random legal move.

</details>

## Analysis

**Settings → Evaluation bar** toggles the vertical Stockfish bar beside the board. The larger section shows the side with the advantage. The number at that end gives the advantage in pawns, and M followed by a number indicates forced mate. The bar follows the board when flipped, is on by default and stays hidden during live LAN games.

Select **Evaluate** during a computer or pass-and-play game to see the position from White’s perspective. After a game, select **Analyze game**. The table counts best moves, good moves, inaccuracies, mistakes and blunders for each player. Select a count to visit the first matching move after the current position. Select it again to cycle through the rest. Each move shows the change in evaluation and the engine’s recommendation. Click the graph to jump to a position, then click the suggested move to see it on the board. Live LAN matches disable hints, undo and evaluation.

The graph shows White’s advantage above the dashed line and Black’s below it. Each segment uses the move grade’s color. Hover for the evaluation, click to jump, or focus the graph and use the arrow keys. The notes below the counts explain the selected move and show a possible reply alongside Stockfish’s preferred line. These are short engine searches, so other continuations are possible.

### Import a public game

1. Open **My games → Chess.com · Lichess**. Select the site and enter a username. Choose a month to look further back.
2. Select **Find games**. Walnut64 lists up to 25 finished standard games. Without a month, Lichess returns recent games and Chess.com uses the latest available monthly archive with standard games, checking up to three archives.
3. Choose **Analyze**. The game opens from the searched player’s side. The players, game date, result and main line are saved locally. Importing the same game again updates its entry.

Imported games show both usernames above and below the board. At import time Walnut64 requests each Chess.com player’s public avatar or the Lichess flair included in the game export. Small thumbnails stay with the saved game for offline review. Missing pictures show initials. Reimport a game from 2.8.0 to add its pictures.

Searching sends the username and optional month to the selected site’s public API. No login is required. Only the selected game is saved. Play, analysis and file import work offline. Online search is available on the host PC outside active LAN matches.

**My games → Import PGN** accepts a single game from the normal starting position, up to 250,000 bytes and 1,000 half-moves. Only the main line and result are kept. Open a saved game with **Review** and select **Analyze game** to evaluate it again. Use the download icon beside **Moves** to export a PGN.

<details>
<summary><strong>How Walnut64 estimates accuracy</strong></summary>

Stockfish searches up to depth 12 or 180 ms per position. The accuracy percentage is Walnut64's own estimate. It averages move scores of `100 × exp(−loss / 25)`, where loss is the drop in estimated winning chances in percentage points for the moving side. The engine's first choice gets full credit. Chances use `1 / (1 + exp(−centipawns / 290))`. Drops of at least 5, 10 and 20 points mark inaccuracies, mistakes and blunders respectively. Short searches can miss tactics.

</details>

## Make it yours

- **Language** · Choose English, Azərbaycanca, Türkçe or Русский in **Settings**. Opening names use the original database labels.
- **Board** · Pair seven wood finishes, two marbles or flat colors with Carved, Classic, Silhouette or Pewter pieces. Toggle grain, coordinates, legal moves and the last-move arrow in **Settings**.
- **Display** · Use the moon or sun in the header to switch themes, or enable **Follow system theme** in **Display**. The Windows frame follows the theme where supported. Adjust interface scale, animation speed, move highlights and arrow colors in **Display**. Desktop preferences travel with your saves. Guests use browser storage.
- **Sound** · Choose Wood, Felt or Original. Mix seven sounds independently, enable clock ticking or turn off the ten-second warning.

| Shortcut | Action | Shortcut | Action |
| --- | --- | --- | --- |
| **B** | Toggle focus mode | **F11** | Toggle fullscreen |
| **F** | Flip the board | **P** | Pause or resume a computer game |
| **H** | Ask for a hint | **U** | Take back a move |
| **← / →** | Step through moves | **Home / End** | Jump to the first or latest position |

## Saves and upgrades

Computer and pass-and-play games save after moves and resume on launch. **My games** keeps up to 50 records plus the current game. Only the host records completed LAN games. Network rooms close when the host exits.

Both editions use `%APPDATA%\Walnut64\games.json`. Use one app window at a time. Close the old version before upgrading. Uninstalling keeps your saves.

On first launch, Walnut64 copies games and preferences from the previous desktop app if there is no Walnut64 save yet. It checks the 2.5–2.6.0 location first, then the earlier roaming and local folders. The originals stay untouched.

## Build

Walnut64 uses Go for the native Windows window, local HTTP service, saves, and two-seat WebSocket host. Chessground renders the board. The client uses chess.js and the LAN server validates moves independently with notnil/chess. The program uses selected Lichess components and ports listed in [CREDITS.md](CREDITS.md). It runs independently of Lichess services.

The game code lives in [src/](src/) and the browser loads files from [app/](app/). JavaScript and Python tests live in [tests/](tests/). Go tests sit alongside the Go package. Build tools and artwork generators live in [scripts/](scripts/), and [assets/](assets/) holds the Windows icons and manifest.

The UI bundle (`app/bundle.js`), the Windows resource object (`rsrc_windows_amd64.syso`, built from `winres.json`) and the embedded source archive (`source.zip`) are generated files. Run `python scripts/package.py` before Go tests or builds on a fresh checkout. CI rebuilds all three on every run. Use Go 1.24.2 or later, Node.js 24 and Python 3, and run these commands from the project folder.

    npm ci
    npm run build
    npm test
    python scripts/check_branding.py
    go run github.com/tc-hib/go-winres@latest make --in winres.json --arch amd64
    python scripts/package.py
    python -B -m unittest discover -s tests -p "*_test.py"
    go test -mod=vendor -buildvcs=false ./...
    go build -mod=vendor -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o Walnut64.exe .

On Linux, prefix the final build with GOOS=windows GOARCH=amd64. For local browser tests on Linux, run KS_TEST_DATA=/tmp/ks-test go run -buildvcs=false . and open the printed URL. The Linux test host restricts both seats to loopback. The Windows host binds LAN games to the selected private IPv4 interface.

To build the installer, portable files and checksums on Windows, install Inno Setup 6.3+ and run `installer\build-release.ps1`. [RELEASING.md](docs/RELEASING.md) describes the automated tag-based release, the manual test checklist and code-signing caveats.

To regenerate the art with Node.js 24, run `node scripts/carve.cjs` for the pieces and `node scripts/timber.cjs` for the wood. Source for the bundled chess libraries is included in `third_party/js-sources.zip`.

`scripts/package.py` builds `source.zip` from an explicit allowlist, so local secrets and build output are never included. The archive is embedded in the executable and offered under Help to both the host and network guest.

## License

Walnut64 source is licensed under GNU AGPL version 3 or later. See [LICENSE](LICENSE) and [CREDITS.md](CREDITS.md). Dependencies and assets, including Stockfish (see [licenses/](licenses/) and [third_party/](third_party/)), retain their respective licenses. This software comes without warranty.

<p align="center">
  <img src="assets/icon.svg" width="38" alt=""><br>
  <strong>Walnut64</strong> · © Roman Vahabov &amp; notBioMatic<br>
  <a href="CREDITS.md">Credits</a> · <a href="docs/ROADMAP.md">Roadmap</a> · <a href="https://github.com/notBioMatic/Walnut64/releases/latest">Latest release</a>
</p>
