/* Boardroom Stockfish Lite worker v3.
   Uses the site-local v19.0.2 JavaScript + WASM assets.
   Do not point this worker at unpkg; both files are published in /engine/. */
const ENGINE_DIR = new URL("./", self.location.href);
const ENGINE_JS = new URL("stockfish-19-lite-single.js", ENGINE_DIR).href;
const ENGINE_WASM = new URL("stockfish-19-lite-single.wasm", ENGINE_DIR).href;

self.Module = self.Module || {};
self.Module.locateFile = function(path) {
  return path.endsWith(".wasm") ? ENGINE_WASM : new URL(path, ENGINE_DIR).href;
};

importScripts(ENGINE_JS);
