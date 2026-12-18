# Boardroom — Chess Analysis

A static browser chess analysis website inspired by Chessigma's analysis layout.

## Features

- Legal chess moves, castling, en passant, and promotions.
- Board flip, undo, redo, reset, and four board color palettes.
- Light/dark application theme.
- Stockfish 19 Lite (official JavaScript file runs directly as the browser Worker; its matching WASM is served beside it), optional Stockfish 19 Full, and Lozza 12 NNUE.
- Live evaluation, search depth, node count, and up to three numbered candidate lines with matching board arrows and square highlights.
- Optional two-engine team mode: Stockfish and Lozza analyze the same position and Boardroom merges their candidate rankings.
- Chess.com-inspired move-review icons for brilliant (!!), great, best, excellent, good, inaccuracies, mistakes, blunders, and missed wins. A reviewed move displays its quality icon on the destination square and in move history. These are local engine estimates, not official Chess.com labels.
- Review playback with play/pause, previous/next move, a seek slider, and adjustable speed. The move-quality marker follows the selected move during playback.
- A Humanize Elo control for Stockfish, with a number input and slider (1320–3190 Elo). It adjusts Stockfish move-selection strength; Lozza does not use the Elo limiter.
- A top-right Settings menu containing engine selection, position tools, import/export, board colors, configurable arrow/square display options, and an about:blank iframe launcher. The Start/Stop engine button stays visible in the Engine analysis card.
- Board hints follow the viewing side: White-to-move hints show with White at the bottom, and Black-to-move hints show after flipping the board to Black’s side.
- Automatic local game saving in the browser, including move history and review tags.
- Import recent completed public Chess.com games by username (no login or password).
- Load FEN, PGN, or a completed public Chess.com game; export FEN or PGN and share a position through its URL.
- Engines run in browser workers; no application backend is required. Autosaves stay in that browser on that device.

## Publish with GitHub Pages

1. Open Settings → Pages in this repository.
2. Under Build and deployment, choose GitHub Actions as the source.
3. The included workflow downloads the official Stockfish 19.0.2 Lite JS and WASM files into `engine/`, then deploys the website.
4. Open the Pages URL shown in repository settings.

## Local preview

For local use, the two Stockfish Lite release files (`stockfish-19-lite-single.js` and `stockfish-19-lite-single.wasm`) must be in the `engine/` directory together. The site runs the JavaScript file directly as a Web Worker; do not wrap it with `importScripts()`, because the engine derives the matching WASM URL from its own worker URL. Then serve the folder with a local web server, for example `python -m http.server 4173`, and visit `http://localhost:4173`.

## Engines

- Stockfish 19 Lite single-threaded is the default. The official `stockfish-19-lite-single.js` file is launched directly as a Worker, and its companion `stockfish-19-lite-single.wasm` is fetched from the same directory. This is the browser usage documented by the upstream Stockfish.js project.
- Stockfish 19 Full single-threaded is optional and its approximately 94 MB WASM model is deployed alongside the JS file. The first use may be a large download.
- Lozza 12.0 NNUE is served locally in three net widths. The upstream release estimates the JavaScript 1024 build at around 3,250 Elo; 512 and 256 are roughly 50 Elo weaker per width reduction.

A working internet connection is required to start engines for the first time.

## Third-party notices

- Stockfish.js: GNU General Public License v3.0. Source: https://github.com/nmrugg/stockfish.js
- Lozza: see https://github.com/op12no2/lozza and its release license.
- chess.js: BSD-2-Clause. Source: https://github.com/jhlywa/chess.js

See THIRD_PARTY_NOTICES.md for links and details.


## Rating notes

Engine Elo numbers are benchmarks/author estimates, not live player ratings. Stockfish ratings vary by list, hardware, time control, and engine build; the Lite neural network does not have a directly comparable rating in these labels. Lozza v12.0's release notes estimate its 1024 JavaScript build at about 3,250 Elo, with each smaller net around 50 Elo weaker. The UI uses these as context only. Move labels are approximate local analysis heuristics, not official Chess.com classifications.


## Chess.com imports

Boardroom can load completed public standard-chess games from a Chess.com username using the read-only Published-Data API. It does not ask for a password, access private games, connect to an active Live Chess match, or send moves to Chess.com. For an active game or a game that has not appeared in the public archive yet, export the PGN after the game and load it through Position tools. Boardroom is an independent project and is not affiliated with Chess.com.
