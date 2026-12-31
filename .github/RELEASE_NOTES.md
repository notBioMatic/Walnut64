## Walnut64 2.8.0

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada. Licensed AGPL-3.0-or-later.

### Downloads

| File | Use it for |
| --- | --- |
| `Walnut64-2.8.0-setup-x64.exe` | Recommended. Installs for the current user (no admin), adds a Start menu entry, optional desktop shortcut and an uninstaller. Upgrades in place. |
| `Walnut64-2.8.0-portable-x64.exe` | Run without installing. |
| `Walnut64-2.8.0-portable-x64.zip` | Portable executable plus LICENSE, CREDITS, README and third-party licenses. |
| `Walnut64-2.8.0-source.zip` | Corresponding source (AGPL), identical to the archive offered in the game under Help. |
| `SHA256SUMS.txt` | Checksums for all files above. |

Requires 64-bit Windows 10 or 11 and the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11).

### What's new

- **Import public games from Chess.com and Lichess.** Open **My games**, select a site, enter a username and optionally choose a month. Pick **Analyze** from up to 25 completed standard games. The board opens from the searched player’s side.
- **Keep imported games on your PC.** Player names, dates, results and moves are saved for offline review. Importing the same game again updates its entry.
- **Read the evaluation graph at a glance.** The line follows the five move colors in the legend. Even a forced mate leaves space above and below the graph. Hover for the score or select a move to review it.
- **Understand the move.** Review checks, captures, threats and missed mates. Compare a possible reply with Stockfish’s preferred continuation and see how a mistake changed estimated winning chances.
- **All four languages are supported.** The new controls and explanations are available in English, Azerbaijani, Turkish and Russian.
- **Source builds** now group the game code, tests, scripts and third-party archives in separate folders. The source ZIP can be rebuilt without a Git checkout.

Only online search requires internet access. The chosen site receives the username and optional month. No login is needed. Stockfish analysis runs locally and can miss tactics at short search depths.

### Your saves

Walnut64 2.8.0 uses the same `%APPDATA%\Walnut64` save folder as 2.7.0. The installer and portable versions share your games. Uninstalling Walnut64 keeps your saves.

### Unsigned build and SmartScreen

These builds are unsigned. Windows SmartScreen may show a warning. Verify the source of your download and compare the SHA256 checksum before running it.

Verify a download in PowerShell:

    Get-FileHash .\Walnut64-2.8.0-setup-x64.exe -Algorithm SHA256

Compare the hash with the line in `SHA256SUMS.txt`.

### Third-party software

Stockfish.js 19, 18 and 17.1 Lite (GPL-3.0) with source in `third_party/stockfish-19-source.zip`, `third_party/stockfish-18-source.zip` and `third_party/stockfish-source.zip`, Chessground, chess.js, Lila and Lila-WS adaptations, Lucide, Inter and IBM Plex Mono. See CREDITS.md and `licenses/`.
