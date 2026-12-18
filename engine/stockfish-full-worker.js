/* Stockfish.js 19.0.2 Full single-threaded build. GPL-3.0.
   The associated WASM model is about 94 MB and only loads if selected. */
const STOCKFISH_BASE = "https://unpkg.com/stockfish@19.0.2/bin/";
self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  return path.endsWith(".wasm") ? STOCKFISH_BASE + path : path;
};
importScripts(STOCKFISH_BASE + "stockfish-19-single.js");
