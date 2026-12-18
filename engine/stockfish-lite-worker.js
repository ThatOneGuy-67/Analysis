/* Stockfish.js 19.0.2 Lite single-threaded build. GPL-3.0.
   The matching JS and WASM files are copied beside this worker during Pages deployment. */
const ENGINE_BASE = new URL("./", self.location.href).href;
self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  if (path.endsWith(".wasm")) {
    return new URL("stockfish-19-lite-single.wasm", ENGINE_BASE).href;
  }
  return new URL(path, ENGINE_BASE).href;
};
importScripts(new URL("stockfish-19-lite-single.js", ENGINE_BASE).href);
