# Woodpush roadmap

## 2.5, incremental delivery

The first implementation slice adds a light/dark/automatic appearance selector while retaining the original cream and wood board finishes. Appearance preference is stored separately from chess game saves; no game records are rewritten.

Still planned for 2.5: extra wood and marble boards, additional appropriately licensed pieces, animation and UI scaling controls, customizable highlights and arrows, Windows borderless fullscreen; premoves, draw offers and synchronized LAN rematches; custom clocks and captured-piece improvements; sound packs and per-cue volume; Stockfish post-game analysis and optional Coach Mode; PGN import, usernames, LAN chat and time controls; English, Azerbaijani, Turkish and Russian localization; configurable shortcuts, save migration verification, installer and portable distribution.

Implement multiplayer changes with server-authoritative validation and tests. Preserve existing chess behavior and AGPL/GPL attribution, including `licenses/` and `stockfish-source.zip`. Do not remove or rewrite historical save data during migration.

## 3.0+

3D board, internet matchmaking, online profiles, ratings and achievements are deferred and are not part of the 2.5 release.
