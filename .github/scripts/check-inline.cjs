const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const html = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!match) throw new Error("Could not find the page module script.");
const source = match[1].replace(/^import\s+\{\s*Chess\s*\}\s+from\s+["'][^"']+["'];\s*/m, "");
const file = path.join(os.tmpdir(), "boardroom-inline-check.mjs");
fs.writeFileSync(file, source);
const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
if (result.status !== 0) process.exit(result.status || 1);
console.log("Boardroom page JavaScript syntax is valid.");
