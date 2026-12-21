// node tests/clash.js -> two enemy armies on the same link meet half way
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.click('#bNew');await pg.click('#bGo');await pg.waitForTimeout(300);
const r=await pg.evaluate(()=>{const E=__er,G=E.G;G.truce=0;G.players.forEach(p=>{if(!p.human)p.think=1e9});
  Object.assign(G.terr.bra,{owner:0,troops:31,lv:{income:0,recruit:0,defense:5}});Object.assign(G.terr.arg,{owner:1,troops:21,lv:{income:0,recruit:0,defense:5}});
  E.sendArmy(0,'bra','arg',30);E.sendArmy(1,'arg','bra',20);
  const out=[];for(let i=0;i<400&&G.armies.length;i++){E.step(0.05);if(G.armies.length===1&&!out.length)out.push('after meet: '+JSON.stringify(G.armies.map(a=>[a.owner,a.n,+(a.t/a.dur).toFixed(2)])))}
  out.push('arg owner '+G.terr.arg.owner+' troops '+G.terr.arg.troops.toFixed(1));return out.join(' | ')});
console.log(r);console.log('errors',errs);await b.close()})();
