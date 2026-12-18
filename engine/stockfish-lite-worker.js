/* Stockfish.js 19.0.2 Lite single-threaded build. GPL-3.0. */
const STOCKFISH_BASE = "https://unpkg.com/stockfish@19.0.2/bin/";
self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  return path.endsWith(".wasm") ? STOCKFISH_BASE + path : path;
};
importScripts(STOCKFISH_BASE + "stockfish-19-lite-single.js");
