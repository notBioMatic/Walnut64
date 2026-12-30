## Walnut64 2.6.5

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada. Licensed AGPL-3.0-or-later.

### Downloads

| File | Use it for |
| --- | --- |
| `Walnut64-2.6.5-setup-x64.exe` | Recommended. Installs for the current user (no admin), adds a Start menu entry, optional desktop shortcut and an uninstaller. Upgrades in place. |
| `Walnut64-2.6.5-portable-x64.exe` | Run without installing. |
| `Walnut64-2.6.5-portable-x64.zip` | Portable executable plus LICENSE, CREDITS, README and third-party licenses. |
| `Walnut64-2.6.5-source.zip` | Corresponding source (AGPL), identical to the archive offered in the game under Help. |
| `SHA256SUMS.txt` | Checksums for all files above. |

Requires 64-bit Windows 10 or 11 and the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11).

### What's new

- The game is now **Walnut64**. The familiar knight, typeface, board and gameplay stay the same.
- Look for Walnut64 in the Start menu, window title, installer, exported PGNs and download names.
- First launch copies your previous games and preferences into the new save directory.

### Your saves

On first launch Walnut64 copies your existing games from the previous version's save folder into `%APPDATA%\Walnut64`. The old file is never modified or deleted, and an existing Walnut64 save is never overwritten. Uninstalling Walnut64 keeps your saves.

### Unsigned build and SmartScreen

These files are not code-signed. Windows SmartScreen may show "Windows protected your PC". Check the SHA256 checksum first, then choose **More info → Run anyway**. Some antivirus products flag new unsigned Go executables; please report false positives to your vendor.

Verify a download in PowerShell:

    Get-FileHash .\Walnut64-2.6.5-setup-x64.exe -Algorithm SHA256

Compare the hash with the line in `SHA256SUMS.txt`.

### Third-party software

Stockfish.js 17.1 Lite (GPL-3.0) with source in `stockfish-source.zip`, Chessground, chess.js, Lila and Lila-WS adaptations, Lucide, Inter and IBM Plex Mono. See CREDITS.md and `licenses/`.
