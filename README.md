# Boardroom — Chess Analysis

A static browser chess analysis website inspired by Chessigma's analysis layout.

## Features

- Legal chess moves, castling, en passant, and promotions.
- Board flip, undo, redo, reset, and four board color palettes.
- Light/dark application theme.
- Stockfish 19 Lite (served locally by the GitHub Pages deployment), optional Stockfish 19 Full, and Lozza 12 NNUE.
- Live evaluation, search depth, node count, best move, and three principal variations.
- Load FEN or PGN, export FEN or PGN, and share a position through its URL.
- Engines run in browser workers; no application backend is required.

## Publish with GitHub Pages

1. Open Settings → Pages in this repository.
2. Under Build and deployment, choose GitHub Actions as the source.
3. The included workflow downloads the official Stockfish 19.0.2 Lite JS and WASM files into `engine/`, then deploys the website.
4. Open the Pages URL shown in repository settings.

## Local preview

For local use, put the two Stockfish Lite release files beside `stockfish-lite-worker.js` in the `engine/` directory. Then serve the folder with a local web server, for example `python -m http.server 4173`, and visit `http://localhost:4173`.

## Engines

- Stockfish 19 Lite single-threaded is the default. GitHub Actions fetches the matching official JavaScript and WASM files at deployment time, so the browser loads them from the same origin as the site.
- Stockfish 19 Full single-threaded is optional and loads its approximately 94 MB WASM model from the official v19.0.2 release when selected.
- Lozza 12 NNUE is loaded from its upstream release when selected.

A working internet connection is required to start engines for the first time.

## Third-party notices

- Stockfish.js: GNU General Public License v3.0. Source: https://github.com/nmrugg/stockfish.js
- Lozza: see https://github.com/op12no2/lozza and its release license.
- chess.js: BSD-2-Clause. Source: https://github.com/jhlywa/chess.js

See THIRD_PARTY_NOTICES.md for links and details.
