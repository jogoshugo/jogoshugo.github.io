const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
const types={js:'text/javascript',html:'text/html',webp:'image/webp',png:'image/png'};
const srv=http.createServer((q,r)=>{const f='/tmp/e3/dist'+(q.url==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[f.split('.').pop()]});r.end(fs.readFileSync(f))}).listen(0);
(async()=>{const which=process.argv[2]||'d';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const o=which==='d'?{viewport:{width:1280,height:720}}:{viewport:which==='p'?{width:390,height:844}:{width:844,height:390},isMobile:true,hasTouch:true};
const pg=await b.newPage(o);pg.on('console',m=>['error','warning'].includes(m.type())&&!m.text().includes('GPU stall')&&console.log(m.text().slice(0,900)));pg.on('pageerror',e=>console.log('PE',e.message));
await pg.addInitScript(()=>{window.__stop=true});await pg.goto('http://localhost:'+srv.address().port);await pg.waitForFunction(()=>window.__ready,null,{timeout:60000});
await pg.addStyleTag({content:'*{transition:none!important}'});
const snap=async(n,fn)=>{const ms=await pg.evaluate(fn);await pg.screenshot({path:`/tmp/e3/s_${which}_${n}.png`});console.log(n,ms)};
const v=(x,z,d,extra='')=>new Function(`const e=__e;const t=performance.now();e.V.intro=0;e.V.x=e.V.gx=${x};e.V.z=e.V.gz=${z};e.V.d=e.V.gd=${d};${extra};e.draw(20,.001);e.draw(20.1,.001);return Math.round((performance.now()-t)/2)+' ms'`);

await pg.evaluate(()=>{const e=__e;e.V.intro=0;window.T=30;window.run=(sec,vis)=>{const n=Math.round(sec/.05);const r=e.renderer.render;for(let i=0;i<n;i++){T+=.05;e.sim(T,.05);e.units(T)}if(window.OV){Object.assign(e.V,OV,{gx:OV.x??e.V.gx,gz:OV.z??e.V.gz,gd:OV.d});if(OV.foe!==undefined){const L=e.OP.all.filter(o=>o.side===OV.foe&&o.ty===(OV.ty||'man')&&o.alive);const o=L[0]||e.OP.all[0];e.V.x=e.V.gx=o.x;e.V.z=e.V.gz=o.z}}e.draw(T,.001);e.draw(T+.001,.001);return JSON.stringify({ph:e.OP&&e.OP.ph,att:e.OP&&e.OP.att.filter(o=>o.alive).length,def:e.OP&&e.OP.def&&e.OP.def.filter(o=>o.alive).length,fx:e.FX.length,sau:e.ST[B].o})};});
const [A,B]=(process.argv[3]||'egy,sau').split(','),times=(process.argv[4]||'2,3').split(',').map(Number);
await pg.evaluate(([a,b,u])=>{window.B=b;const e=__e;if(u)e.ST[a].u=JSON.parse(u);e.ST[a].o=0;e.V.x=e.SITE[a].x;e.V.z=e.SITE[a].z+1.5;e.V.d=12;e.draw(30,.001);e.tap(a);e.tap(b)},[A,B,process.argv[5]]);
const tag=process.argv[6]||'';const ov=process.argv[7];if(ov)await pg.evaluate(o=>{window.OV=JSON.parse(o)},ov);let n=0;await pg.waitForTimeout(100);for(const t of times){console.log(await pg.evaluate(t=>run(t),t));await pg.screenshot({path:`/tmp/e3/b_${tag||B}_${which}_${n++}.png`,timeout:60000})}
await b.close();srv.close()})();
