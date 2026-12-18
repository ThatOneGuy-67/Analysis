# Boardroom — Chess Analysis

A static browser chess analysis website inspired by Chessigma's analysis layout.

## Features

- Legal chess moves, castling, en passant, and promotions.
- Board flip, undo, redo, reset, and four board color palettes.
- Light/dark application theme.
- Stockfish 19 Lite (official JavaScript file runs directly as the browser Worker; its matching WASM is served beside it), optional Stockfish 19 Full, and Lozza 12 NNUE.
- Live evaluation, search depth, node count, best move, and three principal variations.
- Load FEN or PGN, export FEN or PGN, and share a position through its URL.
- Engines run in browser workers; no application backend is required.

## Publish with GitHub Pages

1. Open Settings → Pages in this repository.
2. Under Build and deployment, choose GitHub Actions as the source.
3. The included workflow downloads the official Stockfish 19.0.2 Lite JS and WASM files into `engine/`, then deploys the website.
4. Open the Pages URL shown in repository settings.

## Local preview

For local use, the two Stockfish Lite release files (`stockfish-19-lite-single.js` and `stockfish-19-lite-single.wasm`) must be in the `engine/` directory together. The site runs the JavaScript file directly as a Web Worker; do not wrap it with `importScripts()`, because the engine derives the matching WASM URL from its own worker URL. Then serve the folder with a local web server, for example `python -m http.server 4173`, and visit `http://localhost:4173`.

## Engines

- Stockfish 19 Lite single-threaded is the default. The official `stockfish-19-lite-single.js` file is launched directly as a Worker, and its companion `stockfish-19-lite-single.wasm` is fetched from the same directory. This is the browser usage documented by the upstream Stockfish.js project.
- Stockfish 19 Full single-threaded is optional and loads its approximately 94 MB WASM model from the official v19.0.2 release when selected.
- Lozza 12 NNUE is loaded from its upstream release when selected.

A working internet connection is required to start engines for the first time.

## Third-party notices

- Stockfish.js: GNU General Public License v3.0. Source: https://github.com/nmrugg/stockfish.js
- Lozza: see https://github.com/op12no2/lozza and its release license.
- chess.js: BSD-2-Clause. Source: https://github.com/jhlywa/chess.js

See THIRD_PARTY_NOTICES.md for links and details.
