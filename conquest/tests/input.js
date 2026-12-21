// node tests/input.js -> drag-to-attack, panel upgrade, supply route by drag, phone layout with two players
const {open,at,newGame}=require('./lib');
(async()=>{
  let {b,pg,errs}=await open();
  await newGame(pg,{ais:3});
  const cap=await pg.evaluate(()=>__er.G.players[0].capital);
  const nb=await pg.evaluate(c=>(__er.NB[c].find(l=>!l.sea)||__er.NB[c][0]).to,cap);
  await pg.evaluate(([c,n])=>{__er.G.terr[c].troops=40;__er.G.terr[n].owner=-1;__er.focusOn(c,700)},[cap,nb]);await pg.waitForTimeout(1300);
  let a=await at(pg,cap),z=await at(pg,nb);
  await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move((a.x+z.x)/2,(a.y+z.y)/2,{steps:5});await pg.mouse.move(z.x,z.y,{steps:5});
  await pg.screenshot({path:'/tmp/er_drag.png'});await pg.mouse.up();
  console.log('armies after drag:',await pg.evaluate(()=>JSON.stringify(__er.G.armies.filter(a=>a.owner===0).map(a=>[a.from,a.to,a.n]))),cap,'->',nb);
  await pg.waitForTimeout(400);await pg.screenshot({path:'/tmp/er_move.png'});
  await pg.evaluate(()=>{for(let i=0;i<200;i++)__er.step(0.05)});
  console.log('target owner now:',await pg.evaluate(n=>__er.G.terr[n].owner,nb));
  // panel and buildings
  await pg.evaluate(()=>{__er.G.players[0].gold=2000});
  a=await at(pg,cap);await pg.mouse.click(a.x,a.y);await pg.waitForTimeout(300);
  for(let i=0;i<3;i++){await pg.click('.bd[data-b="defense"]');await pg.waitForTimeout(120)}
  await pg.click('.bd[data-b="income"]');await pg.waitForTimeout(300);
  await pg.screenshot({path:'/tmp/er_panel.png'});
  console.log('levels:',await pg.evaluate(c=>JSON.stringify(__er.G.terr[c].lv),cap));
  // supply route: drag from the new country back to the capital
  a=await at(pg,nb);z=await at(pg,cap);
  await pg.mouse.move(a.x,a.y);await pg.mouse.down();await pg.mouse.move(z.x,z.y,{steps:8});await pg.mouse.up();
  console.log('routes:',await pg.evaluate(()=>JSON.stringify(__er.G.routes)));
  await pg.waitForTimeout(500);await pg.screenshot({path:'/tmp/er_route.png'});
  await b.close();
  // phone, two players
  ({b,pg,errs:errs2}={...(await open({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}))});
  await pg.screenshot({path:'/tmp/er_ph_title.png'});
  await newGame(pg,{ais:4,two:true});
  await pg.evaluate(()=>{for(let i=0;i<1600;i++)__er.step(0.05)});await pg.waitForTimeout(800);
  await pg.screenshot({path:'/tmp/er_ph_game.png'});
  const c2=await pg.evaluate(()=>__er.owned(0)[0]);
  if(c2){const p=await at(pg,c2);await pg.touchscreen.tap(p.x,p.y);await pg.waitForTimeout(400);await pg.screenshot({path:'/tmp/er_ph_panel.png'})}
  console.log('errors:',errs,errs2);await b.close();
})();
