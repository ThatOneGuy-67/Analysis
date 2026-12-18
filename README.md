# Boardroom — Chess Analysis

A static browser chess analysis website inspired by Chessigma's focused analysis layout.

## Features

- Legal chess moves, castling, en passant, and promotions.
- Board flip, undo, redo, reset, and four board color palettes.
- Light/dark application theme.
- Stockfish 19 Lite, optional Stockfish 19 Full, and Lozza 12 NNUE.
- Live evaluation, search depth, node count, best move, and three principal variations.
- Load FEN or PGN, export FEN or PGN, and share a position through its URL.
- Engines run in browser workers; no application backend is required.

## Publish with GitHub Pages

1. Open Settings → Pages in this repository.
2. Under Build and deployment, choose GitHub Actions as the source.
3. The included workflow deploys the root website whenever you push to main.
4. Open the Pages URL shown in repository settings.

## Local preview

Serve the folder with a local web server instead of opening index.html directly. For example, run **python -m http.server 4173** and visit **http://localhost:4173**.

## Engines

- Stockfish 19 Lite single-threaded is the default. It is about 1.7 MB and works on static hosts without special COOP/COEP headers.
- Stockfish 19 Full single-threaded is optional and downloads about 94 MB when selected.
- Lozza 12 NNUE is loaded from its upstream release when selected.

A working internet connection is required for the initial engine download.

## Third-party notices

- Stockfish.js: GNU General Public License v3.0. Source: https://github.com/nmrugg/stockfish.js
- Lozza: see https://github.com/op12no2/lozza and its release license.
- chess.js: BSD-2-Clause. Source: https://github.com/jhlywa/chess.js

See THIRD_PARTY_NOTICES.md for links and details.
