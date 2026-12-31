## Walnut64 2.8.1

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada. Licensed AGPL-3.0-or-later.

### Downloads

| File | Use it for |
| --- | --- |
| `Walnut64-2.8.1-setup-x64.exe` | Recommended. Installs for the current user (no admin), adds a Start menu entry, optional desktop shortcut and an uninstaller. Upgrades in place. |
| `Walnut64-2.8.1-portable-x64.exe` | Run without installing. |
| `Walnut64-2.8.1-portable-x64.zip` | Portable executable plus LICENSE, CREDITS, README and third-party licenses. |
| `Walnut64-2.8.1-source.zip` | Corresponding source (AGPL), identical to the archive offered in the game under Help. |
| `SHA256SUMS.txt` | Checksums for all files above. |

Requires 64-bit Windows 10 or 11 and the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11).

### What's new

- **Evaluation bar.** Follow Stockfish’s assessment beside the board during computer games, pass-and-play and review. The bar follows the board when you flip it. Switch it off in **Settings → Evaluation bar**. Your choice is saved. Live LAN games keep engine assistance disabled.
- **Player profiles.** Games imported from Chess.com and Lichess show both usernames above and below the board during analysis. Chess.com players get their public profile photos when available. Lichess players get their chosen flair icons. Initials appear if no image is available.
- **Offline review.** Walnut64 saves small thumbnails with the imported game. Open **My games** to see them again without an internet connection. Reimport a game saved in 2.8.0 to fetch its pictures.

### Your saves

Walnut64 2.8.1 uses the same `%APPDATA%\Walnut64` save folder as 2.8.0. The installer and portable versions share your games. Uninstalling Walnut64 keeps your saves.

### Unsigned build and SmartScreen

These builds are unsigned. Windows SmartScreen may show a warning. Verify the source of your download and compare the SHA256 checksum before running it.

Verify a download in PowerShell:

    Get-FileHash .\Walnut64-2.8.1-setup-x64.exe -Algorithm SHA256

Compare the hash with the line in `SHA256SUMS.txt`.

### Third-party software

Stockfish.js 19, 18 and 17.1 Lite (GPL-3.0) with source in `third_party/stockfish-19-source.zip`, `third_party/stockfish-18-source.zip` and `third_party/stockfish-source.zip`, Chessground, chess.js, Lila and Lila-WS adaptations, Lucide, Inter and IBM Plex Mono. See CREDITS.md and `licenses/`.
