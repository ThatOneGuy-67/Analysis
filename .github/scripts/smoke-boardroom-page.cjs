const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require(path.join(process.env.RUNNER_TEMP,"boardroom-smoke","node_modules","playwright"));
const root=process.cwd();
const pageSource=fs.readFileSync(path.join(root,"index.html"),"utf8");
const qualityTypes=["brilliant","great","best","excellent","good","inaccuracy","mistake","blunder","missed"];
for(const type of qualityTypes)if(!pageSource.includes("review-quality-"+type))throw new Error("Missing review icon styling: "+type);
if(!pageSource.includes('brilliant:["!!","Brilliant"]'))throw new Error("The Chess.com-style brilliant !! icon is missing.");


const pgn='[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2026.12.17"]\n[Round "-"]\n[White "testuser"]\n[Black "opponent"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';

const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
  const file=pathname==="/"?path.join(root,"index.html"):path.resolve(root,"."+pathname);
  if(!file.startsWith(root+path.sep)){
    res.writeHead(403);res.end("forbidden");return;
  }
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end("not found");return;}
  const ext=path.extname(file);
  const type=ext===".html"?"text/html; charset=utf-8":ext===".js"?"text/javascript; charset=utf-8":ext===".wasm"?"application/wasm":ext===".svg"?"image/svg+xml":"application/octet-stream";
  res.writeHead(200,{"content-type":type,"cache-control":"no-store"});
  fs.createReadStream(file).pipe(res);
});

