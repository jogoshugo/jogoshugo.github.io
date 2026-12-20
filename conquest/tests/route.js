// node tests/route.js -> supply route through own land, made with the panel
const {chromium}=require('playwright');const path=require('path');
const center=async(pg,id)=>pg.evaluate(id=>{const r=document.querySelector(`.badge[data-id="${id}"] .disc`).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},id);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.click('#bNew');await pg.click('#bGo');await pg.waitForTimeout(300);
// give player 1 a chain of three countries in South America
await pg.evaluate(()=>{const G=__er.G;for(const id of IDS)if(G.terr[id].owner===0&&id!=='arg')G.terr[id].owner=-1;for(const id of ['arg','bra','col'])Object.assign(G.terr[id],{owner:0,troops:20});for(const p of G.players)if(p.id)for(const id of ['per'])G.terr[id].owner=-1;G.players[0].capital='bra'});
await pg.evaluate(()=>focusOn('bra',900));await pg.waitForTimeout(200);
let p=await center(pg,'arg');await pg.mouse.click(p.x,p.y);await pg.waitForTimeout(200);
await pg.click('#pRoute');await pg.waitForTimeout(200);
p=await center(pg,'col');await pg.mouse.click(p.x,p.y);await pg.waitForTimeout(200);
console.log('routes',await pg.evaluate(()=>JSON.stringify(__er.G.routes)));
await pg.evaluate(()=>{for(let i=0;i<20;i++)__er.step(0.05)});await pg.waitForTimeout(200);
await pg.screenshot({path:'/tmp/er_route.png'});
const before=await pg.evaluate(()=>Math.floor(__er.G.terr.col.troops));
await pg.evaluate(()=>{for(let i=0;i<600;i++)__er.step(0.05)});
console.log('col before',before,'after 30s',await pg.evaluate(()=>Math.floor(__er.G.terr.col.troops)),'arg',await pg.evaluate(()=>Math.floor(__er.G.terr.arg.troops)));
console.log('errors',errs);await b.close()})();
