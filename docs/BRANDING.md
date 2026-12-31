# Walnut64 identity

Use **Walnut64** in the app, documentation and release filenames. Use `walnut64` for the Go module, npm package, browser storage and application events.

The knight, green and ivory palette and serif typeface remain unchanged. The app uses `app/knight.svg`. The square logo and Windows icon are `assets/icon.svg` and `assets/icon.ico`. The README uses the light and dark wordmarks in `docs/readme/`.

## Upgrades

The Windows app stores its games in `%APPDATA%\Walnut64\games.json`. On first launch, check the previous roaming folder before looking for older saves. Copy only if the destination is missing. Never remove the original. The installer retains its AppId so Windows recognizes upgrades. Close the game before upgrading.

## Release checks

Rebuild the UI bundle, Windows resources and source archive. Run the checks in [RELEASING.md](RELEASING.md). Verify both README screenshots and the desktop icon, check the title bar and About dialog, export a PGN, and test opening a saved game from a previous installation.

Copyright © Roman Vahabov & Fateh "Bio" Mammadzada.
