# Woodpush 2.5

© Roman Vahabov & Fateh "Bio" Mammadzada.

A Windows x64 chess game, formerly released as KnightShift. Run Woodpush.exe as a normal user. The game uses the Microsoft Edge WebView2 Evergreen Runtime. If the runtime is missing, use the [official Windows installer](https://<scrubbed-url-domain>/en-us/microsoft-edge/webview2/). The executable is unsigned.

> Woodpush 2.5 is in development. See ROADMAP.md for what is finished and what is planned. 3D board, internet matchmaking, profiles, ratings and achievements are planned for 3.0+.

## Display

Use **Theme** in the header to choose Light, Dark or Auto (follows Windows). **Display** opens controls for UI scale, move animation duration, the move highlight and last-move arrow colours, plus a fullscreen toggle. Press **F11** at any time to enter or leave fullscreen. These preferences are stored by the app's WebView and do not change the games.json save format.

## The board

Press **B** or click the expand icon beside the board to hide the sidebar. Press **B** again or Escape to return. The status bar shows the side to move, the latest move, the active clock and the material balance. Click the level button to change difficulty in focus mode.

Use Board finish to try Walnut, Maple, Rosewood, Olive or Ebony. The Settings menu also includes flat colors and classic pieces. You can turn off the grain, last-move arrow and coordinates independently.

## Playing

You start as White against the computer at level 3 with no clock. Click or drag a piece to move. Choose **New game** to pick a side, use a clock or play another human.

- **Computer** uses Stockfish.js 17.1 Lite, single-threaded. The 10 levels change search depth, search time and engine skill. Levels 1 through 5 sometimes choose random legal moves for easier practice. These levels have no Elo calibration. You can change difficulty while playing. If the engine fails, the app displays a warning and plays a random legal move.
- **Pass & play** is for two people at one PC. Enable automatic board rotation in Settings if desired.
- **LAN** is an untimed two-player game. The host selects a private IPv4 address on their Wi-Fi or Ethernet network and chooses Create invitation. Copy the entire link to your opponent. They open it in a current browser on the same trusted network. If Windows asks about inbound connections, only allow the game on a trusted private network. Keep the app open. The first browser tab to join claims the guest seat. Reload that tab to reconnect. To invite a new guest, start another game. Closing the host or starting a different game closes the room. Guest Wi-Fi isolation and VPN adapters can prevent connections. This is unencrypted local play. There is no public lobby, internet relay or account system.

Use F to flip the board, H for a hint and U to undo. The left and right arrow keys review moves. Home goes to the start and End returns to the latest position. Right-click marks a square and right-drag draws an arrow. Click a square to clear drawings. Use the download icon beside Moves for a PGN file.

Clocks start after White's first move and run while reviewing or opening dialogs. Timed games use casual rules. Threefold repetition and the 50-move rule end games automatically. A timeout against a lone king is drawn. Other timeouts award the opponent a win without testing all possible mating sequences.

## Saves and upgrading from KnightShift

Woodpush stores games in %APPDATA%\Woodpush\games.json. On first launch it copies an existing save from %APPDATA%\KnightShift and then, if there is still none, from %LOCALAPPDATA%\KnightShift. A save is copied only when the Woodpush folder does not already contain one, and the old files are never modified or deleted, so you can always go back to KnightShift. Close KnightShift before the first Woodpush launch. Board and piece preferences stored inside games.json migrate with the save; the new theme and display settings start from defaults.

Play in one app window at a time. Computer and pass-and-play positions save after moves and resume on launch. The game keeps up to 50 records plus the current game. Only the host records completed LAN games. Network rooms do not survive a host restart.

## Development

Woodpush uses Go for the native Windows window, local HTTP service, saves, and two-seat WebSocket host. Chessground renders the board. The client uses chess.js and the LAN server validates moves independently with notnil/chess. The program uses selected Lichess components and ports listed in CREDITS.md. It runs independently of Lichess services.

The archive includes Go dependencies, Windows resource data, app assets, the compiled UI and source. Use Go 1.24.2 or later and Python 3. Run the following from the project folder to regenerate the allowlisted source distribution and package the included UI.

    python package.py
    go test -buildvcs=false .
    go build -buildvcs=false -trimpath -ldflags="-s -w -H=windowsgui" -o Woodpush.exe .

For JavaScript tests and a reproducible bundle check, run `npm ci`, `npm test`, then `npm run build`. The CI workflow runs JS tests, checks that the committed UI bundle is current, regenerates and verifies the source archive, runs Go tests (including race) and cross-builds Woodpush.exe.

On Linux, prefix the final build with GOOS=windows GOARCH=amd64. For local browser tests on Linux, run KS_TEST_DATA=/tmp/ks-test go run -buildvcs=false . and open the printed URL. The Linux test host restricts both seats to loopback. The Windows host binds LAN games to the selected private IPv4 interface.

To regenerate the art with Node.js 24, run `node carve.cjs` for the pieces and `node timber.cjs` for the wood. To change the UI source, use Node.js 24 and npm. Run npm ci and npm run build before repeating the packaging steps. Source for the bundled chess libraries is included in js-sources.zip. To change the icon or manifest, regenerate the resource object with github.com/akavel/rsrc v0.10.2 using rsrc -ico icon.ico -manifest app.manifest -arch amd64.

The source.zip generated by package.py is embedded in the executable. Help offers that archive to both the host and network guest. Rebuild it whenever redistributing a changed version.

## License

Woodpush source is licensed under GNU AGPL version 3 or later. See LICENSE and CREDITS.md. Dependencies and assets, including Stockfish (see licenses/ and stockfish-source.zip), retain their respective licenses. This software comes without warranty.
