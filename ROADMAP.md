# Woodpush roadmap

## 2.5, incremental delivery

- [x] Add pure, tested display preference validation (light/dark/automatic, UI scale, animation duration, highlight and arrow colours).
- [ ] Complete branding across UI, executable resources, docs and packaging, with copyright for Roman Vahabov & Fateh "Bio" Mammadzada. Preserve third-party notices.
- [ ] Wire display preferences into Settings, saved preferences, Chessground animation and F11 fullscreen; verify dark styling.
- [ ] Extra wood/marble boards and properly licensed piece sets.
- [ ] Premoves, draw offers, rematch, resume versus AI, configurable time controls and captured pieces.
- [ ] Sound packs, individual volumes, clock ticking and low-time warning.
- [ ] Stockfish post-game analysis, evaluation, best moves, mistake/blunder labels, accuracy, PGN import and Coach Mode (off by default in casual/LAN).
- [ ] LAN usernames, authoritative clocks, rate-limited chat, draw/rematch protocol, reconnect tests.
- [ ] English, Azerbaijani, Turkish translations; retain Russian if present. Custom keyboard shortcuts.
- [ ] Versioned save migration, Windows installer and portable build documentation.

## 3.0+

Deferred: 3D board, internet matchmaking, accounts/profiles, ratings and achievements. Do not silently change casual timeout rules or require online services.

## Release requirements

Preserve AGPL notices, all files in `licenses/`, `stockfish-source.zip`, existing save data and gameplay. Run `npm test`, `npm run build`, `python package.py`, Go tests, Windows build and manual LAN/Windows smoke tests before merging a release.
