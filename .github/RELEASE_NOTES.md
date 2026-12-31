## Walnut64 2.7.0

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada. Licensed AGPL-3.0-or-later.

### Downloads

| File | Use it for |
| --- | --- |
| `Walnut64-2.7.0-setup-x64.exe` | Recommended. Installs for the current user (no admin), adds a Start menu entry, optional desktop shortcut and an uninstaller. Upgrades in place. |
| `Walnut64-2.7.0-portable-x64.exe` | Run without installing. |
| `Walnut64-2.7.0-portable-x64.zip` | Portable executable plus LICENSE, CREDITS, README and third-party licenses. |
| `Walnut64-2.7.0-source.zip` | Corresponding source (AGPL), identical to the archive offered in the game under Help. |
| `SHA256SUMS.txt` | Checksums for all files above. |

Requires 64-bit Windows 10 or 11 and the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11).

### What's new

- Stockfish 19 is the default. Switch to 18 or 17.1 at any time in Settings. All three work offline.
- Choose **Analyze game** after a match to see move quality by side. Click a count to cycle through matching moves and compare the evaluation before and after each one.
- **Settings → Language** adds Azerbaijani, Turkish and Russian alongside English.
- The sun and moon toggle light and dark mode. The Windows frame follows the theme on supported builds. **Display** can follow your system theme automatically.
- Copyright information is at the top of Help. The extra footer below the board is gone.

### Your saves

On first launch Walnut64 copies your existing games from the previous version's save folder into `%APPDATA%\Walnut64`. The old file is never modified or deleted, and an existing Walnut64 save is never overwritten. Uninstalling Walnut64 keeps your saves.

### Unsigned build and SmartScreen

These files are not code-signed. Windows SmartScreen may show "Windows protected your PC". Check the SHA256 checksum first, then choose **More info → Run anyway**. Some antivirus products flag new unsigned Go executables; please report false positives to your vendor.

Verify a download in PowerShell:

    Get-FileHash .\Walnut64-2.7.0-setup-x64.exe -Algorithm SHA256

Compare the hash with the line in `SHA256SUMS.txt`.

### Third-party software

Stockfish.js 19, 18 and 17.1 Lite (GPL-3.0) with source in `third_party/stockfish-19-source.zip`, `third_party/stockfish-18-source.zip` and `third_party/stockfish-source.zip`, Chessground, chess.js, Lila and Lila-WS adaptations, Lucide, Inter and IBM Plex Mono. See CREDITS.md and `licenses/`.
