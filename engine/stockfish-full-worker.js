/* Stockfish.js 19.0.2 Full single-threaded build. GPL-3.0.
   The matching full WASM network is approximately 94 MB. */
const STOCKFISH_BASE = "https://github.com/nmrugg/stockfish.js/releases/download/v19.0.2/";
self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  if (path.endsWith(".wasm")) {
    return STOCKFISH_BASE + "stockfish-19-single.wasm";
  }
  return path;
};
importScripts(STOCKFISH_BASE + "stockfish-19-single.js");
