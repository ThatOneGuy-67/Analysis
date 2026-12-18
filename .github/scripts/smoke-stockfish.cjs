const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(path.join(process.env.RUNNER_TEMP,"boardroom-smoke","node_modules","playwright"));

const root=process.cwd();
const names=[
  "stockfish-19-lite-single.js",
  "stockfish-19-single.js",
  "stockfish-19-asm.js",
  "lozza12_1024.js",
  "lozza12_512.js",
  "lozza12_256.js"
];
const html=`<!doctype html><meta charset="utf-8"><pre id="status">Loading…</pre><script>
window.runEngine = file => new Promise((resolve,reject)=>{
  const output=document.getElementById("status");
  const state={file,lines:[],wasm:false};
  const worker=new Worker("/engine/"+file+"?smoke="+Date.now());
  let stage="uci";
  const timeout=setTimeout(()=>{worker.terminate();reject(new Error(file+" timed out. Lines: "+state.lines.slice(-8).join(" | ")));},90000);
  worker.onerror=e=>{clearTimeout(timeout);worker.terminate();reject(new Error(file+" worker error: "+e.message));};
  worker.onmessage=e=>{
    const line=String(e.data);state.lines.push(line);
    if(line==="uciok"&&stage==="uci"){if(file.startsWith("lozza")){stage="search";worker.postMessage("position startpos");worker.postMessage("go depth 4");}else{stage="ready";worker.postMessage("isready");}}
    else if(line==="readyok"&&stage==="ready"){stage="search";worker.postMessage("position startpos");worker.postMessage("go depth 4");}
    else if(line.startsWith("bestmove ")&&stage==="search"){clearTimeout(timeout);worker.terminate();resolve({file,bestmove:line,tail:state.lines.slice(-4)});}
  };
  if(file.startsWith("lozza")){
    stage="search";
    worker.postMessage("uci");
    worker.postMessage("ucinewgame");
    worker.postMessage("position startpos");
    worker.postMessage("go depth 2");
  }else{
    worker.postMessage("uci");
  }
});
</script>`;

const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,"http://127.0.0.1").pathname;
  if(pathname==="/"){res.writeHead(200,{"content-type":"text/html; charset=utf-8","cache-control":"no-store"});res.end(html);return;}
  const file=path.basename(pathname);
  if(!names.includes(file)&&file!=="stockfish-19-lite-single.wasm"&&file!=="stockfish-19-single.wasm"){res.writeHead(404);res.end("not found");return;}
  const full=path.join(root,"engine",file);
  res.writeHead(200,{"content-type":file.endsWith(".wasm")?"application/wasm":"text/javascript","cache-control":"no-store"});
  fs.createReadStream(full).pipe(res);
});
(async()=>{
 let browser;await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  const page=await browser.newPage();await page.goto("http://127.0.0.1:"+server.address().port+"/");
  for(const name of names){const result=await page.evaluate(file=>window.runEngine(file),name);if(!/^bestmove [a-h][1-8][a-h][1-8]/.test(result.bestmove))throw new Error("Invalid best move from "+name+": "+result.bestmove);console.log("PASS",name,result.bestmove);}
  console.log("All six browser engine builds started and returned legal-looking UCI best moves.");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
