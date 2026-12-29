# Woodpush roadmap

## 2.5 foundation (in progress)
- Product identity, developer copyright, appearance toggle with light/dark/system theme.
- Preserve existing board finishes, chess rules, saved games, LAN replay and licensed Stockfish assets.
- Follow-up: move appearance settings into validated game preferences, complete Windows resource branding, rebuild embedded source archive and run CI.

## 2.5 gameplay and personalization (not yet implemented)
- Additional wood/marble boards and properly licensed piece sets; adjustable animation speed, highlight/arrow colors, UI scaling, borderless fullscreen.
- Move/capture/check animations, premoves, draw offers, rematch, resume versus AI, custom clocks and captured-piece display.
- Selectable wooden and standard sound packs, clock tick, independent volumes and low-time warning.
- PGN import/export, post-game Stockfish analysis, evaluation bar, move classification, best-move hints, accuracy, optional Coach Mode (off in casual/LAN).
- LAN usernames, authoritative time controls, sanitized/rate-limited chat, synchronized draw/rematch and reconnect.
- English, Azerbaijani and Turkish localization (retain Russian if present); customizable keyboard shortcuts, safe save migration/recovery, Windows installer and portable instructions.

## 3.0+ deferred
- 3D board, internet matchmaking, accounts/profiles, ratings, achievements.

## Release gates
1. Keep the Stockfish GPL-3.0 attribution in `licenses/` and corresponding source in `stockfish-source.zip`.
2. Do not overwrite existing user saves during any migration; keep a backup and test both old and new schemas.
3. Run `npm ci && npm test && npm run build`, Python package tests, Go tests and Windows cross-build; regenerate `source.zip` and Windows resources before distributing.
4. Do not merge until bundled UI and embedded source match the edited sources and license notices remain intact.
