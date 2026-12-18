/* Stockfish.js 19.0.2 Lite single-threaded build. GPL-3.0.
   Both files are fetched from the matching official v19.0.2 release. */
const STOCKFISH_BASE = "https://github.com/nmrugg/stockfish.js/releases/download/v19.0.2/";
self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  if (path.endsWith(".wasm")) {
    return STOCKFISH_BASE + "stockfish-19-lite-single.wasm";
  }
  return path;
};
importScripts(STOCKFISH_BASE + "stockfish-19-lite-single.js");
