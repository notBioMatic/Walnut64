## Woodpush 2.6.0

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada. Licensed AGPL-3.0-or-later.

### Downloads

| File | Use it for |
| --- | --- |
| `Woodpush-2.6.0-setup-x64.exe` | Recommended. Installs for the current user (no admin), adds a Start menu entry, optional desktop shortcut and an uninstaller. Upgrades in place. |
| `Woodpush-2.6.0-portable-x64.exe` | Run without installing. |
| `Woodpush-2.6.0-portable-x64.zip` | Portable executable plus LICENSE, CREDITS, README and third-party licenses. |
| `Woodpush-2.6.0-source.zip` | Corresponding source (AGPL), identical to the archive offered in the game under Help. |
| `SHA256SUMS.txt` | Checksums for all files above. |

Requires 64-bit Windows 10 or 11 and the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11).

### What's new

- Queue premoves, pause computer games, offer draws and request rematches. Custom clocks also work on LAN.
- Try Cherry, Teak, Carrara or Onyx and the Silhouette and Pewter piece styles. Use F11 for borderless fullscreen on Windows.
- Choose Wood, Felt or Original sounds, mix each event separately and enable optional clock ticks.
- Import a PGN in My games or analyze a finished game with Stockfish. Explore the graph, suggested moves, accuracy estimates and mistakes.

### Your saves

On first launch Woodpush copies your existing games from the previous version's save folder into `%APPDATA%\Woodpush`. The old file is never modified or deleted, and an existing Woodpush save is never overwritten. Uninstalling Woodpush keeps your saves.

### Unsigned build and SmartScreen

These files are not code-signed. Windows SmartScreen may show "Windows protected your PC". Check the SHA256 checksum first, then choose **More info → Run anyway**. Some antivirus products flag new unsigned Go executables; please report false positives to your vendor.

Verify a download in PowerShell:

    Get-FileHash .\Woodpush-2.6.0-setup-x64.exe -Algorithm SHA256

Compare the hash with the line in `SHA256SUMS.txt`.

### Third-party software

Stockfish.js 17.1 Lite (GPL-3.0) with source in `stockfish-source.zip`, Chessground, chess.js, Lila and Lila-WS adaptations, Lucide, Inter and IBM Plex Mono. See CREDITS.md and `licenses/`.
