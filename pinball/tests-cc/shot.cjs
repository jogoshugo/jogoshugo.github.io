// Browser check: node pinball/tests-cc/shot.cjs script.js [w h]  (serve the repo on :8765 first)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=__dirname,NM=path.join(ROOT,'../../node_modules/three/');
(async()=>{const script=process.argv[2];const w=+(process.argv[3]||1280),h=+(process.argv[4]||800);
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const pg=await b.newPage({viewport:{width:w,height:h},...(process.env.MOBILE?{hasTouch:true,isMobile:true}:{})});const logs=[];
  pg.on('console',m=>logs.push(`[${m.type()}] ${m.text()}`));pg.on('pageerror',e=>logs.push('[pageerror] '+e));
  await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('cdn.jsdelivr.net/npm/three@0.160.0/'))return r.fulfill({path:NM+u.split('three@0.160.0/')[1],headers:{'content-type':'application/javascript','access-control-allow-origin':'*'}});
    if(u.startsWith('http://localhost'))return r.continue();return r.abort()});
  const t=Date.now();await pg.goto('http://localhost:8765/'+(process.env.PAGE||'pinball/centre-court/index.html')+'#test');
  try{await pg.waitForFunction('window.__pb&&window.__pb.ready',null,{timeout:120000})}catch(e){console.log('NOT READY',e.message)}
  console.log('load s',(Date.now()-t)/1000);
  if(script){const res=await pg.evaluate(fs.readFileSync(script,'utf8'));fs.mkdirSync(ROOT+'/shots',{recursive:true});
    if(res&&typeof res==='object'){for(const [k,v] of Object.entries(res))if(typeof v==='string'&&v.startsWith('data:image')){fs.writeFileSync(ROOT+`/shots/${k}.jpg`,Buffer.from(v.split(',')[1],'base64'));res[k]='saved'}
      if(res.pageShot)await pg.screenshot({path:ROOT+'/shots/page.png'})}
    console.log('RESULT',JSON.stringify(res).slice(0,9000))}
  for(const l of logs.slice(0,40))console.log(l);await b.close()})();
