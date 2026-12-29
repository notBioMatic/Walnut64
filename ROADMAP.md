# Woodpush roadmap

## 2.5 delivery stages

### Stage 1: appearance and branding (in progress)
- Light, dark and automatic system theme; default stays light.
- Display preferences for interface scale, animation duration, highlight and arrow colours.
- F11 browser fullscreen; native borderless Windows fullscreen needs separate WebView2 integration.
- Complete branding across the UI, executable resources, documentation and packaging while preserving third-party notices.
- Preserve Walnut, Maple, Rosewood, Olive and Ebony, existing piece sets, material balance and compact status bar.

### Stage 2: gameplay and audio (planned)
- Animation integration with Chessground, premoves, captured pieces, rematches, draw offers and resume against AI.
- Custom base/increment time controls, including authoritative LAN clocks.
- Selectable and properly licensed sound packs, optional clock tick, per-sound volume and low-time warning.

### Stage 3: analysis and coaching (planned)
- Stockfish post-game analysis, evaluation bar, best moves, mistake/blunder labels, accuracy estimate and validated PGN import/export.
- Coach Mode opt-in, disabled by default for casual and LAN play.

### Stage 4: LAN, accessibility and distribution (planned)
- Sanitized usernames, bounded chat, synchronized draw/rematch, reconnect and full replay.
- English, Azerbaijani, Turkish and Russian translations; configurable shortcuts and conflict detection.
- Versioned save migration with backups; Windows installer and portable build instructions.

## 3.0+ (explicitly deferred)
- 3D chessboard and 3D piece rendering.
- Internet matchmaking and relay service.
- Accounts, profiles, ratings and achievements.

## Compatibility and release requirements
- Keep legacy game JSON compatible and migrate without overwriting a newer save.
- Preserve Stockfish attribution, `stockfish-source.zip`, all notices in `licenses/`, and AGPL source-distribution obligations.
- Never silently change existing chess rules, casual timeout rules or LAN trust boundaries, and do not require online services.
- Run JavaScript tests, the reproducible UI build, source packaging tests, Go tests and the Windows cross-build before merging a release.
- Changes are reviewed in a pull request before merging.
