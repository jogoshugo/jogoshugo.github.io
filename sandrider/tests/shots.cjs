// Pictures of set scenes: node tests/shots.cjs <d|p|w> <scene,scene>  -> /tmp/sand_<size>_<scene>.jpg   (build first)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),dir=process.env.DIR||__dirname+'/..';
const srv=http.createServer((q,r)=>{const f=dir+(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('webp')?'image/webp':f.endsWith('mp4')?'video/mp4':'text/html'});r.end(fs.readFileSync(f))}).listen(0);
const S={
 title:()=>{T(3)},
 run:()=>{go('race');keep(4)},
 s0:()=>{go('race');keep(1.2)},s1:()=>at(2100),s2:()=>at(6000),s3:()=>at(9800,2450),s4:()=>at(7100,1700),s5:()=>at(13400,900),s6:()=>at(12000,2450),fly:()=>at(3800),
 coins:()=>{go('race');keep(1);clearAll();const p=G().P.x;for(let i=0;i<7;i++)G().ents.push({k:'spice',x:p+40+i*38,y:250-20*Math.sin(i*.5),ph:i*.9});keep(.05)},
 jump:()=>{go('race');keep(2.2);__sand.jumpDown();keep(.24)},
 glide2:()=>{go('race');keep(1.5);__sand.jumpDown();keep(1.0)},
 glide:()=>{go('race');keep(1.5);__sand.jumpDown();keep(.85)},
 slide:()=>{go('race');keep(1.2);clearAll();__sand.slideDown();keep(.18)},
 gap:()=>{go('race');keep(1);clearAll();const x=G().P.x+230;G().segs.push({t:'gap',x0:x,x1:x+120});keep(.2)},
 ledges:()=>{go('race');keep(1);clearAll();const x=G().P.x+150;G().segs.push({t:'gap',x0:x,x1:x+290});G().ledges.push({x0:x+90,x1:x+200,y:292-45});keep(.2)},
 outcrop:()=>{go('race');keep(1);clearAll();const x=G().P.x+90;G().segs.push({t:'rock',x0:x,x1:x+390,top:292-56,ramp:120});keep(.1)},
 arch:()=>{go('race');keep(1);clearAll();const x=G().P.x+190;G().ents.push({k:'arch',x,w:70,y:Math.min(G().dune(x),G().dune(x+70))-21,seed:4});keep(.1)},
 things:()=>{go('battle');keep(1);clearAll();const p=G().P.x,e=G().ents;e.push({k:'drone',x:p+120,y0:235,y:235,cd:9,ph:1},{k:'flask',x:p+180,y:240,ph:0},{k:'shield',x:p+230,y:240,ph:0},{k:'blades',x:p+280,y:240,ph:0},{k:'eel',x:p+80,y:G().dune(p+80),st:0,t:0,hgt:0},{k:'bolt',x:p+330,y:260,vx:-190,l:0},{k:'spice',x:p+50,y:230,ph:0});keep(.4)},
 ws:()=>{go('race');keep(1);clearAll();const p=G().P.x;G().segs.push({t:'rock',x0:p+260,x1:p+700,top:240,ramp:12,ws:true});G().G.ws={x:p-140,rx0:p+260,rx1:p+700,t:0,checked:false};keep(.15)},
 drum:()=>{go('race');keep(1);clearAll();G().G.meter=40;__sand.startDrum();keep(1.5)},
 burst:()=>{go('race');keep(1);clearAll();G().G.meter=40;__sand.startDrum();keep(2.15)},
 ride:()=>{go('race');keep(1);clearAll();G().G.meter=40;__sand.startDrum();keep(2.6);G().I.hold=true;keep(.75);G().I.hold=false;keep(.25)},
 ride2:()=>{go('race');keep(1);clearAll();G().G.meter=40;__sand.startDrum();keep(5)},
 launch:()=>{go('race');keep(1);clearAll();G().G.meter=40;__sand.startDrum();keep(2);G().G.ride.t=11.9;keep(.85)},
 dead:()=>{go('race');keep(2);clearAll();G().P.water=1;G().P.inv=0;G().P.shield=false;__sand.die_();keep(1.35,1)},
 salt:()=>{go('race');keep(1);G().G.dist=900;keep(2)},canyon:()=>{go('race');keep(1);G().G.dist=1700;keep(2)},night:()=>{go('race');keep(1);G().G.dist=2450;keep(2)},
 storm:()=>{go('race');keep(1);G().G.stormOn=9;keep(3)},far:()=>{go('race');keep(1);G().G.farWorm={sx:420,u:.62,span:250,dur:7};keep(.1)},
 // the scenes on the horizon: run to the place, then wait some seconds
 fight0:()=>sight(1,1.5),
 fight1:()=>sight(1,3.2),
 eat0:()=>sight(2,0.3),
 eat1:()=>sight(2,1.4),
 eat2:()=>sight(2,2.1),
 eat3:()=>sight(2,2.8),
 eat4:()=>sight(2,3.8),
 city0:()=>sight(4,1.0),
 city1:()=>sight(4,2.0),
 city2:()=>sight(4,3.0),
 city3:()=>sight(4,4.0),
 city4:()=>sight(4,5.2),
 gunship:()=>{boss(0,4.2)},scarab:()=>{boss(1,3.6)},dizzy:()=>{boss(1,5.6)},wyrm:()=>{boss(2,3.0)},wyrm2:()=>{boss(2,4.4)},raider:()=>{boss(3,4)},golem:()=>{boss(4,4)},golem2:()=>{boss(4,9.4)},wraith:()=>{boss(5,2.4)},devils:()=>{boss(5,6)},
 bomb:()=>{boss(0,3);G().G.bombCharge=1;__sand.megaBomb();keep(1.12)}};
