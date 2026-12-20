// node tests/route.js -> supply route made by dragging to a far own country, then panel button clicks while gold changes
const {chromium}=require('playwright');const path=require('path');
const center=async(pg,id)=>pg.evaluate(id=>{const r=document.querySelector(`.badge[data-id="${id}"] .disc`).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},id);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.click('#bNew');await pg.click('#bGo');await pg.waitForTimeout(300);
await pg.evaluate(()=>{const G=__er.G;for(const id of IDS)if(G.terr[id].owner>=0)G.terr[id].owner=-1;for(const id of ['arg','bra','col'])Object.assign(G.terr[id],{owner:0,troops:20});G.players.forEach((p,i)=>{p.capital=['bra','usa','chn','aus','rus','egy'][i];G.terr[p.capital].owner=i});G.players[0].gold=60});
await pg.evaluate(()=>focusOn('bra',900));await pg.waitForTimeout(200);
let a=await center(pg,'arg'),z=await center(pg,'col');
await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move(z.x,z.y,{steps:8});await pg.screenshot({path:'/tmp/er_route_drag.png'});await pg.mouse.up();
console.log('routes',await pg.evaluate(()=>JSON.stringify(__er.G.routes)));
await pg.evaluate(()=>{for(let i=0;i<600;i++)__er.step(0.05)});
console.log('col',await pg.evaluate(()=>Math.floor(__er.G.terr.col.troops)),'arg',await pg.evaluate(()=>Math.floor(__er.G.terr.arg.troops)));
// drag again to the same country stops the route
await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move(z.x,z.y,{steps:8});await pg.mouse.up();
console.log('routes after 2nd drag',await pg.evaluate(()=>JSON.stringify(__er.G.routes)));
// clicks on building buttons while the game runs
await pg.evaluate(()=>{__er.G.players[0].gold=2000});
await pg.mouse.click(a.x,a.y);await pg.waitForTimeout(300);
for(let i=0;i<5;i++){await pg.click('.bd[data-b="income"]');await pg.waitForTimeout(150)}
console.log('market level after 5 clicks',await pg.evaluate(()=>__er.G.terr.arg.lv.income));
await pg.screenshot({path:'/tmp/er_route_panel.png'});
console.log('errors',errs);await b.close()})();