(async()=>{
 let browser;
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const pageErrors=[];
  page.on("pageerror",e=>pageErrors.push(e.message));
  await page.route("https://api.chess.com/**",async route=>{
    const url=new URL(route.request().url());
    const callback=url.searchParams.get("callback");
    if(!callback){await route.fulfill({status:400,body:"missing callback"});return;}
    const payload=url.pathname.endsWith("/archives")
      ? {archives:["https://api.chess.com/pub/player/testuser/games/2026/12"]}
      : {games:[{
          url:"https://www.chess.com/game/live/123456789",
          pgn,
          rules:"chess",
          time_class:"blitz",
          end_time:1797552000,
          white:{username:"testuser",rating:1200,result:"win"},
          black:{username:"opponent",rating:1190,result:"checkmated"}
        }]};
    await route.fulfill({status:200,contentType:"application/javascript; charset=utf-8",body:callback+"("+JSON.stringify(payload)+");"});
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/");
  await page.waitForFunction(()=>document.querySelectorAll("#board .square").length===64,{timeout:20000});
  if(!await page.locator("#engineToggle").evaluate(el=>!!el.closest(".analysis-card")))throw new Error("Start engine is not in Engine analysis.");
  if(await page.locator("#settingsMenu #engineToggle").count()!==0)throw new Error("Start engine still appears inside Settings.");
  console.log("PASS Start engine is back in the Engine analysis card.");
  const settingsPlacement=await page.locator("#settingsMenuBtn").evaluate(el=>el.parentElement.classList.contains("top-actions"));
  if(!settingsPlacement)throw new Error("Settings button is not in the top-right actions area.");
  console.log("PASS Settings menu is positioned in the top-right toolbar.");
  await page.locator("#settingsMenuBtn").click();
  await page.waitForFunction(()=>document.querySelector("#settingsMenu").classList.contains("open"));
  const launcherPopupPromise=page.waitForEvent("popup");
  await page.locator("#launchAboutBlank").click();
  const launcherPopup=await launcherPopupPromise;
  await launcherPopup.locator("iframe").waitFor({timeout:10000});
  const launcherSrc=await launcherPopup.locator("iframe").getAttribute("src");
  if(launcherSrc!=="https://example.com/")throw new Error("About:blank launcher iframe URL mismatch: "+launcherSrc);
  await launcherPopup.close();
  console.log("PASS about:blank launcher opens the configured URL in an iframe.");

  await page.locator("#chessComUsername").fill("testuser");
  await page.locator("#fetchChessGames").click();
  await page.waitForFunction(()=>document.querySelector("#chessComGameSelect").options.length===1,{timeout:15000});
  await page.locator("#loadChessComGame").click();
  await page.waitForFunction(()=>document.querySelector("#moveCountLabel").textContent.includes("4 plies"),{timeout:10000});
  const autosaved=await page.evaluate(()=>JSON.parse(localStorage.getItem("boardroom-game-autosave-v1")||"null"));
  if(!autosaved||autosaved.moves.length!==4)throw new Error("The imported game was not automatically saved.");
  await page.reload();
  await page.waitForFunction(()=>document.querySelectorAll("#board .square").length===64,{timeout:20000});
  await page.waitForFunction(()=>document.querySelector("#moveCountLabel").textContent.includes("4 plies"),{timeout:10000});
  console.log("PASS Chess.com import and local game autosave/restore.");
  await page.locator("#settingsMenuBtn").click();

  await page.locator("#depthInput").evaluate(el=>{el.value="10";el.dispatchEvent(new Event("input",{bubbles:true}));});
  await page.locator("#settingsCloseBtn").click();
  await page.locator("#engineToggle").click();
  await page.waitForFunction(()=>document.querySelector("#bestMove").textContent!=="—"&&document.querySelector("#bestMove").textContent!=="…",null,{timeout:40000});
  await page.waitForFunction(()=>document.querySelectorAll(".square.best-outline").length===2&&document.querySelectorAll(".square.best-fill").length===2&&document.querySelector(".best-arrow-layer"),null,{timeout:15000});
  await page.waitForFunction(()=>document.querySelectorAll(".pv-marker").length>0&&document.querySelectorAll("#pvList .pv-row").length<=3,null,{timeout:15000});
  console.log("PASS numbered top-three lines and matching board highlights rendered.");
  console.log("PASS best-move arrow, outline, and full-square fill rendered together.");

  await page.locator("#settingsMenuBtn").click();
  await page.locator("#fillToggle").uncheck();
  if(await page.locator(".square.best-fill").count()!==0)throw new Error("Full-square fill did not turn off.");
  await page.locator("#fillToggle").check();
  await page.locator("#bestMoveToggle").uncheck();
  if(await page.locator(".square.best-outline, .square.best-fill, .best-arrow-layer").count()!==0)throw new Error("Master best-move switch did not hide all hints.");
  await page.locator("#bestMoveToggle").check();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("boardroom-display-settings")));
  if(saved.master!==true||saved.fill!==true)throw new Error("Visual settings were not saved.");
  console.log("PASS independent visual toggles and persisted settings.");

  await page.locator("#settingsCloseBtn").click();
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  const before=await page.evaluate(()=>window.scrollY);
  await page.evaluate(()=>{
    document.querySelector('[data-square="f1"]').click();
    document.querySelector('[data-square="b5"]').click();
  });
  const after=await page.evaluate(()=>window.scrollY);
  if(Math.abs(after-before)>1)throw new Error("The page scrolled when a move was made ("+before+" -> "+after+").");
  console.log("PASS playing a move does not scroll the whole page.");
  await page.waitForFunction(()=>document.querySelector("#bestMove").textContent!=="—"&&document.querySelector("#bestMove").textContent!=="…",null,{timeout:30000});
  if(await page.locator(".pv-marker, .best-arrow-layer, .square.best-outline, .square.best-fill").count()!==0)throw new Error("Hints should be hidden when Black is to move but White is at the bottom.");
  await page.locator("#flipBtn").click();
  await page.waitForFunction(()=>document.querySelectorAll(".pv-marker").length>0&&document.querySelector(".best-arrow-layer"),null,{timeout:15000});
  console.log("PASS hints switch to Black when the board is flipped to Black’s side.");

  await page.locator("#settingsMenuBtn").click();
  await page.locator("#ensembleToggle").check();
  const teamStart=await page.evaluate(()=>({selected:document.querySelector("#ensembleToggle").checked,engine:document.querySelector("#engineName").textContent,status:document.querySelector("#topEngineStatus").textContent}));
  console.log("Engine team restart:",JSON.stringify(teamStart));
  await page.locator("#settingsCloseBtn").click();
  await page.waitForFunction(()=>document.querySelector("#engineName").textContent.includes("Stockfish 19 Lite + Lozza 12 NNUE 512"),null,{timeout:30000});
  await page.waitForFunction(()=>document.querySelector("#pvList").dataset.engineSources==="primary,partner"&&document.querySelectorAll("#pvList .pv-row").length>0,null,{timeout:60000});
  console.log("PASS Stockfish and Lozza both contributed to the merged candidate list.");
  await page.locator("#engineToggle").click();
  await page.evaluate(()=>{
    const key="boardroom-game-autosave-v1",saved=JSON.parse(localStorage.getItem(key)||"null");
    if(!saved)throw new Error("Missing game autosave for playback test.");
    const demoTypes=["brilliant","great","best","excellent","good","inaccuracy","mistake","blunder","missed"];
    saved.moves.forEach((move,index)=>{if(demoTypes[index])move.review={type:demoTypes[index],lossCp:index*12};});
    saved.cursor=0;localStorage.setItem(key,JSON.stringify(saved));
  });
  await page.reload();
  await page.waitForFunction(()=>document.querySelector("#moveCountLabel").textContent.includes("5 plies"),null,{timeout:10000});
  const visibleReviewIcons=await page.locator("#moveScroll .move-quality").count();
  if(visibleReviewIcons!==5)throw new Error("Expected five move quality icons, found "+visibleReviewIcons);
  if((await page.locator("#moveScroll .move-quality.brilliant").textContent())!=="!!")throw new Error("Brilliant icon is not displayed as !!.");
  await page.locator("#playbackToggleBtn").click();
  await page.waitForFunction(()=>document.querySelector("#playbackPosition").textContent.startsWith("1 /"),null,{timeout:5000});
  await page.waitForFunction(()=>document.querySelector("#board [data-square=e4] .review-board-badge.review-quality-brilliant"),null,{timeout:5000});
  if((await page.locator('#board [data-square="e4"] .review-board-badge').textContent())!=="!!")throw new Error("The brilliant board marker is not rendered on the reviewed move.");
  await page.locator("#playbackToggleBtn").click();
  await page.locator("#playbackForwardBtn").click();
  await page.waitForFunction(()=>document.querySelector("#playbackPosition").textContent.startsWith("2 /")&&document.querySelector("#board [data-square=e5] .review-board-badge.review-quality-great"),null,{timeout:5000});
  console.log("PASS move-quality icons, teal brilliant !! board badge, and playback controls.");
  if(pageErrors.length)throw new Error("Browser page errors: "+pageErrors.join(" | "));
  console.log("Boardroom browser interaction smoke test passed.");
 }finally{
  if(browser)await browser.close();
  server.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
