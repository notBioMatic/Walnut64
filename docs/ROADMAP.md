# Walnut64 roadmap

## 2.8.1

- Toggle the board evaluation bar in Settings. Live LAN games keep engine assistance disabled.
- Show usernames, Chess.com avatars and Lichess flair on imported games, with offline thumbnails.

## 2.8.0

- Find public Chess.com and Lichess games by username and month, then review a selected game offline.
- Explore a color-coded evaluation graph with space above and below extreme scores.
- See move explanations, likely replies and alternative lines in all four languages.

## 2.7.0

- Switch between Stockfish 19, 18 and 17.1 Lite offline.
- Review each side’s move quality and jump directly to mistakes, inaccuracies or blunders.
- Play in Azerbaijani, Turkish, Russian or English.
- Switch themes with the sun or moon and match the Windows frame. Find copyright information in Help.

## 2.6.5

Walnut64 branding, Windows packaging and migration of existing games and preferences.

## 2.6

- Gameplay adds premoves, animated captures and checks, captured piece history, pause and resume against the computer, draw offers, rematches and custom clocks with host timing on LAN.
- Appearance adds two woods, two marbles, two piece styles, saved desktop display preferences, dark theme refinements and native borderless fullscreen.
- Audio adds three sound packs, per-event levels, optional ticking and a low-time alert.
- Analysis adds a Stockfish evaluation bar, post-game graph, best moves, mistake and blunder labels, an accuracy estimate and PGN import.

## Later work

- Optional Coach Mode, disabled by default for casual and LAN play.
- Sanitized usernames and bounded LAN chat.
- Configurable shortcuts and conflict detection.
- Versioned save migration with backups.

## 3.0+ (explicitly deferred)
- 3D chessboard and 3D piece rendering.
- Internet matchmaking and relay service.
- Accounts, profiles, ratings and achievements.

## Compatibility and release requirements
- Keep legacy game JSON compatible and migrate without overwriting a newer save.
- Preserve Stockfish attribution, `third_party/stockfish-source.zip`, all notices in `licenses/`, and AGPL source-distribution obligations.
- Never silently change existing chess rules, casual timeout rules or LAN trust boundaries, and do not require online services.
- Run JavaScript tests, the reproducible UI build, source packaging tests, Go tests and the Windows cross-build before merging a release.
- Changes are reviewed in a pull request before merging.
