// Checks that the test page also works in a frame without an origin, as artifacts are shown:
// sh chess/build-artifact.sh, serve the repo on :8765, node chess/tests/sandbox.cjs
const {chromium}=require('playwright');const path=require('path');const NM=path.join(__dirname,'../../node_modules/three/');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:1000,height:640}});const logs=[];
  pg.on('console',m=>logs.push(m.type()+' '+m.text()));pg.on('pageerror',e=>logs.push('pageerror '+e));
  await pg.route('**/*',r=>{const u=r.request().url();if(u.includes('three@0.160.0/'))return r.fulfill({path:NM+u.split('three@0.160.0/')[1],headers:{'content-type':'application/javascript','access-control-allow-origin':'*'}});
    if(u.endsWith('/frame.html'))return r.fulfill({contentType:'text/html',body:'<body style="margin:0"><iframe sandbox="allow-scripts" src="/artifact-chess/index.html" style="border:0;width:100vw;height:100vh"></iframe>'});
    return u.startsWith('http://localhost')?r.continue():r.abort()});
  await pg.goto('http://localhost:8765/frame.html');const f=pg.frames()[1];await f.waitForFunction('window.__pc&&window.__pc.ready',null,{timeout:20000,polling:200}).catch(e=>logs.push("NOT READY "+e.message));await pg.waitForTimeout(2500);
  console.log('origin',await f.evaluate('self.origin'),'pieces',await f.evaluate('__pc.PIECES().length'));await pg.screenshot({path:__dirname+'/shots/sandbox.png'});logs.forEach(l=>console.log(l));await b.close()})();
