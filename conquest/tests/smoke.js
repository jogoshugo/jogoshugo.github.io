// node tests/smoke.js  -> plays a game with a passive human for N game seconds and takes screenshots
const {chromium}=require('playwright');const path=require('path');
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:800}});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto('file://'+path.resolve(__dirname,'../index.html'));
  await pg.screenshot({path:'/tmp/er_title.png'});
  await pg.click('#bNew');await pg.screenshot({path:'/tmp/er_setup.png'});
  await pg.click('#bGo');await pg.waitForTimeout(600);
  await pg.screenshot({path:'/tmp/er_start.png'});
  const res=await pg.evaluate(()=>{const E=window.__er;const out=[];
    for(let s=0;s<1200;s++){for(let k=0;k<20;k++)E.step(0.05);if(s%120===0)out.push(s+'s: '+E.G.players.map(p=>p.name+'='+E.owned(p.id).length+'/'+Math.floor(p.gold)).join(' '));if(E.G.over)break}
    return out.concat(['over='+E.G.over+' winner='+E.G.winner+' t='+Math.round(E.G.t)])});
  console.log(res.join('\n'));
  await pg.click('#bFit').catch(()=>{});await pg.waitForTimeout(300);
  await pg.screenshot({path:'/tmp/er_late.png'});
  console.log('errors:',errs);await b.close();
})();