(async()=>{const w=process.argv[2]||'d',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage(w==='d'?{viewport:{width:1280,height:720},deviceScaleFactor:+(process.env.DSF||1)}:w==='w'?{viewport:{width:1600,height:640}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true});
pg.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|ERR_FAILED|404/.test(m.text())&&console.log(m.text().slice(0,900)));pg.on('pageerror',e=>console.log('PAGE ERROR',e.stack.slice(0,600)));
await pg.addInitScript(()=>{window.__manual=true;window.__fixed=true;let now=1000;let r=7;Math.random=()=>{r=r*16807%2147483647;return r/2147483647};window.G=()=>__sand;
 // let the picture follow while skipping the costly part: every step moves the game, only the last few are drawn
 window.keep=(s,mortal)=>{const n=Math.round(s*60);for(let i=0;i<n;i++){if(!mortal){__sand.P.water=4;if(__sand.P.inv<=0.02)__sand.P.inv=.02}__sand.update(1/60);now+=1000/60;const v=__sand.view;if(v&&v.sim3d&&i>n-100)v.sim3d(now)}if(!mortal)__sand.P.inv=0};
 window.T=s=>keep(s);window.go=m=>__sand.startGame(m);window.clearAll=()=>{const s=__sand;s.ents.length=0;s.segs.length=0;s.ledges.length=0};window.at=(x,d)=>{go('race');keep(.3);__sand.P.x=x;__sand.G.camX=x-150;clearAll();if(d)__sand.G.dist=d;keep(.6);clearAll();keep(2)};window.sight=(c,s)=>{go('race');keep(.3);__sand.G.dist=600;__sand.P.x=c*2900-(c===1?100:900);__sand.G.camX=__sand.P.x-150;const A=__sand.view.dbg.acts;for(let i=0;i<900&&c!==1&&!A.has(c);i++){clearAll();keep(1/60)}for(let i=0;i<s*60;i++){clearAll();keep(1/60)}};window.boss=(i,s)=>{go('battle');keep(.6);clearAll();__sand.G.bossLvl=i;__sand.startBoss();keep(s)};window.shot=()=>{now+=1;__sand.draw(now)}});
await pg.goto('http://localhost:'+srv.address().port+'/'+(process.env.Q||''));await pg.waitForFunction(()=>window.__ready,null,{timeout:60000});
for(const s of(process.argv[3]||'title').split(',')){const t=Date.now();try{await pg.evaluate(S[s]);await pg.evaluate(()=>shot())}catch(e){console.log(s,e.message.slice(0,500))}await pg.screenshot({path:`/tmp/sand_${w}_${s}.jpg`,quality:88,type:'jpeg'});console.log(s,Date.now()-t,'ms')}
await b.close();srv.close()})();
