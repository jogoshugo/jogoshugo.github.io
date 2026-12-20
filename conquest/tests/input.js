// node tests/input.js -> drag-to-attack, panel upgrade, phone layout, two players
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
const center=async(pg,id)=>pg.evaluate(id=>{const r=document.querySelector(`.badge[data-id="${id}"] .disc`).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},id);
(async()=>{
  const b=await chromium.launch();
  const errs=[];
  // desktop: drag
  let pg=await b.newPage({viewport:{width:1280,height:800}});pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(URL);await pg.click('#bNew');await pg.click('#bGo');await pg.waitForTimeout(500);
  const cap=await pg.evaluate(()=>__er.G.players[0].capital);
  const nb=await pg.evaluate(c=>(__er.NB[c].find(l=>!l.sea)||__er.NB[c][0]).to,cap);
  await pg.evaluate(c=>{__er.G.terr[c].troops=40},cap);
  const a=await center(pg,cap),z=await center(pg,nb);
  await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move((a.x+z.x)/2,(a.y+z.y)/2,{steps:5});await pg.mouse.move(z.x,z.y,{steps:5});
  await pg.screenshot({path:'/tmp/er_drag.png'});
  await pg.mouse.up();
  console.log('armies after drag:',await pg.evaluate(()=>JSON.stringify(__er.G.armies.map(a=>[a.from,a.to,a.n]))),'cap',cap,'->',nb);
  await pg.waitForTimeout(2500);
  console.log('target now:',await pg.evaluate(n=>JSON.stringify(__er.G.terr[n]),nb));
  // tap to open panel and buy walls
  await pg.evaluate(()=>{__er.G.players[0].gold=500});
  await pg.mouse.click(a.x,a.y);await pg.waitForTimeout(300);
  await pg.click('.bd[data-b="defense"]');await pg.waitForTimeout(200);
  await pg.screenshot({path:'/tmp/er_panel.png'});
  console.log('walls level:',await pg.evaluate(c=>__er.G.terr[c].lv.defense,cap));
  await pg.close();
  // phone landscape, two players
  pg=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(URL);await pg.screenshot({path:'/tmp/er_ph_title.png'});
  await pg.click('#bNew');await pg.click('#two');await pg.screenshot({path:'/tmp/er_ph_setup.png',fullPage:true});
  await pg.click('#bGo');await pg.waitForTimeout(500);
  await pg.evaluate(()=>{for(let i=0;i<1200;i++)__er.step(0.05)});await pg.waitForTimeout(300);
  await pg.screenshot({path:'/tmp/er_ph_game.png'});
  const c2=await pg.evaluate(()=>__er.owned(0)[0]);
  if(c2){const p=await center(pg,c2);await pg.touchscreen.tap(p.x,p.y);await pg.waitForTimeout(300);await pg.screenshot({path:'/tmp/er_ph_panel.png'})}
  console.log('errors:',errs);await b.close();
})();
