// node tests/smoke.js -> title, set-up, a game with a passive human for a while, screenshots in /tmp
const {open,newGame}=require('./lib');
(async()=>{
  const {b,pg,errs}=await open();
  await pg.screenshot({path:'/tmp/er_title.png'});
  await pg.click('#bNew');await pg.screenshot({path:'/tmp/er_setup.png'});await pg.click('#bBack2');
  for(const ais of [3,5,7]){
    await newGame(pg,{ais});
    const r=await pg.evaluate(()=>{const E=window.__er;const out=['map '+E.G.map+' '+E.IDS.length+' territories, '+E.G.players.length+' players'];
      for(let s=0;s<=600;s++){for(let k=0;k<20;k++)E.step(0.05);if(s%200===0)out.push(s+'s: '+E.G.players.map(p=>E.owned(p.id).length).join('/'));if(E.G.over)break}
      return out.join(' | ')});
    console.log(r);
    await pg.waitForTimeout(600);await pg.screenshot({path:`/tmp/er_game_${ais}.png`});
    await pg.evaluate(()=>{__er.G.over=true});await pg.keyboard.press('Escape').catch(()=>{});
    await pg.evaluate(()=>{document.querySelectorAll('.screen').forEach(s=>s.hidden=true)});
    await pg.goto(pg.url());await pg.waitForFunction(()=>window.__er&&window.__er.ready,null,{timeout:60000});
  }
  console.log('errors:',errs);await b.close();
})();
