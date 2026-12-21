// shared helpers for the browser tests. PixiJS comes from the CDN on the real page; tests serve a local copy:
// PIXI_JS=/path/to/pixi.min.js (pixi.js 8.23.0 from npm), default /tmp/pixi.min.js
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const PIXI_JS=process.env.PIXI_JS||'/tmp/pixi.min.js';
async function open(opts={}){
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await b.newPage(Object.assign({viewport:{width:1280,height:800}},opts));
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:fs.readFileSync(PIXI_JS),contentType:'application/javascript'}));
  await pg.goto('file://'+path.resolve(__dirname,'../index.html'));
  await pg.waitForFunction(()=>window.__er&&window.__er.ready,null,{timeout:60000});
  return {b,pg,errs};
}
// screen position of a territory's marker
const at=(pg,id)=>pg.evaluate(id=>{const c=__er.cam(),p=__er.POS[id];const s=innerWidth/c.w;return{x:(p.x-c.x)*s,y:(p.y-c.y)*s}},id);
async function newGame(pg,{ais=3,two=false}={}){
  await pg.click('#bNew');if(two)await pg.click('#two');
  await pg.click(`[data-ai="${ais}"]`);await pg.click('#bGo');await pg.waitForTimeout(1500);
}
module.exports={open,at,newGame};
