const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(path.join(
  process.env.RUNNER_TEMP,
  "boardroom-smoke",
  "node_modules",
  "playwright"
));

const root = process.cwd();
let wasmRequested = false;
const pageHtml = `<!doctype html>
<meta charset="utf-8">
<title>Boardroom Stockfish smoke test</title>
<pre id="status">Starting Stockfish worker…</pre>
<script>
  const output = document.getElementById("status");
  const state = window.__stockfishStatus = { state: "starting", bestmove: "", error: "", messages: [] };
  const worker = new Worker("/engine/stockfish-19-lite-single.js?smoke=direct");
  let stage = "uci";
  const timer = setTimeout(() => fail("Timed out waiting for Stockfish"), 25000);
  function fail(message) {
    clearTimeout(timer);
    state.state = "failed";
    state.error = message;
    output.textContent = "FAIL: " + message;
    worker.terminate();
  }
  worker.onerror = event => fail(event.message || "Worker error");
  worker.onmessage = event => {
    const line = String(event.data);
    state.messages.push(line);
    if (line === "uciok" && stage === "uci") {
      stage = "ready";
      worker.postMessage("isready");
    } else if (line === "readyok" && stage === "ready") {
      stage = "search";
      worker.postMessage("position startpos");
      worker.postMessage("go depth 4");
    } else if (line.startsWith("bestmove ") && stage === "search") {
      clearTimeout(timer);
      state.state = "passed";
      state.bestmove = line;
      output.textContent = "PASS: " + line;
      worker.terminate();
    }
  };
  worker.postMessage("uci");
</script>`;

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(pageHtml);
    return;
  }
  const fileName = pathname === "/engine/stockfish-19-lite-single.js"
    ? "stockfish-19-lite-single.js"
    : pathname === "/engine/stockfish-19-lite-single.wasm"
      ? "stockfish-19-lite-single.wasm"
      : null;
  if (!fileName) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  if (fileName.endsWith(".wasm")) wasmRequested = true;
  const filePath = path.join(root, "engine", fileName);
  res.writeHead(200, {
    "content-type": fileName.endsWith(".wasm") ? "application/wasm" : "text/javascript",
    "cache-control": "no-store"
  });
  fs.createReadStream(filePath).pipe(res);
});

(async () => {
  let browser;
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${address.port}/`);
    await page.waitForFunction(
      () => window.__stockfishStatus && ["passed", "failed"].includes(window.__stockfishStatus.state),
      null,
      { timeout: 30000 }
    );
    const result = await page.evaluate(() => window.__stockfishStatus);
    if (result.state !== "passed") {
      throw new Error(result.error || "Stockfish failed to return a best move");
    }
    if (!wasmRequested) {
      throw new Error("Stockfish did not request its companion WASM file");
    }
    console.log("Stockfish browser smoke test passed:", result.bestmove);
    console.log("Verified companion WASM request returned HTTP 200.");
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
