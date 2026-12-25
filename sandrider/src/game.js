// ===================== SANDRIDER =====================
// An original desert runner: a hooded nomad, glowing spice, and a giant sand worm you can call and ride.
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const H=360,GY=292,M2PX=20,METER_MAX=40,RIDE_T=12,WATER_MAX=4,BIOME_M=750;
const GRAV=1500,JUMP=560;
let W=640,scale=1,dpr=1;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
const TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
const fr=x=>x-Math.floor(x),hsh=n=>fr(Math.sin(n*127.1+311.7)*43758.5453);
function noise1(x){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hsh(i),hsh(i+1),u)}
const dune=x=>GY+7*Math.sin(x*.0061)+4*Math.sin(x*.017+1.3)+2*Math.sin(x*.041);

// ---------- palettes for the four regions ----------
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const BIOMES=[
 {name:'The Golden Dunes',sky0:'#27315a',sky1:'#f3a66a',sun:'#ffe0a8',sunY:150,far:'#7c5a6e',mid:'#c4844f',near:'#e9b373',deep:'#a86b3c',rock:'#8a5a3a',rockHi:'#b07a50',haze:'#f6b77a',night:0,mesa:0},
 {name:'The Salt Flats',sky0:'#3f78b3',sky1:'#dfeaf0',sun:'#fffbe8',sunY:70,far:'#97abbd',mid:'#d9d3c6',near:'#f1ece2',deep:'#c4bba8',rock:'#8f8578',rockHi:'#b5ab9c',haze:'#eef3f5',night:0,mesa:0},
 {name:'The Red Canyons',sky0:'#3a1c38',sky1:'#e3643a',sun:'#ffa060',sunY:200,far:'#6a2a2c',mid:'#9c452e',near:'#cf7740',deep:'#8a3c20',rock:'#7a3020',rockHi:'#a8502e',haze:'#e9784a',night:0.15,mesa:1},
 {name:'The Deep Desert',sky0:'#04060f',sky1:'#1e2b4a',sun:'#e8ecff',sunY:80,far:'#161c30',mid:'#2b3150',near:'#6a5d74',deep:'#2f2840',rock:'#2c2638',rockHi:'#4a4260',haze:'#334066',night:1,mesa:0}];
for(const b of BIOMES)for(const k in b)if(typeof b[k]==='string'&&b[k][0]==='#')b[k]=hex(b[k]);
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mixC=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
let PAL=null;
function palette(){const d=G.dist/BIOME_M,i=Math.floor(d),f=d-i,a=BIOMES[i%4],b=BIOMES[(i+1)%4];
  const t=clamp((f-0.86)/0.14,0,1),e=t*t*(3-2*t),o={};
  for(const k in a)o[k]=Array.isArray(a[k])?mixC(a[k],b[k],e):(typeof a[k]==='number'?lerp(a[k],b[k],e):a[k]);
  o.idx=i%4;return o}

// ---------- game state ----------
const G={mode:'title',t:0,dist:0,score:0,spice:0,meter:0,speed:235,bonus:0,camX:0,camY:0,shake:0,paused:false,elapsed:0,
  storm:0,stormOn:0,nextStorm:60,nextWS:35,wsPending:false,ws:null,drum:null,ride:null,fx:[],farWorm:null,farWormT:6,msg:null,hitFlash:0,
  rides:0,lastFlask:0,lastShield:0,biomeIdx:0,dieT:0,best:0,combo:0,comboT:0,
  gm:'race',boss:null,bossPending:false,bossWait:0,nextBoss:1000,bossLvl:0,bossKills:0,arena:null,bombCharge:0,bombSaid:false,lastBlades:0,blasts:[],flash:0,camEase:0};
const P={x:120,y:GY,vy:0,ground:true,coyote:0,buffer:0,glide:1,gliding:false,slide:0,inv:0,water:WATER_MAX,shield:false,lastSafe:120,
  state:'run',anim:0,boost:0,fastFall:false,onLedge:null,gone:false};
const I={hold:false,down:false,left:false,right:false,fire:false,ptrs:new Set()};
let segs=[],ledges=[],ents=[],parts=[],genX=0;

function resize(){dpr=Math.min(2,window.devicePixelRatio||1);const vw=innerWidth,vh=innerHeight;
  W=Math.round(clamp(H*vw/vh,420,960));scale=Math.min(vw/W,vh/H);
  cv.width=Math.round(W*scale*dpr);cv.height=Math.round(H*scale*dpr);cv.style.width=W*scale+'px';cv.style.height=H*scale+'px';checkRotate()}
function checkRotate(){const r=TOUCH&&innerHeight>innerWidth*1.05;document.getElementById('rotate').classList.toggle('open',r);
  if(r&&G.mode==='play'&&!G.paused)setPause(true)}

// ---------- terrain ----------
// Everything is sand unless a segment says it is a chasm ('gap') or a rock outcrop ('rock', with a ramp up on its left side).
function segAt(x){for(const s of segs)if(x>=s.x0&&x<s.x1)return s;return null}
function groundY(x){const s=segAt(x);if(!s)return dune(x);if(s.t==='gap')return null;
  const r=clamp((x-s.x0)/s.ramp,0,1),e=r*r*(3-2*r),d=dune(x);return d+(s.top-d)*e}
function ledgeAt(x){for(const l of ledges)if(x>=l.x0&&x<=l.x1)return l;return null}
// highest surface the feet crossed while falling from py to ny
function support(x,py,ny){let best=null,on=null;const gy=groundY(x);
  if(gy!==null&&py<=gy+14&&ny>=gy)best=gy;
  for(const l of ledges)if(x>=l.x0&&x<=l.x1&&py<=l.y+3&&ny>=l.y&&(best===null||l.y<best)){best=l.y;on=l}
  return best===null?null:{y:best,ledge:on}}

// ---------- level generator ----------
const diff=()=>clamp(G.dist/2600,0,1),spc=()=>G.speed/235;
function addSpice(x,y){ents.push({k:'spice',x,y,ph:Math.random()*6})}
function baseAt(x){const g=groundY(x);return g===null?dune(x):g}
function spiceLine(x0,n,gap,off=20){for(let i=0;i<n;i++){const x=x0+i*gap;addSpice(x,baseAt(x)-off)}}
function spiceArc(x0,x1,h,n){for(let i=0;i<n;i++){const u=i/(n-1),x=lerp(x0,x1,u);addSpice(x,lerp(baseAt(x0),baseAt(x1),u)-22-4*h*u*(1-u))}}
function mkRock(x,yb){const r=rnd(11,16),vs=[];for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;vs.push([Math.cos(a)*r*rnd(.8,1.15),Math.sin(a)*r*rnd(.85,1.35)])}
  return {k:'rock',x,y:yb===undefined?dune(x):yb,r,vs}}
function pick(w){let s=0;for(const k in w)s+=w[k];let r=Math.random()*s;for(const k in w){r-=w[k];if(r<=0)return k}return Object.keys(w)[0]}
function gen(){let n=0;while(genX<G.camX+W+700&&n++<40)pattern()}
function pattern(){
  const R=G.ride;
  if(G.bossPending||G.boss){if(Math.random()<0.35)spiceLine(genX+120,5,34);genX+=420;return}
  if(R&&genX<R.endX){patRide();return}
  if(R&&!R.calm){R.calm=true;spiceLine(genX+200,6,36);genX+=900;return}
  const d=diff(),s=spc(),b=Math.floor((genX/M2PX)/BIOME_M)%4;
  genX+=rnd(170,280)*s*(1.1-d*0.3);
  if(G.wsPending){G.wsPending=false;patWormsign();return}
  let w;
  if(G.dist<120)w={rock:3,gap:2,arc:2,outcrop:1};
  else if(b===0)w={rock:3,rocks2:2,gap:2,outcrop:2,drone:1+d*2,eel:1.5,arch:1.2,arc:1.5};
  else if(b===1)w={rock:2,rocks2:2,gap:1,outcrop:1,drone:2+d,eel:1,arch:2.2,arc:1.5};
  else if(b===2)w={rock:2,gap:3,ledges:3,outcrop:2,drone:1+d,arch:2,arc:1};
  else w={rock:2,rocks2:2,gap:2,outcrop:2,drone:2,eel:3,arch:1,arc:1};
  const k=pick(w),x=genX;
  if(k==='rock'){ents.push(mkRock(x));spiceArc(x-105*s,x+105*s,62,5);genX=x+40}
  else if(k==='rocks2'){const x2=x+rnd(200,250)*s;ents.push(mkRock(x),mkRock(x2));spiceLine(x+50*s,3,(x2-x-100*s)/2,20);genX=x2+40}
  else if(k==='gap'){const gw=clamp(rnd(70,90+d*75)*s,60,G.speed*0.56);segs.push({t:'gap',x0:x,x1:x+gw});spiceArc(x-25,x+gw+25,58+gw*0.12,5);genX=x+gw}
  else if(k==='outcrop'){const len=rnd(300,470)*s,top=GY-rnd(40,62);segs.push({t:'rock',x0:x,x1:x+len,top,ramp:120});
    spiceLine(x+150,Math.floor((len-180)/34),34,20);if(d>0.35&&Math.random()<0.5)ents.push(mkRock(x+len*0.7,top));genX=x+len+40}
  else if(k==='ledges'){const a=clamp(rnd(80,105)*s,70,G.speed*0.5),L=rnd(95,130),bb=clamp(rnd(80,105)*s,70,G.speed*0.5),ly=GY-rnd(34,56);
    segs.push({t:'gap',x0:x,x1:x+a+L+bb});ledges.push({x0:x+a,x1:x+a+L,y:ly});spiceLine(x+a+16,3,(L-32)/2,20);genX=x+a+L+bb}
  else if(k==='arch'){const y=Math.min(dune(x),dune(x+70))-21;ents.push({k:'arch',x,w:70,y,seed:Math.random()*99});
    spiceLine(x-30,4,33,9);genX=x+80}
  else if(k==='drone'){ents.push({k:'drone',x,y0:dune(x)-38,y:dune(x)-38,cd:rnd(.4,1),ph:Math.random()*6});spiceArc(x-90*s,x+90*s,70,5);genX=x+40}
  else if(k==='eel'){ents.push({k:'eel',x,y:dune(x),st:0,t:0,hgt:0});spiceArc(x-100*s,x+100*s,70,5);genX=x+40}
  else{const n=8;for(let i=0;i<n;i++){const xx=x+i*30;addSpice(xx,dune(xx)-24-Math.sin(i/(n-1)*Math.PI)*46)}genX=x+n*30}
  // canteens and shields now and then, floating where a jump reaches them
  const fx=genX+rnd(80,130)*s;
  if(G.elapsed-G.lastFlask>(P.water<WATER_MAX?22:55)&&G.dist>60&&segAt(fx)===null){G.lastFlask=G.elapsed;ents.push({k:'flask',x:fx,y:dune(fx)-58,ph:0})}
  else if(G.gm==='battle'&&G.elapsed-G.lastBlades>28&&G.dist>100&&segAt(fx)===null){G.lastBlades=G.elapsed;ents.push({k:'blades',x:fx,y:dune(fx)-58,ph:0})}
  else if(G.elapsed-G.lastShield>50&&G.dist>200&&segAt(fx)===null){G.lastShield=G.elapsed;ents.push({k:'shield',x:fx,y:dune(fx)-58,ph:0})}}
function patWormsign(){const x=genX,rx0=x+560,len=440;segs.push({t:'rock',x0:rx0,x1:rx0+len,top:GY-52,ramp:12,ws:true});
  spiceLine(rx0+150,7,38,20);ents.push({k:'wstrig',x:rx0-430,rx0,rx1:rx0+len});genX=rx0+len+520}
function patRide(){const x=genX,s=spc(),k=pick({cloud:4,rocks:2,drones:2});
  if(k==='cloud'){const n=9,hy=rnd(50,150),amp=rnd(15,45);for(let i=0;i<n;i++)addSpice(x+i*34,GY-hy-Math.sin(i*0.8)*amp);genX=x+n*34+rnd(140,240)*s}
  else if(k==='rocks'){for(let i=0;i<3;i++)ents.push(mkRock(x+i*rnd(70,110)));genX=x+330+rnd(60,140)*s}
  else{for(let i=0;i<2;i++){const y=GY-rnd(50,160);ents.push({k:'drone',x:x+i*140,y0:y,y,cd:9,ph:Math.random()*6,still:true})}spiceArc(x,x+260,40,5);genX=x+300+rnd(100,200)*s}}

// ---------- start / reset ----------
function resetWorld(){segs=[];ledges=[];ents=[];parts=[];G.fx=[];
  Object.assign(G,{t:0,dist:0,score:0,spice:0,meter:0,speed:235,bonus:0,shake:0,elapsed:0,storm:0,stormOn:0,nextStorm:rnd(55,80),nextWS:rnd(32,42),
    wsPending:false,ws:null,drum:null,ride:null,msg:null,hitFlash:0,rides:0,lastFlask:0,lastShield:0,biomeIdx:0,dieT:0,combo:0,comboT:0,camY:0,
    boss:null,bossPending:false,bossWait:0,nextBoss:1000,bossLvl:0,bossKills:0,arena:null,bombCharge:0,bombSaid:false,lastBlades:0,blasts:[],flash:0,camEase:0});
  Object.assign(P,{x:120,y:dune(120),vy:0,ground:true,coyote:0,buffer:0,glide:1,gliding:false,slide:0,inv:0,water:WATER_MAX,shield:false,lastSafe:120,
    state:'run',anim:0,boost:0,fastFall:false,onLedge:null,gone:false,knifeCd:0,blades:0,face:1});
  spiceLine(430,6,34);genX=760;G.camX=P.x-W*0.28;gen()}
function startGame(gm){audioInit();if(gm)G.gm=gm;try{localStorage.setItem('sandMode',G.gm)}catch(e){}resetWorld();G.mode='play';G.paused=false;setMusic(1);
  document.getElementById('menu').hidden=true;{const l=document.getElementById('arcadeLink');if(l)l.hidden=true}document.getElementById('touch').hidden=!TOUCH;
  ['over','help','board','pause'].forEach(id=>document.getElementById(id).classList.remove('open'));
  say(BIOMES[0].name.toUpperCase(),2.4);
  if(TOUCH&&document.documentElement.requestFullscreen&&!document.fullscreenElement)
    document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}
function toTitle(){G.mode='title';G.paused=false;resetWorld();ents=[];segs=[];ledges=[];setMusic(0);
  document.getElementById('menu').hidden=false;{const l=document.getElementById('arcadeLink');if(l)l.hidden=false}document.getElementById('touch').hidden=true;
  ['over','pause'].forEach(id=>document.getElementById(id).classList.remove('open'));updateDrumBtn()}
function say(text,dur=1.8,col='#f2c776'){G.msg={text,t:0,dur,col}}

// ---------- player ----------
function pbox(){const h=P.state==='ride'?28:(P.slide>0&&P.ground?17:34);return {x0:P.x-7,x1:P.x+7,y0:P.y-h,y1:P.y-2}}
function hurt(){if(G.mode!=='play'||P.state==='ride'||P.inv>0)return false;
  if(P.shield){P.shield=false;P.inv=0.8;sfx('shieldPop');burst(P.x,P.y-18,22,[120,220,255],180);return 'shield'}
  P.water--;P.inv=1.5;G.shake=9;G.hitFlash=0.35;G.combo=0;sfx('hit');burst(P.x,P.y-18,14,[90,170,255],140);
  if(P.water<=0)die();else say(P.water===1?'LAST DROP OF WATER!':'OUCH!',1.2,'#ff8a6a');return true}
function pitFall(){if(G.mode!=='play'){P.y=GY+170;P.vy=0;return}
  if(P.shield){P.shield=false;sfx('shieldPop')}else{P.water--;G.hitFlash=0.35;sfx('hit');G.combo=0}
  if(P.water<=0){P.water=0;P.x=P.lastSafe;P.y=baseAt(P.x);P.vy=0;P.ground=true;die();return}
  P.x=P.lastSafe;P.y=baseAt(P.x);P.vy=0;P.ground=true;P.inv=1.8;P.slide=0;P.fastFall=false;P.onLedge=null;
  ents=ents.filter(e=>!(e.x>P.x-60&&e.x<P.x+360&&['rock','drone','bolt','eel'].includes(e.k)));
  G.camX=P.x-W*0.28;if(G.drum)G.drum=null;say(P.water===1?'LAST DROP OF WATER!':'THE CHASM COST YOU WATER',1.6,'#ff8a6a')}
function updatePlayer(dt){
  if(P.state==='ride'){updateRide(dt);return}
  P.inv-=dt;P.coyote-=dt;P.buffer-=dt;P.slide-=dt;
  const dying=G.mode==='dying';
  if(dying)G.speed=Math.max(0,G.speed-700*dt);
  const spd=G.speed+P.boost;P.boost*=Math.exp(-dt*0.9);if(P.boost<4)P.boost=0;
  P.knifeCd-=dt;P.blades=Math.max(0,P.blades-dt);
  let nx;const mv=(I.right?1:0)-(I.left?1:0);
  if(G.arena){if(mv&&!dying)P.face=mv;else if(G.boss&&!dying){const c=bossCenter(G.boss);P.face=c[0]<P.x?-1:1}nx=dying?P.x:clamp(P.x+mv*215*dt,G.arena.x0+16,G.arena.x1-16);P.anim+=Math.abs(nx-P.x)*0.042}
  else{nx=P.x+spd*dt;P.face=1;P.anim+=spd*dt*0.042}
  P.blocked=false;
  {const gy=groundY(nx);if(gy!==null&&P.y>gy+(P.ground?14:16)){nx=P.x;P.blocked=true}}
  P.x=nx;
  if(!dying&&P.buffer>0&&(P.ground||P.coyote>0)){P.vy=-JUMP;P.jumpT=0;P.ground=false;P.onLedge=null;P.coyote=0;P.buffer=0;P.slide=0;sfx('jump');dust(P.x,P.y,6)}
  if(!P.ground){
    P.jumpT+=dt;let g=GRAV;if(P.vy<0&&!I.hold&&P.jumpT>0.14)g*=1.7;
    P.gliding=I.hold&&P.vy>0&&P.glide>0&&!P.fastFall&&!dying;
    if(P.gliding){g=GRAV*0.22;P.glide-=dt/1.35;if(P.vy>80)P.vy=lerp(P.vy,80,1-Math.exp(-dt*10))}
    if(P.fastFall)g=GRAV*2.6;
    P.vy+=g*dt;const py=P.y;P.y+=P.vy*dt;
    if(P.vy>=0){const s=support(P.x,py,P.y);
      if(s){P.y=s.y;P.vy=0;P.ground=true;P.onLedge=s.ledge;P.gliding=false;P.glide=1;dust(P.x,P.y,5);sfx('land');
        if(P.fastFall){P.fastFall=false;P.slide=0.45;sfx('slide')}}}
  }else{
    let s=null;
    if(P.onLedge&&P.x>=P.onLedge.x0&&P.x<=P.onLedge.x1)s=P.onLedge.y;
    else{P.onLedge=null;const gy=groundY(P.x);if(gy!==null)s=gy}
    if(s===null||s-P.y>12){P.ground=false;P.coyote=0.1;P.vy=0}else P.y=s;
    if(P.ground&&!P.onLedge&&groundY(P.x+45)!==null&&groundY(P.x-30)!==null)P.lastSafe=P.x;
    if(P.ground&&Math.random()<dt*14)parts.push({x:P.x-5,y:P.y-1,vx:-spd*0.25-rnd(10,50),vy:-rnd(20,60),l:0,ml:.5,c:PAL?PAL.near:[230,180,110],s:1.6,g:300})}
  if(P.y>GY+170)pitFall()}
function jumpDown(){audioInit();if(G.mode!=='play'||G.paused)return;I.hold=true;if(P.state!=='ride')P.buffer=0.12}
function jumpUp(){I.hold=false}
function slideDown(){audioInit();if(G.mode!=='play'||G.paused||P.state==='ride')return;
  if(P.ground){if(P.slide<=0)sfx('slide');P.slide=0.55}else{P.fastFall=true;P.gliding=false;if(P.vy<200)P.vy=200}}

// ---------- the worm ride ----------
function canDrum(){return G.mode==='play'&&!G.paused&&P.state==='run'&&P.ground&&G.meter>=METER_MAX&&!G.drum&&!G.ride&&!G.ws&&!G.boss&&!G.bossPending}
function startDrum(){if(!canDrum())return;G.drum={x:P.x-4,t:0,beats:0};say('THE DRUM CALLS THE WORM...',1.8);updateDrumBtn()}
function updateDrum(dt){const D=G.drum;D.t+=dt;
  if(D.beats<4&&D.t>=D.beats*0.42){D.beats++;sfx('thump');const gy=baseAt(D.x);for(let i=0;i<10;i++)parts.push({x:D.x+rnd(-8,8),y:gy,vx:rnd(-60,60),vy:-rnd(30,90),l:0,ml:.6,c:PAL.near,s:2,g:300});D.rings=(D.rings||[]);D.rings.push(0)}
  if(D.rings)D.rings=D.rings.map(r=>r+dt).filter(r=>r<1.2);
  if(D.t>0.9&&!D.roared){D.roared=true;sfx('rumble')}
  if(D.t>1.9)startRide()}
function startRide(){G.drum=null;G.meter=0;G.rides++;P.state='ride';P.slide=0;P.fastFall=false;P.gliding=false;P.onLedge=null;
  G.ride={t:0,hy:GY+60,vy:-820,trail:[],ending:false,free:false,hx:P.x+34,endX:P.x+RIDE_T*G.speed*1.25,calm:false};
  const cut=G.camX+W+40;segs=segs.filter(s=>s.x0<cut).map(s=>s.x1>cut?{...s,x1:cut}:s);ledges=ledges.filter(l=>l.x1<cut);
  ents=ents.filter(e=>e.x<cut&&e.k!=='wstrig');genX=Math.max(cut,P.x+200);G.wsPending=false;gen();
  for(let i=0;i<40;i++)parts.push({x:P.x+rnd(-30,60),y:baseAt(P.x),vx:rnd(-120,200),vy:-rnd(100,420),l:0,ml:rnd(.7,1.3),c:PAL.near,s:rnd(2,4),g:500});
  G.shake=12;sfx('roar');setMusic(2);say('RIDE THE WORM!  HOLD TO RISE',2.2,'#ffb14a');updateDrumBtn()}
function updateRide(dt){const R=G.ride;R.t+=dt;P.inv=Math.max(P.inv-dt,0);
  const sp=G.speed*1.25;P.x+=sp*dt;P.anim+=dt*3;R.hx=P.x+34;
  if(R.t>0.55&&!R.ending){const up=I.hold,dn=I.down;R.vy+=((up?-1750:1250)+(dn?900:0))*dt;R.vy*=1-1.6*dt}
  if(R.ending){R.vy+=-1500*dt}
  R.hy+=R.vy*dt;
  if(R.hy<GY-180){R.hy=GY-180;R.vy=Math.max(0,R.vy)}
  if(R.t>0.55&&!R.ending&&R.hy>GY-10){R.hy=GY-10;R.vy=Math.min(0,R.vy)}
  pushTrail(R,R.hx,R.hy);
  const n=R.trail[5]||R.trail[R.trail.length-1];P.y=n.y-wormR(5,80,34)+5;
  if(Math.abs(R.hy-GY)<26&&Math.random()<dt*40)parts.push({x:R.hx+rnd(-20,20),y:GY,vx:rnd(-40,160),vy:-rnd(80,240),l:0,ml:.8,c:PAL.near,s:rnd(2,3.5),g:500});
  for(const e of ents){if(e.dead)continue;
    if(['rock','drone','bolt','eel'].includes(e.k)){const ey=e.k==='rock'?e.y-e.r:e.y;if(Math.hypot(e.x-R.hx,ey-R.hy)<48||hitBox(e))smash(e)}}
  G.shake=Math.max(G.shake,1.5);
  if(R.t>=RIDE_T&&!R.ending){R.ending=true;R.endT=0;R.vy=-300;sfx('roar')}
  if(R.ending){R.endT+=dt;if(R.endT>0.42)launch()}}
function launch(){const R=G.ride;R.free=true;R.fvy=-200;P.state='run';P.ground=false;P.vy=-640;P.boost=G.speed*0.75;P.inv=1.8;P.glide=1;
  G.bonus+=250;say('+250  WHAT A RIDE!',1.8,'#ffb14a');sfx('whoosh');setMusic(1)}
function updateFreeWorm(dt){const R=G.ride;R.hx+=G.speed*1.15*dt;R.fvy+=900*dt;R.hy+=R.fvy*dt;pushTrail(R,R.hx,R.hy);
  if(Math.abs(R.hy-GY)<20&&Math.random()<dt*50)parts.push({x:R.hx,y:GY,vx:rnd(-60,180),vy:-rnd(100,300),l:0,ml:.9,c:PAL.near,s:3,g:500});
  if(R.hy>GY+260)G.ride=null}
function pushTrail(R,x,y){const t=R.trail;if(t.length<2||Math.hypot(x-t[1].x,y-t[1].y)>=6)t.unshift({x,y});else t[0]={x,y};if(t.length>90)t.length=90}
const wormR=(i,n,rh)=>rh*(1-0.6*Math.pow(i/(n-1),1.3));
function smash(e){e.dead=true;G.bonus+=50;if(G.gm==='battle')chargeBomb(0.04);sfx('smash');const c=e.k==='rock'?PAL.rock:[70,70,80];burst(e.x,e.k==='rock'?e.y-e.r:e.y,18,c,220);say('+50 SMASH!',0.8,'#ffcf6a')}

// ---------- wormsign: run to the rocks ----------
function updateWS(dt){const S=G.ws;S.t+=dt;S.x+=G.speed*1.5*dt;
  const near=1-clamp(Math.abs(S.x-P.x)/600,0,1);G.shake=Math.max(G.shake,near*5);
  if(Math.random()<dt*30)parts.push({x:S.x+rnd(-40,30),y:baseAt(S.x),vx:rnd(-60,80),vy:-rnd(40,160),l:0,ml:.8,c:PAL.near,s:rnd(2,3),g:400});
  if(!S.checked&&S.x>=P.x-6){S.checked=true;
    const seg=segAt(P.x),safe=(seg&&seg.t==='rock'&&P.x>seg.x0+8&&P.y<=groundY(P.x)+4)||P.onLedge||G.mode!=='play'||P.state==='ride';
    if(safe){S.safe=true;G.bonus+=100;say('+100  SAFE ON THE ROCK!',1.6,'#9fe28a');sfx('safe')}
    else{G.fx.push({x0:P.x-90,span:240,h:190,u:-0.35,dur:1.5,rh:36,mouth:true});P.inv=0;hurt();P.ground=false;P.onLedge=null;P.vy=-520;sfx('roar');G.ws=null;return}}
  if(S.safe&&!S.leapt&&S.x>S.rx1+120){S.leapt=true;G.fx.push({x0:S.x,span:560,h:175,u:-0.35,dur:2.2,rh:34,mouth:true});sfx('roar')}
  if(S.x>P.x+W)G.ws=null}

// ---------- death ----------
function die(){if(G.mode!=='play')return;G.mode='dying';G.dieT=0;P.state='dead';G.drum=null;updateDrumBtn();setMusic(-1);sfx('braam');say('THE DESERT CLAIMS YOU',3,'#ff8a6a')}
function updateDying(dt){G.dieT+=dt;
  if(G.dieT>0.7&&!G.deathWorm){G.deathWorm=true;G.fx.push({x0:P.x-6,span:170,h:230,u:-0.35,dur:2.2,rh:42,mouth:true,swallow:true});sfx('roar');G.shake=14}
  if(G.dieT>3.4){G.mode='over';G.deathWorm=false;gameOver()}}

// ---------- entities ----------
function hitBox(e){const b=pbox();let x0,x1,y0,y1;
  if(e.k==='rock'){x0=e.x-e.r*0.8;x1=e.x+e.r*0.8;y0=e.y-e.r*1.25;y1=e.y}
  else if(e.k==='arch'){x0=e.x;x1=e.x+e.w;y0=-999;y1=e.y}
  else if(e.k==='drone'){x0=e.x-12;x1=e.x+12;y0=e.y-6;y1=e.y+7}
  else if(e.k==='bolt'){x0=e.x-8;x1=e.x+8;y0=e.y-3;y1=e.y+3}
  else if(e.k==='eel'){if(e.hgt<12)return false;x0=e.x-9;x1=e.x+9;y0=e.y-e.hgt;y1=e.y}
  else return false;
  return b.x0<x1&&b.x1>x0&&b.y0<y1&&b.y1>y0}
function collect(e){e.dead=true;
  if(e.k==='spice'){const riding=P.state==='ride';G.spice+=riding?2:1;if(!riding&&!G.drum)G.meter=Math.min(METER_MAX,G.meter+1);
    G.combo++;G.comboT=0.7;sfx('spice');if(G.gm==='battle')chargeBomb(0.012);for(let i=0;i<6;i++)parts.push({x:e.x,y:e.y,vx:rnd(-70,70),vy:rnd(-90,30),l:0,ml:.45,c:[255,170,60],s:1.6,g:0,glow:1});
    if(G.meter>=METER_MAX&&!riding&&!G.meterFull){G.meterFull=true;say('SPICE FULL!  CALL THE WORM',2.2,'#ffb14a');sfx('ready')}}
  else if(e.k==='flask'){if(P.water<WATER_MAX){P.water++;say('+1 WATER',1,'#8fd0ff')}else{G.bonus+=200;say('+200  FULL CANTEEN',1.2,'#8fd0ff')}sfx('water');burst(e.x,e.y,12,[120,200,255],120)}
  else if(e.k==='shield'){P.shield=true;say('SAND SHIELD!',1.2,'#9fdcff');sfx('shield')}
  else if(e.k==='blades'){P.blades=9;say('FLAMING KNIVES!',1.4,'#ffb14a');sfx('shield')}}
function updateEnts(dt){const b=pbox(),pcx=P.x,pcy=(b.y0+b.y1)/2,R=G.ride;
  for(const e of ents){if(e.dead)continue;
    if(SHOTS.has(e.k)){updateShot(e,dt);continue}
    if(e.k==='spice'||e.k==='flask'||e.k==='shield'||e.k==='blades'){
      const rr=P.state==='ride'?30:(e.k==='spice'?17:20);
      if(G.mode==='play'&&(Math.hypot(e.x-pcx,e.y-pcy)<rr||(R&&!R.free&&Math.hypot(e.x-R.hx,e.y-R.hy)<42&&e.k==='spice')))collect(e);continue}
    if(e.k==='wstrig'){if(P.x>=e.x){e.dead=true;if(G.mode==='play'&&!G.ride&&!G.drum&&!G.boss&&!G.bossPending){G.ws={x:P.x-300,rx0:e.rx0,rx1:e.rx1,t:0,checked:false};say('WORMSIGN!  GET TO THE ROCKS!',2.4,'#ff8a4a');sfx('rumble');sfx('braam')}}continue}
    if(e.k==='drone'){e.ph+=dt*4;e.y=e.y0+Math.sin(e.ph)*4;if(!e.still)e.x-=22*dt;e.cd-=dt;
      if(!e.still&&e.cd<=0&&e.x-P.x<W*0.62&&e.x-P.x>140&&G.mode==='play'){e.cd=rnd(1.6,2.3);ents.push({k:'bolt',x:e.x-12,y:e.y,vx:-190,l:0});sfx('zap')}}
    if(e.k==='bolt'){e.x+=e.vx*dt;e.l+=dt;if(e.l>5)e.dead=true}
    if(e.k==='eel'){if(e.st===0&&e.x-P.x<G.speed*0.72){e.st=1;e.t=0;sfx('eel')}
      if(e.st===1){e.t+=dt;e.hgt=e.t<0.22?56*(e.t/0.22):(e.t<1.3?56:Math.max(0,56*(1-(e.t-1.3)/0.3)));if(e.t>1.6)e.st=2;
        if(e.t<0.3&&Math.random()<0.5)parts.push({x:e.x+rnd(-8,8),y:e.y,vx:rnd(-80,80),vy:-rnd(60,200),l:0,ml:.6,c:PAL.near,s:2,g:450})}}
    if(G.mode==='play'&&P.state!=='ride'&&hitBox(e)){const r=hurt();if(r==='shield'&&e.k!=='arch')smash(e)}}
  ents=ents.filter(e=>!e.dead&&e.x>G.camX-260&&e.x<G.camX+W+1600)}

// ===================== BATTLE MODE =====================
// Knives, a Mega Bomb and three bosses that take turns: a gunship that chases you while you run,
// and two that fight you in a still arena where you move left and right.
const SHOTS=new Set(['knife','bomb','missile','spike','wave','ball','fire','boulder','drop','orb','devil']);
const BOSSES=[{id:'gunship',name:'THE HARVESTER GUNSHIP',hp:36,arena:false},{id:'scarab',name:'THE IRON SCARAB',hp:44,arena:true},{id:'wyrm',name:'THE PALE WYRM',hp:48,arena:true},
  {id:'raider',name:'THE SAND RAIDER',hp:46,arena:false},{id:'golem',name:'THE STONE GOLEM',hp:54,arena:true},{id:'wraith',name:'THE DUST WRAITH',hp:44,arena:true}];
function chargeBomb(v){if(G.gm!=='battle'||G.mode!=='play')return;G.bombCharge=Math.min(1,G.bombCharge+v);
  if(G.bombCharge>=1&&!G.bombSaid){G.bombSaid=true;say(TOUCH?'MEGA BOMB READY!':'MEGA BOMB READY!  PRESS Q',1.8,'#ff8a6a');sfxB('ready')}}
function blast(x,y,r,dur=0.6,delay=0){G.blasts.push({x,y,r,t:-delay,dur})}
function later(B,t,f){B.q.push({t,f});B.q.sort((a,b)=>a.t-b.t)}
function ballistic(k,x,y,tx,tt,g){const gy=baseAt(tx),vx=(tx-x)/tt,vy=((gy-y)-0.5*g*tt*tt)/tt;return {k,x,y,vx,vy,l:0}}
function throwKnife(){if(G.mode!=='play'||G.paused||G.gm!=='battle'||P.state!=='run'||P.knifeCd>0)return;
  const fire=P.blades>0;P.knifeCd=fire?0.17:0.3;const d=P.face,y=P.y-(P.slide>0&&P.ground?9:22),base=G.arena?0:G.speed+P.boost;
  const B=G.boss,aimOn=B&&!B.dead&&['gunship','raider','wraith'].includes(B.id),c=aimOn?bossCenter(B):null,aim=aimOn?Math.atan2(c[1]-y,c[0]-P.x):0;
  for(const a0 of fire?[-0.13,0,0.13]:[0]){const a=a0+aim,vx=aimOn?Math.cos(a)*540:Math.cos(a)*540*d,vy=Math.sin(a)*540;ents.push({k:'knife',x:P.x+(vx<0?-10:10),y,vx:vx+base,vy,l:0,fire,d:vx<0?-1:1,ang:Math.atan2(vy,vx)})}sfxB('knife')}
function megaBomb(){if(G.mode!=='play'||G.paused||G.gm!=='battle'||G.bombCharge<1||P.state!=='run')return;G.bombCharge=0;G.bombSaid=false;
  const [tx,ty]=G.boss?bossCenter(G.boss):[P.x+W*0.45,GY-80];ents.push({k:'missile',x:P.x,y:P.y-30,sx:P.x,sy:P.y-30,tx,ty,t:0,dur:1.0,ang:-1});sfxB('launch');say('MEGA BOMB AWAY!',1,'#ffffff');updateTouch()}
function megaBoom(x,y){G.flash=1.1;G.shake=24;blast(x,y,260,1.1);burst(x,y,70,[255,190,100],380);sfxB('mega');
  let n=0;for(const o of ents)if(!o.dead&&o.x>G.camX-40&&o.x<G.camX+W+40&&['rock','drone','bolt','eel','bomb','spike','ball','wave','fire','boulder','drop','orb','devil'].includes(o.k)){o.dead=true;n++}
  G.bonus+=n*50;if(G.boss)damageBoss(Math.ceil(G.boss.max*0.3),true);else say('+'+(n*50)+'  BOOM!',1.4,'#ffcf6a')}
function explodeAt(x,y,r){blast(x,y-6,r*1.6,0.45);sfxB('boom');G.shake=Math.max(G.shake,6);if(Math.abs(P.x-x)<r&&P.y>y-r*0.8)hurt()}
function updateShot(e,dt){e.l+=dt;
  if(e.k==='knife'){e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.l>1.1){e.dead=true;return}
    const gy=groundY(e.x);if(gy!==null&&e.y>gy){e.dead=true;return}
    if(G.boss&&!G.boss.dead&&bossHit(e.x,e.y)){e.dead=true;damageBoss(e.fire?1.5:1);sfxB('clink');
      for(let i=0;i<5;i++)parts.push({x:e.x,y:e.y,vx:rnd(-120,40)*e.d,vy:rnd(-120,60),l:0,ml:.3,c:e.fire?[255,160,60]:[230,230,240],s:1.6,g:200});return}
    for(const o of ents){if(o.dead)continue;
      if(o.k==='drone'&&Math.abs(o.x-e.x)<15&&Math.abs(o.y-e.y)<11){e.dead=true;smash(o);return}
      if(o.k==='orb'&&Math.hypot(o.x-e.x,o.y-e.y)<13){e.dead=true;o.dead=true;G.bonus+=10;burst(o.x,o.y,8,[240,190,120],90);sfxB('clink');return}
      if(o.k==='eel'&&o.hgt>12&&Math.abs(o.x-e.x)<11&&e.y>o.y-o.hgt&&e.y<o.y){e.dead=true;smash(o);return}
      if(o.k==='rock'&&Math.abs(o.x-e.x)<o.r*0.8&&e.y>o.y-o.r*1.2){e.dead=true;sfxB('clink');return}}
    if(e.fire&&Math.random()<0.5)parts.push({x:e.x,y:e.y,vx:0,vy:-20,l:0,ml:.25,c:[255,150,50],s:2,g:0,glow:1});return}
  if(e.k==='boulder'||e.k==='drop'||e.k==='orb'||e.k==='devil'){updShot2(e,dt);return}
  if(e.k==='bomb'){e.vy+=600*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const gy=baseAt(e.x);if(e.y>=gy){e.dead=true;explodeAt(e.x,gy,34);ents.push({k:'fire',x:e.x,y:gy,l:0})}return}
  if(e.k==='fire'){if(e.l>2.6){e.dead=true;return}if(Math.abs(P.x-e.x)<15&&P.y>e.y-10)hurt();
    if(Math.random()<0.4)parts.push({x:e.x+rnd(-10,10),y:e.y-4,vx:rnd(-10,10),vy:-rnd(30,70),l:0,ml:.5,c:[255,140,40],s:2.5,g:0,glow:1});return}
  if(e.k==='spike'||e.k==='ball'){e.vy+=(e.k==='ball'?520:700)*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const gy=baseAt(e.x);
    if(e.y>=gy){e.dead=true;dust(e.x,gy,6);if(e.k==='ball')explodeAt(e.x,gy,20);return}
    if(Math.abs(e.x-P.x)<9&&e.y>P.y-32&&e.y<P.y)hurt();return}
  if(e.k==='wave'){e.x+=e.vx*dt;if(e.l>3||(G.arena&&(e.x<G.arena.x0-20||e.x>G.arena.x1+20)))e.dead=true;
    if(Math.abs(e.x-P.x)<12&&P.y>baseAt(e.x)-15)hurt();
    if(Math.random()<0.6)parts.push({x:e.x,y:baseAt(e.x),vx:rnd(-40,40),vy:-rnd(60,160),l:0,ml:.5,c:PAL.near,s:2.5,g:400});return}
  if(e.k==='missile'){const [tx,ty]=G.boss&&!G.boss.dead?bossCenter(G.boss):[e.tx,e.ty];e.t+=dt/e.dur;const t=Math.min(1,e.t),cx=(e.sx+tx)/2,cy=Math.min(e.sy,ty)-170;
    const ox=e.x,oy=e.y;e.x=(1-t)*(1-t)*e.sx+2*(1-t)*t*cx+t*t*tx;e.y=(1-t)*(1-t)*e.sy+2*(1-t)*t*cy+t*t*ty;if(t>0.01)e.ang=Math.atan2(e.y-oy,e.x-ox);
    parts.push({x:ox,y:oy,vx:rnd(-30,30),vy:rnd(-30,30),l:0,ml:.5,c:[255,200,120],s:3,g:0,glow:1});
    if(t>=1){e.dead=true;megaBoom(e.x,e.y)}}}
// ---- bosses ----
function battleTick(dt){
  if(!G.boss&&!G.bossPending&&G.score>=G.nextBoss&&!G.ride&&!G.drum&&!G.ws&&P.state==='run'){G.bossPending=true;G.bossWait=0;say('SOMETHING IS COMING...',2.2,'#ff8a4a');sfx('rumble')}
  if(G.bossPending){G.bossWait+=dt;if(G.bossWait>1.8&&P.ground&&clearAhead())startBoss()}
  if(G.boss)updateBoss(dt)}
function clearAhead(){const a=G.camX-30,b=G.camX+W+80;if(segs.some(s=>s.x1>a&&s.x0<b)||ledges.some(l=>l.x1>a&&l.x0<b))return false;
  return !ents.some(e=>e.x>a&&e.x<b&&['rock','drone','bolt','eel','arch','wstrig'].includes(e.k))}
function startBoss(){G.bossPending=false;const lvl=G.bossLvl++,def=BOSSES[lvl%BOSSES.length],cyc=Math.floor(lvl/BOSSES.length),hp=Math.round(def.hp*(1+0.45*cyc));
  const B=G.boss={def,id:def.id,lvl,cyc,hp,max:hp,t:0,pt:2.2,step:0,q:[],flash:0,fast:1+0.18*cyc,st:'intro',stT:0,face:-1,itemT:8,x:0,y:0,jy:0};
  if(def.arena){G.arena={x0:G.camX,x1:G.camX+W};P.boost=0}
  if(B.id==='gunship'){B.x=P.x+W;B.y=GY-150}
  else if(B.id==='scarab'){B.x=G.arena.x1+80;B.y=GY;B.st='enter'}
  else if(B.id==='wyrm'){B.rx=G.arena.x0+W*0.7;B.st='under';B.stT=0;B.hx=B.rx;B.hy=GY+90}
  else if(B.id==='raider'){B.x=P.x-W*0.7;B.y=GY;B.pt=2.5}
  else if(B.id==='golem'){B.x=G.arena.x1+60;B.y=GY;B.st='enter'}
  else{B.x=G.arena.x0+W*0.72;B.y=GY-100;B.st='enter';B.alpha=0}
  setMusic(2);say(def.name,2.6,'#ff6a4a');sfx('roar');sfx('braam');updateTouch()}
function bossCenter(B){return B.id==='gunship'?[B.x,B.y]:B.id==='scarab'?[B.x,B.y-B.jy-28]:B.id==='raider'?[B.x,B.y-30]:B.id==='golem'?[B.x,B.y-60]:B.id==='wraith'?[B.x,B.y+(B.bob||0)-10]:[B.hx,Math.min(B.hy,GY-20)]}
function bossHit(x,y){const B=G.boss;
  if(B.id==='gunship')return ((x-B.x)/58)**2+((y-B.y)/22)**2<1;
  if(B.id==='scarab')return Math.abs(x-B.x)<50&&y>B.y-B.jy-56&&y<B.y-B.jy;
  if(B.id==='raider')return Math.abs(x-B.x)<58&&y>B.y-56&&y<B.y;
  if(B.id==='golem')return Math.abs(x-B.x)<30&&y>B.y-114&&y<B.y;
  if(B.id==='wraith')return (B.alpha==null||B.alpha>0.5)&&Math.hypot(x-B.x,y-(B.y+(B.bob||0)-6))<26;
  return B.hy<GY&&Math.hypot(x-B.hx,y-B.hy)<32}
function damageBoss(n,big){const B=G.boss;if(!B||B.dead)return;if(((B.id==='scarab'&&B.st==='dizzy')||(B.id==='golem'&&B.st==='tired'))&&!big)n*=2;
  B.hp-=n;B.flash=0.1;if(!big){chargeBomb(0.03);G.bonus+=5;sfxB('hit')}if(B.hp<=0)bossDefeated()}
function bossDefeated(){const B=G.boss,[x,y]=bossCenter(B);B.dead=true;G.bossKills++;
  for(let i=0;i<5;i++)blast(x+rnd(-45,45),y+rnd(-30,20),90,0.7,i*0.18);
  burst(x,y,50,[255,180,90],300);G.shake=18;G.flash=0.6;sfxB('boom');setTimeout(()=>sfxB('win'),500);
  const bonus=500*(B.lvl+1);G.bonus+=bonus;P.water=Math.min(WATER_MAX,P.water+1);
  say(`${B.def.name.replace('THE ','')} DEFEATED!  +${bonus}`,2.8,'#9fe28a');
  ents=ents.filter(e=>!['bomb','spike','ball','wave','fire','bolt','boulder','drop','orb','devil'].includes(e.k));
  G.boss=null;if(G.arena){G.arena=null;G.camEase=1.2}setMusic(1);
  const sc=Math.floor(G.dist)+G.spice*10+G.bonus;G.nextBoss=Math.ceil((sc+500)/1000)*1000;updateTouch()}
function updateBoss(dt){const B=G.boss;B.t+=dt;B.flash=Math.max(0,B.flash-dt);B.stT+=dt;
  for(const q of B.q)q.t-=dt;while(B.q.length&&B.q[0].t<=0)B.q.shift().f();
  B.itemT-=dt;if(B.itemT<=0){B.itemT=rnd(10,14);const x=G.arena?rnd(G.arena.x0+60,G.arena.x1-60):P.x+W*0.55;
    ents.push({k:P.water<WATER_MAX&&Math.random()<0.5?'flask':'blades',x,y:baseAt(x)-55,ph:0})}
  ({gunship:updGunship,scarab:updScarab,wyrm:updWyrm,raider:updRaider,golem:updGolem,wraith:updWraith})[B.id](B,dt)}
function updGunship(B,dt){const tx=P.x+W*0.5+Math.sin(B.t*0.8)*60;B.x=lerp(B.x,tx,1-Math.exp(-dt*1.8));B.y=GY-150+Math.sin(B.t*1.5)*16;
  if(Math.random()<dt*20)parts.push({x:B.x+48,y:B.y+4,vx:G.speed*0.6+rnd(0,40),vy:rnd(-10,10),l:0,ml:.4,c:[255,150,80],s:2,g:0,glow:1});
  B.pt-=dt;if(B.pt>0)return;const f=B.fast,k=B.step++%3;
  if(k===0){const n=3+B.cyc;for(let i=0;i<n;i++)later(B,i*0.55/f,()=>{if(G.boss!==B)return;ents.push({k:'bomb',x:B.x,y:B.y+14,vx:G.speed*rnd(0.5,0.85),vy:-40,l:0});sfxB('drop')});B.pt=n*0.55/f+1.8}
  else if(k===1){const n=3+B.cyc;for(let i=0;i<n;i++)later(B,i*0.65/f,()=>{if(G.boss!==B)return;const low=Math.random()<0.5;ents.push({k:'bolt',x:B.x-40,y:baseAt(B.x)-(low?8:26),vx:-150,l:0});sfx('zap')});B.pt=n*0.65/f+1.2}
  else{for(let i=0;i<2;i++){const x=B.x+60+i*110;ents.push({k:'drone',x,y0:dune(x)-38,y:dune(x)-38,cd:rnd(.5,1),ph:Math.random()*6})}B.pt=3.2/f}}
function updScarab(B,dt){const A=G.arena,f=B.fast;B.y=baseAt(B.x);
  if(B.st==='enter'){B.x-=170*dt;B.face=-1;if(Math.random()<dt*20)dust(B.x+40,B.y,2);if(B.x<A.x1-90){B.st='idle';B.stT=0;B.pt=1}}
  else if(B.st==='idle'){B.face=P.x<B.x?-1:1;B.pt-=dt;if(B.pt<=0){const k=['charge','spikes','stomp'][B.step++%3];B.st=k==='charge'?'tele':k;B.stT=0;B.fired=false;if(k==='charge')sfxB('growl')}}
  else if(B.st==='tele'){if(B.stT>0.8/f){B.st='charge';B.stT=0;B.face=P.x<B.x?-1:1;sfxB('charge')}}
  else if(B.st==='charge'){B.x+=B.face*430*f*dt;G.shake=Math.max(G.shake,3);if(Math.random()<dt*30)dust(B.x-B.face*40,B.y,3);
    if(B.x<A.x0+70||B.x>A.x1-70){B.x=clamp(B.x,A.x0+70,A.x1-70);B.st='dizzy';B.stT=0;G.shake=10;sfxB('boom');say('IT IS DIZZY: HIT IT NOW!',1.2,'#ffcf6a')}}
  else if(B.st==='dizzy'){if(B.stT>1.8){B.st='idle';B.pt=0.6/f}}
  else if(B.st==='spikes'){B.face=P.x<B.x?-1:1;if(!B.fired&&B.stT>0.45){B.fired=true;const n=3+B.cyc;sfxB('spit');
      for(let i=0;i<n;i++){const tx=clamp(P.x+(i-(n-1)/2)*55,A.x0+10,A.x1-10);ents.push(ballistic('spike',B.x+B.face*30,B.y-50,tx,0.95,700))}}
    if(B.stT>1.3){B.st='idle';B.pt=1/f}}
  else if(B.st==='stomp'){if(B.stT<0.5)B.jy=Math.sin(B.stT/0.5*Math.PI)*70;else{B.jy=0;if(!B.fired){B.fired=true;G.shake=12;sfxB('boom');for(const d of [-1,1])ents.push({k:'wave',x:B.x+d*50,vx:d*250*f,l:0})}}
    if(B.stT>1.3){B.st='idle';B.pt=0.9/f}}
  if(G.mode==='play'){const b=pbox(),bx0=B.x-46,bx1=B.x+46,by0=B.y-B.jy-50,by1=B.y-B.jy;if(b.x0<bx1&&b.x1>bx0&&b.y0<by1&&b.y1>by0)hurt()}}
function wyrmPt(B,t){const bx=B.rx,by=GY+70,cx=B.rx,cy=Math.min(B.hy-40,GY-150);const u=1-t;return {x:u*u*B.hx+2*u*t*cx+t*t*bx,y:u*u*B.hy+2*u*t*cy+t*t*by}}
function updWyrm(B,dt){const A=G.arena,f=B.fast;
  if(B.st==='under'){const tx=clamp(P.x,A.x0+40,A.x1-40);B.rx+=clamp(tx-B.rx,-170*f*dt,170*f*dt);B.hx=B.rx;B.hy=GY+90;G.shake=Math.max(G.shake,2);
    if(Math.random()<dt*25)parts.push({x:B.rx+rnd(-30,30),y:baseAt(B.rx),vx:rnd(-50,50),vy:-rnd(40,120),l:0,ml:.6,c:PAL.near,s:2,g:400});
    if(B.stT>1.8){B.st='warn';B.stT=0;sfx('rumble')}}
  else if(B.st==='warn'){B.hy=GY+90;G.shake=Math.max(G.shake,5);if(B.stT>0.6/f){B.st='burst';B.stT=0;sfx('roar');
    for(let i=0;i<30;i++)parts.push({x:B.rx+rnd(-30,30),y:baseAt(B.rx),vx:rnd(-160,160),vy:-rnd(150,420),l:0,ml:rnd(.7,1.2),c:PAL.near,s:rnd(2,4),g:500})}}
  else if(B.st==='burst'){const k=Math.min(1,B.stT/0.35);B.hx=B.rx;B.hy=lerp(GY+90,GY-175,k);if(B.stT>0.9){B.st='rear';B.stT=0;B.fired=false;B.face=P.x<B.rx?-1:1}}
  else if(B.st==='rear'){const tx=B.rx+B.face*80,ty=GY-46;B.hx=lerp(B.hx,tx,1-Math.exp(-dt*5));B.hy=lerp(B.hy,ty,1-Math.exp(-dt*5));
    if(!B.fired&&B.stT>1.3){B.fired=true;const n=4+B.cyc;sfxB('spit');for(let i=0;i<n;i++){const tx2=clamp(P.x+(i-(n-1)/2)*48,A.x0+10,A.x1-10);ents.push(ballistic('ball',B.hx,B.hy,tx2,0.85,520))}}
    if(B.stT>2.6/f+0.4){B.st='dive';B.stT=0}}
  else if(B.st==='dive'){B.hy+=520*dt;B.hx+=B.face*60*dt;if(B.hy>GY+90){B.st='under';B.stT=0;B.rx=clamp(B.hx,A.x0+40,A.x1-40)}}
  if(G.mode==='play'&&(B.st==='burst'||B.st==='rear'||B.st==='dive')){const b=pbox(),cy=(b.y0+b.y1)/2;let hit=Math.hypot(B.hx-P.x,B.hy-cy)<28;
    for(let t=0.1;t<=1&&!hit;t+=0.1){const q=wyrmPt(B,t);if(q.y<GY&&Math.abs(q.x-P.x)<20&&q.y>b.y0-12&&q.y<b.y1+12)hit=true}
    if(hit)hurt()}}
let lastTouch='';
function updateTouch(){const bt=G.mode==='play'&&!G.paused&&G.gm==='battle';
  const k=[bt&&P.state==='run',bt&&!!G.arena,bt&&G.bombCharge>=1].join();if(k===lastTouch)return;lastTouch=k;
  $('tKnife').classList.toggle('show',bt&&P.state==='run');$('tLeft').classList.toggle('show',bt&&!!G.arena);$('tRight').classList.toggle('show',bt&&!!G.arena);
  $('tBomb').classList.toggle('show',bt&&G.bombCharge>=1)}
function sfxB(k){if(!AC)return;const t=AC.currentTime,o=sfxBus;
  if(k==='knife'){nz(t,0.12,0.07,o,'bandpass',3000,6000,2);osc('triangle',1400,t,0.06,0.02,o,{to:2200})}
  else if(k==='clink'){osc('square',2200,t,0.08,0.025,o,{lp:5000});osc('sine',3300,t,0.15,0.03,o)}
  else if(k==='hit'){osc('sawtooth',220,t,0.15,0.07,o,{to:90,lp:1500});nz(t,0.12,0.1,o,'bandpass',900,300,1.5)}
  else if(k==='drop')osc('sine',1400,t,0.7,0.04,o,{to:300});
  else if(k==='boom'){nz(t,0.7,0.4,o,'lowpass',1400,90);osc('sine',80,t,0.6,0.4,o,{to:30})}
  else if(k==='mega'){nz(t,2.6,0.7,o,'lowpass',2400,60,1,0.01);osc('sine',60,t,2.4,0.7,o,{to:22});nz(t,3,0.4,revIn,'lowpass',900,100);if(musicOn)braam(t+0.05,0,0.3,4)}
  else if(k==='launch'){nz(t,0.9,0.25,o,'bandpass',600,3000,1.2,0.05);osc('sawtooth',200,t,0.8,0.05,o,{to:900,lp:2000})}
  else if(k==='ready')[69,74,81].forEach((m,i)=>osc('square',mf(m),t+i*0.08,0.25,0.04,o,{lp:2500}));
  else if(k==='growl'){nz(t,0.8,0.25,o,'lowpass',300,600,3);osc('sawtooth',70,t,0.8,0.1,o,{to:50,lp:500})}
  else if(k==='charge')nz(t,0.6,0.2,o,'bandpass',400,1200,1);
  else if(k==='spit')nz(t,0.4,0.2,o,'bandpass',800,300,2);
  else if(k==='win'){[62,66,69,74,78,81].forEach((m,i)=>osc('triangle',mf(m),t+i*0.1,0.9,0.06,o));osc('sine',mf(86),t+0.6,2,0.04,revIn)}}

// ---- bosses 4 to 6 ----
function updRaider(B,dt){const f=B.fast,home=P.x-W*0.17;B.y=baseAt(B.x);
  if(B.st==='ram'){B.x+=(B.stT<0.55?520:-300)*dt+G.speed*dt;if(B.stT>1.3){B.st='idle';B.pt=1.2/f}}
  else{B.x+=(G.speed+P.boost)*dt;B.x=lerp(B.x,home+Math.sin(B.t*0.9)*24,1-Math.exp(-dt*2.2))}
  if(Math.random()<dt*14)parts.push({x:B.x-50,y:B.y-40,vx:-40,vy:-rnd(30,70),l:0,ml:.9,c:[60,55,55],s:3,g:-20});
  if(Math.random()<dt*20)dust(B.x+rnd(-40,40),B.y,1);
  if(B.st==='tele'){if(B.stT>0.8/f){B.st='ram';B.stT=0;sfxB('charge')}}
  else if(B.st!=='ram'){B.pt-=dt;if(B.pt<=0){const k=B.step++%3;
    if(k===0){const n=2+B.cyc;for(let i=0;i<n;i++)later(B,i*0.7/f,()=>{if(G.boss!==B)return;const tt=1.1,tx=P.x+G.speed*tt+rnd(130,230);ents.push(ballistic('bomb',B.x+30,B.y-46,tx,tt,600));sfxB('boom')});B.pt=n*0.7/f+1.4}
    else if(k===1){const n=2+B.cyc;for(let i=0;i<n;i++)later(B,i*0.9/f,()=>{if(G.boss!==B)return;ents.push({k:'bolt',x:B.x+50,y:baseAt(B.x)-8,vx:G.speed+250,l:0,harpoon:true});sfx('zap')});B.pt=n*0.9/f+1}
    else{B.st='tele';B.stT=0;sfxB('growl');B.pt=9}}}
  if(G.mode==='play'){const b=pbox();if(b.x0<B.x+58&&b.x1>B.x-58&&b.y1>B.y-48&&b.y0<B.y)hurt()}}
function updGolem(B,dt){const A=G.arena,f=B.fast;
  if(B.st==='enter'){B.x-=120*dt;B.y=baseAt(B.x);if(B.x<A.x1-90){B.st='idle';B.pt=1}}
  else if(B.st==='idle'){B.y=baseAt(B.x);B.face=P.x<B.x?-1:1;B.pt-=dt;if(B.pt<=0){B.st=['boulder','rocks','leap'][B.step++%3];B.stT=0;B.fired=false;if(B.st==='leap'){B.lx0=B.x;B.lx1=B.x<(A.x0+A.x1)/2?A.x1-80:A.x0+80;sfxB('growl')}}}
  else if(B.st==='boulder'){if(!B.fired&&B.stT>0.5){B.fired=true;const n=1+Math.min(2,B.cyc);for(let i=0;i<n;i++)ents.push({k:'boulder',x:B.x+B.face*40+(-B.face)*i*0,vx:B.face*(240+i*70)*f,r:13,l:0,rot:0});sfxB('boom')}if(B.stT>1.4){B.st='idle';B.pt=0.8/f}}
  else if(B.st==='rocks'){if(!B.fired&&B.stT>0.4){B.fired=true;G.shake=8;sfxB('boom');const n=4+B.cyc;for(let i=0;i<n;i++){const x=clamp(P.x+(i-(n-1)/2)*60+rnd(-15,15),A.x0+15,A.x1-15);ents.push({k:'drop',x,y:-60,vy:0,l:0,warn:0.9/f+i*0.12})}}if(B.stT>2){B.st='idle';B.pt=0.7/f}}
  else if(B.st==='leap'){const k=Math.min(1,B.stT/0.9);B.x=lerp(B.lx0,B.lx1,k);B.y=baseAt(B.x)-Math.sin(k*Math.PI)*120;
    if(k>=1){B.st='tired';B.stT=0;G.shake=14;sfxB('boom');for(const d of [-1,1])ents.push({k:'wave',x:B.x+d*40,vx:d*260*f,l:0});say('ITS CRYSTAL GLOWS: HIT IT NOW!',1.2,'#ffcf6a')}}
  else if(B.st==='tired'){B.y=baseAt(B.x);if(B.stT>1.8){B.st='idle';B.pt=0.6/f}}
  if(G.mode==='play'){const b=pbox();if(b.x0<B.x+28&&b.x1>B.x-28&&b.y1>B.y-100&&b.y0<B.y)hurt()}}
function updWraith(B,dt){const A=G.arena,f=B.fast;B.bob=Math.sin(B.t*2)*8;
  if(B.st==='enter'){B.alpha=Math.min(1,B.stT);if(B.stT>1){B.st='idle';B.pt=0.8}}
  else if(B.st==='idle'){B.pt-=dt;if(B.pt<=0){B.st=['orbs','vanish','devils','orbs','vanish'][B.step++%5];B.stT=0;B.fired=false}}
  else if(B.st==='orbs'){if(!B.fired&&B.stT>0.4){B.fired=true;const n=3+B.cyc;sfxB('spit');for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*0.6;ents.push({k:'orb',x:B.x,y:B.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,l:0,sp:110*f})}}if(B.stT>1.2){B.st='idle';B.pt=1/f}}
  else if(B.st==='vanish'){B.alpha=Math.max(0,1-B.stT*3);if(B.stT>0.6&&!B.fired){B.fired=true;let nx;do{nx=rnd(A.x0+60,A.x1-60)}while(Math.abs(nx-P.x)<120);B.x=nx;B.y=GY-rnd(70,125);sfxB('charge')}
    if(B.stT>0.6)B.alpha=Math.min(1,(B.stT-0.6)*3);if(B.stT>1.1){B.st='idle';B.pt=0.4/f}}
  else if(B.st==='devils'){if(!B.fired&&B.stT>0.3){B.fired=true;G.stormOn=Math.max(G.stormOn,4);sfx('rumble');for(const d of [-1,1])ents.push({k:'devil',x:d<0?A.x1+10:A.x0-10,vx:-d*(150+B.cyc*30)*f,l:0})}if(B.stT>2.6){B.st='idle';B.pt=0.6/f}}
  if(G.mode==='play'&&B.alpha>0.5){const b=pbox();if(Math.hypot(B.x-P.x,B.y+B.bob-(b.y0+b.y1)/2)<26)hurt()}}
function updShot2(e,dt){
  if(e.k==='boulder'){e.x+=e.vx*dt;e.rot+=e.vx*dt/e.r;const gy=baseAt(e.x);e.y=gy;if(e.l>5||(G.arena&&(e.x<G.arena.x0-40||e.x>G.arena.x1+40)))e.dead=true;
    if(Math.abs(e.x-P.x)<e.r+5&&P.y>gy-e.r*2+2)hurt();if(Math.random()<0.4)dust(e.x,gy,1);return}
  if(e.k==='drop'){if(e.l<e.warn)return;e.vy+=1100*dt;e.y+=e.vy*dt;const gy=baseAt(e.x);if(Math.abs(e.x-P.x)<12&&e.y>P.y-34&&e.y-14<P.y)hurt();
    if(e.y>=gy){e.dead=true;dust(e.x,gy,8);G.shake=Math.max(G.shake,3)}return}
  if(e.k==='orb'){if(e.l<2.6){const dx=P.x-e.x,dy=P.y-18-e.y,d=Math.hypot(dx,dy)||1;e.vx=lerp(e.vx,dx/d*e.sp,1-Math.exp(-dt*2));e.vy=lerp(e.vy,dy/d*e.sp,1-Math.exp(-dt*2))}
    e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.l>4.5)e.dead=true;const b=pbox();if(Math.hypot(e.x-P.x,e.y-(b.y0+b.y1)/2)<14){e.dead=true;hurt()}return}
  if(e.k==='devil'){e.x+=e.vx*dt;if(e.l>6||(G.arena&&(e.x<G.arena.x0-30||e.x>G.arena.x1+30)))e.dead=true;
    if(Math.abs(e.x-P.x)<12&&P.y>baseAt(e.x)-38)hurt();return}}
// ---------- particles ----------
function burst(x,y,n,c,v){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=rnd(.3,1)*v;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,l:0,ml:rnd(.4,.9),c,s:rnd(1.5,3),g:300})}}
function dust(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+rnd(-6,6),y,vx:rnd(-70,40),vy:-rnd(10,60),l:0,ml:.45,c:PAL?PAL.near:[230,180,110],s:rnd(1.5,2.5),g:200})}

// ---------- main update ----------
function update(dt){G.t+=dt;PAL=palette();
  if(G.mode==='title'){G.camX+=70*dt;G.dist=0;updateFar(dt);return}
  if(G.paused)return;
  if(G.mode==='play'){G.elapsed+=dt;G.speed=235+Math.min(235,G.dist*0.065);
    if(!G.ride&&!G.ws&&!G.drum&&!G.boss&&!G.bossPending){G.nextWS-=dt;if(G.nextWS<=0&&!G.wsPending){G.wsPending=true;G.nextWS=rnd(42,65)}}
    G.nextStorm-=dt;if(G.nextStorm<=0&&!G.ride&&!G.ws&&!G.boss&&(PAL.idx===0||PAL.idx===3)){G.stormOn=rnd(9,13);G.nextStorm=rnd(60,90);say('SANDSTORM!',1.8,'#e8c890')}
    G.comboT-=dt;if(G.comboT<=0)G.combo=0;if(G.meter<METER_MAX)G.meterFull=false;
    if(G.gm==='battle')battleTick(dt)}
  G.stormOn-=dt;G.storm=clamp(G.storm+(G.stormOn>0?0.5:-0.5)*dt,0,1);
  const x0=P.x;
  updatePlayer(dt);
  if(G.ride&&G.ride.free)updateFreeWorm(dt);
  if(G.drum)updateDrum(dt);
  if(G.ws)updateWS(dt);
  if(G.mode==='dying')updateDying(dt);
  if((G.mode==='play'||G.mode==='dying')&&!G.arena){const dx=Math.max(0,P.x-x0);G.dist+=dx/M2PX}
  if(I.fire)throwKnife();
  const bi=Math.floor(G.dist/BIOME_M)%4;if(bi!==G.biomeIdx&&G.mode==='play'){G.biomeIdx=bi;say(BIOMES[bi].name.toUpperCase(),2.4)}
  updateEnts(dt);
  for(const f of G.fx){f.u+=dt/f.dur*1.7;if(f.swallow&&!P.gone&&f.u>0.05){P.gone=true;burst(P.x,P.y-20,30,PAL.near,260)}
    const hx=f.x0+f.u*f.span;if(f.u>-0.05&&f.u<1.05&&Math.random()<dt*30){for(const ux of [0,1]){const sx=f.x0+ux*f.span;if(Math.abs(hx-sx)<60)parts.push({x:sx+rnd(-20,20),y:GY,vx:rnd(-100,100),vy:-rnd(100,320),l:0,ml:.9,c:PAL.near,s:rnd(2,4),g:500})}}}
  G.fx=G.fx.filter(f=>f.u<1.4);
  for(const p of parts){p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  parts=parts.filter(p=>p.l<p.ml);if(parts.length>500)parts.splice(0,parts.length-500);
  {const tx=G.arena?G.arena.x0:P.x-W*0.28;if(G.camEase>0){G.camEase-=dt;G.camX=lerp(G.camX,tx,1-Math.exp(-dt*6))}else G.camX=tx}
  for(const b of G.blasts)b.t+=dt;G.blasts=G.blasts.filter(b=>b.t<b.dur);G.flash=Math.max(0,G.flash-dt*1.6);
  const ty=P.state==='ride'||P.y<120?Math.min(0,(P.y-120)*0.7):0;G.camY=lerp(G.camY,ty,1-Math.exp(-dt*4));
  G.shake=Math.max(0,G.shake-dt*14);G.hitFlash=Math.max(0,G.hitFlash-dt);
  segs=segs.filter(s=>s.x1>G.camX-200);ledges=ledges.filter(l=>l.x1>G.camX-200);
  gen();updateFar(dt);
  if(G.msg){G.msg.t+=dt;if(G.msg.t>G.msg.dur)G.msg=null}
  G.score=Math.floor(G.dist)+G.spice*10+G.bonus;
  updateDrumBtn();updateTouch();updateMusicMood()}
function updateFar(dt){G.farWormT-=dt;if(!G.farWorm&&G.farWormT<=0){G.farWorm={sx:rnd(W*0.3,W*0.9),u:-0.3,span:rnd(200,300),dur:rnd(6,9)};G.farWormT=rnd(14,26)}
  if(G.farWorm){G.farWorm.u+=dt/G.farWorm.dur*1.6;if(G.farWorm.u>1.5)G.farWorm=null}}

// ===================== SOUND =====================
// Everything is synthesised: deep drones, brass "braams", slow war drums, a ticking string ostinato, a choir and a lone wailing voice.
let AC=null,master,musicBus,sfxBus,revIn,musicOn=true,soundOn=true,NOISE=null,windG=null,windF=null,droneG=null,mood=0,schedTimer=null,step=0,nextT=0;
try{musicOn=localStorage.getItem('sandMusic')!=='off';soundOn=localStorage.getItem('sandSound')!=='off'}catch(e){}
const mf=m=>440*Math.pow(2,(m-69)/12);
function impulse(sec){const n=AC.sampleRate*sec|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}return b}
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null;return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=0.01;comp.release.value=0.3;comp.connect(AC.destination);
  master=AC.createGain();master.gain.value=0.85;master.connect(comp);
  const rev=AC.createConvolver();rev.buffer=impulse(4);const rg=AC.createGain();rg.gain.value=0.5;rev.connect(rg);rg.connect(master);revIn=rev;
  musicBus=AC.createGain();musicBus.gain.value=musicOn?0.9:0;musicBus.connect(master);musicBus.connect(rev);
  sfxBus=AC.createGain();sfxBus.gain.value=soundOn?1:0;sfxBus.connect(master);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const z=NOISE.getChannelData(0);for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1;
  // drone: two low saws a hair apart on D, a fifth on A, through a slowly breathing low-pass
  droneG=AC.createGain();droneG.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=150;lp.Q.value=3;lp.connect(droneG);droneG.connect(musicBus);
  [[36.71,'sawtooth',.3],[36.95,'sawtooth',.3],[73.42,'sawtooth',.14],[55,'triangle',.25]].forEach(([f,t,v])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(lp);o.start()});
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=0.06;lg.gain.value=80;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  droneG.gain.setTargetAtTime(0.5,AC.currentTime,3);
  // desert wind
  const ws=AC.createBufferSource();ws.buffer=NOISE;ws.loop=true;windF=AC.createBiquadFilter();windF.type='bandpass';windF.frequency.value=450;windF.Q.value=0.8;
  windG=AC.createGain();windG.gain.value=0.05;ws.connect(windF);windF.connect(windG);windG.connect(sfxBus);ws.start();
  const wl=AC.createOscillator(),wlg=AC.createGain();wl.frequency.value=0.11;wlg.gain.value=260;wl.connect(wlg);wlg.connect(windF.frequency);wl.start();
  nextT=AC.currentTime+0.1;step=0;schedTimer=setInterval(schedule,40)}
function setMusic(m){mood=m;if(!AC)return;if(m===-1){droneG.gain.setTargetAtTime(0.7,AC.currentTime,0.5)}else droneG.gain.setTargetAtTime(m===2?0.65:0.5,AC.currentTime,1)}
function updateMusicMood(){if(!AC)return;windG.gain.setTargetAtTime(0.05+G.storm*0.35,AC.currentTime,0.3)}
function toggleMusic(){musicOn=!musicOn;try{localStorage.setItem('sandMusic',musicOn?'on':'off')}catch(e){}if(musicBus)musicBus.gain.setTargetAtTime(musicOn?0.9:0,AC.currentTime,0.05);updateSoundBtn()}
function toggleSound(){soundOn=!soundOn;try{localStorage.setItem('sandSound',soundOn?'on':'off')}catch(e){}if(sfxBus)sfxBus.gain.setTargetAtTime(soundOn?1:0,AC.currentTime,0.05);updateSoundBtn()}
function updateSoundBtn(){const m=document.getElementById('btnMusic'),s=document.getElementById('btnSound');m.classList.toggle('off',!musicOn);s.classList.toggle('off',!soundOn)}
function osc(type,f,t,dur,vol,dest,opt={}){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(opt.to)o.frequency.exponentialRampToValueAtTime(opt.to,t+(opt.slide||dur));
  if(opt.det)o.detune.value=opt.det;const at=opt.att||0.005;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  let n=o;if(opt.lp){const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.setValueAtTime(opt.lp,t);if(opt.lpTo)f2.frequency.exponentialRampToValueAtTime(opt.lpTo,t+dur);o.connect(f2);n=f2}
  n.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+0.05);return o}
function nz(t,dur,vol,dest,type='lowpass',f=800,fTo=null,q=1,att=0.005){const s=AC.createBufferSource();s.buffer=NOISE;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(fTo)fl.frequency.exponentialRampToValueAtTime(fTo,t+dur);fl.Q.value=q;
  const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+dur+0.05)}
// ---- music ----
const BPM=68,STEP=60/BPM/4;
const CHORDS=[[0,[0,3,7]],[-4,[0,4,7]],[-2,[0,4,7]],[0,[0,1,7]]]; // Dm, Bb, C, D phrygian
const OST=[0,0,7,0,0,7,0,12,0,0,7,0,0,7,12,7];
const TAIKO1={0:1,8:.8},TAIKO2={0:1,3:.45,6:.7,8:1,10:.4,11:.6,14:.8};
const PHRASE=[[0,8],[1,4],[0,4],[-2,8],[-5,6],[-4,2],[-5,16]]; // a lone voice, in sixteenth-note steps
let shaper=null;
function getShaper(){if(shaper)return shaper;shaper=AC.createWaveShaper();const c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/511*2-1;c[i]=Math.tanh(x*2.5)}shaper.curve=c;const g=AC.createGain();g.gain.value=0.5;shaper.connect(g);g.connect(musicBus);return shaper}
function braam(t,root,vol=0.22,len=3.4){const out=AC.createGain();out.gain.setValueAtTime(0.0001,t);out.gain.exponentialRampToValueAtTime(vol,t+0.07);out.gain.setValueAtTime(vol,t+0.5);out.gain.exponentialRampToValueAtTime(0.0001,t+len);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.Q.value=4;lp.frequency.setValueAtTime(120,t);lp.frequency.exponentialRampToValueAtTime(1500,t+0.22);lp.frequency.exponentialRampToValueAtTime(260,t+len);
  lp.connect(out);out.connect(getShaper());
  for(const m of [12,19,24,27])for(const d of [-9,9]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=mf(26+root+m);o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+len+0.1)}
  osc('sine',mf(26+root),t,len,vol*1.4,musicBus,{att:0.05})}
function taiko(t,v){osc('sine',95,t,0.6,0.55*v,musicBus,{to:38,slide:0.35});nz(t,0.12,0.25*v,musicBus,'lowpass',500,120)}
function pluck(t,m,v){osc('sawtooth',mf(m),t,0.2,v,musicBus,{lp:2200,lpTo:250})}
function choir(t,root,tones,dur,vol){for(const tn of tones){const m=62+root+tn;for(const d of [-7,7]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=d;
    const v=AC.createOscillator(),vg=AC.createGain();v.frequency.value=4.8+Math.random();vg.gain.value=mf(m)*0.006;v.connect(vg);vg.connect(o.frequency);
    const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+1.4);g.gain.setValueAtTime(vol,t+dur-1.2);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    for(const [ff,q] of [[750,7],[1150,8]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff;bp.Q.value=q;o.connect(bp);bp.connect(g)}
    g.connect(musicBus);o.start(t);o.stop(t+dur+0.1);v.start(t);v.stop(t+dur+0.1)}}}
function wail(t,base){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),bp=AC.createBiquadFilter(),v=AC.createOscillator(),vg=AC.createGain();
  o.type='triangle';o2.type='sine';bp.type='bandpass';bp.frequency.value=1000;bp.Q.value=1.2;v.frequency.value=5.6;vg.gain.value=0;v.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
  let tt=t;g.gain.setValueAtTime(0.0001,t);
  for(const [n,len] of PHRASE){const f=mf(base+n),d=len*STEP;o.frequency.setTargetAtTime(f,tt,0.06);o2.frequency.setTargetAtTime(f,tt,0.06);
    g.gain.setTargetAtTime(0.09,tt,0.12);vg.gain.setValueAtTime(0,tt);vg.gain.linearRampToValueAtTime(f*0.018,tt+Math.min(d,0.9));tt+=d}
  g.gain.setTargetAtTime(0.0001,tt-0.6,0.4);o.connect(bp);o2.connect(bp);bp.connect(g);g.connect(musicBus);[o,o2,v].forEach(x=>{x.start(t);x.stop(tt+1.5)})}
function schedule(){if(!AC)return;while(nextT<AC.currentTime+0.25){const s=step,i=s%16,bar=Math.floor(s/16),[root,tones]=CHORDS[Math.floor(bar/2)%4],t=nextT;
  const m=G.paused?0:mood;
  if(m>=1&&musicOn){pluck(t,50+root+OST[i],i%4===0?0.07:0.04);if(m===2&&i%2===1)pluck(t,62+root+OST[(i+5)%16],0.025)}
  if(m>=1){const pat=m===2?TAIKO2:TAIKO1;if(pat[i])taiko(t,pat[i]);if(m===2&&i===4&&bar%2===0)taiko(t,0.5)}
  if(i===0){
    if((m===2&&bar%2===0)||(m===1&&bar%4===0)||(m===0&&bar%8===0))braam(t,root,m===2?0.24:0.18);
    if(bar%2===0&&(m===2||m===0))choir(t,root,tones,STEP*32+1,m===2?0.035:0.022);
    if((m===2&&bar%4===0)||(m===1&&bar%16===8)||(m===0&&bar%16===4))wail(t,74+(root===0?0:root))}
  nextT+=STEP;step++}}
// ---- music for the opening film (8 s): the ground trembles, the worm breaks out at 2.2 s, its mouth opens from 5.2 s. Returns a function that fades it out.
function introMusic(){if(!AC)return()=>{};const M0=musicBus,S0=sfxBus,H0=shaper,mg=AC.createGain(),sg=AC.createGain();mg.connect(M0);sg.connect(S0);musicBus=mg;sfxBus=sg;shaper=null;const t=AC.currentTime+.03;let left=[];
  nz(t,3.4,.40,sg,'lowpass',70,300,2,2.0);osc('sawtooth',29,t,3.2,.12,sg,{lp:130,att:1.8});for(let i=0;i<8;i++)taiko(t+i*.27,.18+i*.055);for(let i=0;i<9;i++)pluck(t+i*.24,50+OST[i],.03+i*.004);
  braam(t+2.25,0,.30,3.4);taiko(t+2.25,1);nz(t+2.2,2.6,.34,sg,'lowpass',1500,120,1,.10);choir(t+2.2,0,[0,3,7],4.2,.034);for(let i=0;i<7;i++)taiko(t+2.7+i*.353,i%2?.4:.65);
  left.push(setTimeout(()=>sfx('roar'),5150));braam(t+5.2,-4,.30,2.6);taiko(t+5.2,1);braam(t+7.0,0,.26,3.4);taiko(t+7.0,1);choir(t+5.4,-4,[0,4,7],3.4,.03);
  musicBus=M0;sfxBus=S0;shaper=H0;return()=>{left.forEach(clearTimeout);for(const g of[mg,sg])g.gain.setTargetAtTime(0,AC.currentTime+.2,.5);setTimeout(()=>{mg.disconnect();sg.disconnect()},4000)}}
// ---- sound effects ----
function sfx(k){if(!AC)return;const t=AC.currentTime,o=sfxBus;
  if(k==='jump'){nz(t,0.2,0.09,o,'bandpass',700,2200,1.5);osc('triangle',200,t,0.12,0.04,o,{to:320})}
  else if(k==='land')nz(t,0.12,0.08,o,'lowpass',500,150);
  else if(k==='slide')nz(t,0.3,0.06,o,'highpass',1800,600);
  else if(k==='spice'){const sc=[0,3,5,7,10,12,15,17,19,22],n=sc[Math.min(G.combo,sc.length-1)];osc('sine',mf(86+n),t,0.3,0.06,o);osc('sine',mf(98+n),t,0.18,0.025,o);osc('triangle',mf(74+n),t+0.02,0.25,0.02,revIn)}
  else if(k==='ready'){[74,77,81,86].forEach((m,i)=>osc('sine',mf(m),t+i*0.09,0.6,0.05,o));osc('sine',mf(86),t+0.4,1.5,0.03,revIn)}
  else if(k==='hit'){osc('square',130,t,0.3,0.1,o,{to:45,lp:900});nz(t,0.3,0.18,o,'lowpass',1200,200)}
  else if(k==='water'){[0,0.07,0.14].forEach((d,i)=>osc('sine',500+i*180,t+d,0.12,0.06,o,{to:900+i*200}))}
  else if(k==='shield'){osc('triangle',300,t,0.4,0.06,o,{to:1100});osc('sine',1500,t+0.1,0.5,0.02,revIn)}
  else if(k==='shieldPop'){nz(t,0.4,0.15,o,'bandpass',2500,400,2);osc('triangle',900,t,0.3,0.05,o,{to:200})}
  else if(k==='thump'){osc('sine',62,t,0.7,0.7,o,{to:34,slide:0.4});nz(t,0.1,0.2,o,'lowpass',260,80);osc('sine',62,t,0.5,0.2,revIn,{to:34})}
  else if(k==='rumble'){nz(t,3.5,0.35,o,'lowpass',90,260,2,1.5);osc('sawtooth',30,t,3.5,0.12,o,{lp:120,att:1.2})}
  else if(k==='roar'){nz(t,2.4,0.5,o,'lowpass',180,900,3,0.3);nz(t+0.3,2,0.25,revIn,'bandpass',400,160,2,0.2);osc('sawtooth',44,t,2.4,0.18,o,{to:30,lp:300,att:0.3});osc('sawtooth',58,t,2,0.08,o,{to:40,lp:400,att:0.3})}
  else if(k==='smash'){nz(t,0.4,0.3,o,'lowpass',1600,150);osc('sine',90,t,0.3,0.25,o,{to:40})}
  else if(k==='whoosh')nz(t,0.9,0.2,o,'bandpass',300,2500,1.2,0.2);
  else if(k==='zap')osc('square',900,t,0.14,0.025,o,{to:260,lp:3000});
  else if(k==='eel'){nz(t,0.4,0.12,o,'bandpass',600,1500,2);osc('sawtooth',180,t,0.3,0.03,o,{to:90,lp:800})}
  else if(k==='safe'){[62,69,74].forEach((m,i)=>osc('sine',mf(m),t+i*0.08,1.2,0.05,o))}
  else if(k==='braam'&&musicOn){braam(t,0,0.26,4)}}

// ===================== TOP 10 =====================
let GAME_ID='sandrider';
const SC={list:[],cfg:null,mode:'loading',local:false,lastId:null,note:''};
let LOCAL_KEY='sandTop10';const NAME_KEY='puppetLastName';
SC.bm='race';
function boardMode(m){SC.bm=m;GAME_ID=m==='battle'?'sandrider-battle':'sandrider';LOCAL_KEY=m==='battle'?'sandTop10Battle':'sandTop10';SC.mode='loading';SC.lastId=null;SC.note='';
  document.querySelectorAll('#boardModes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));setTop(localLoad())}
function cleanEntry(id,d){if(!d)return null;const score=Number(d.score);if(!Number.isFinite(score)||score<=0)return null;
  return {id:String(id),name:String(d.name||'?').slice(0,14),score:Math.floor(score),date:typeof d.date==='string'?d.date.slice(0,10):''}}
function sortTop(a){return a.filter(Boolean).sort((x,y)=>y.score-x.score).slice(0,10)}
function localLoad(){try{return sortTop((JSON.parse(localStorage.getItem(LOCAL_KEY)||'[]')||[]).map((d,i)=>cleanEntry(d.id||('l'+i),d)))}catch(e){return []}}
function localSave(list){try{localStorage.setItem(LOCAL_KEY,JSON.stringify(list))}catch(e){}}
function dateStr(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function setTop(list){SC.list=list;renderBoard()}
function qualifies(score){return score>0&&(SC.list.length<10||score>SC.list[SC.list.length-1].score)}
function rankOf(score){return SC.list.filter(e=>e.score>=score).length+1}
function sbConfig(){const c=window.ARCADE_CONFIG||{};const url=String(c.supabaseUrl||'').replace(/\/+$/,''),key=String(c.supabaseKey||'');return url&&key?{url,key}:null}
async function sbFetch(path,opt={}){const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),10000);
  try{const r=await fetch(SC.cfg.url+'/rest/v1/'+path,{...opt,signal:ctl.signal,headers:{apikey:SC.cfg.key,'Content-Type':'application/json',...(opt.headers||{})}});
    if(!r.ok)throw new Error('HTTP '+r.status);return r.status===204?null:await r.json()}finally{clearTimeout(t)}}
const sbRow=r=>cleanEntry(r.id,{name:r.name,score:r.score,date:r.created_at?dateStr(new Date(r.created_at)):''});
async function scoresRefresh(){if(!SC.cfg)return;
  try{const rows=await sbFetch(`scores?select=id,name,score,created_at&game_id=eq.${GAME_ID}&order=score.desc,created_at.asc&limit=10`);
    SC.mode='db';SC.local=false;SC.note='';setTop(sortTop(rows.map(sbRow)))}
  catch(e){if(SC.mode!=='db'){SC.mode='local';SC.local=true;SC.note='Shared scores can’t be reached right now.';setTop(localLoad())}}}
async function scoresInit(){setTop(localLoad());SC.cfg=sbConfig();
  if(!SC.cfg){SC.mode='local';SC.local=true;renderBoard();return}
  SC.mode='loading';renderBoard();await scoresRefresh();
  setInterval(()=>{if(G.mode!=='play'&&!document.hidden)scoresRefresh()},60000)}
async function saveScore(name,score){const entry={name:name.slice(0,14),score:Math.floor(score),date:dateStr(new Date())};
  if(SC.cfg){try{const rows=await sbFetch('scores',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({game_id:GAME_ID,name:entry.name,score:entry.score})});
      SC.lastId=rows&&rows[0]?String(rows[0].id):null;await scoresRefresh();return true}catch(e){}}
  const id='l'+Date.now();SC.lastId=id;const list=sortTop([...localLoad(),cleanEntry(id,entry)]);localSave(list);
  if(SC.cfg){SC.note='Couldn’t reach the shared scores: saved in this browser only.';SC.local=true;SC.mode='local'}
  setTop(list);return true}
function renderBoard(){const body=document.getElementById('boardRows');body.textContent='';const fmt=d=>d?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(2,4):'';
  for(let i=0;i<10;i++){const e=SC.list[i];const tr=document.createElement('tr');if(e&&e.id===SC.lastId)tr.className='me';
    [String(i+1),e?e.name:'—',e?String(e.score):'',e?fmt(e.date):''].forEach((t,j)=>{const td=document.createElement('td');td.textContent=t;if(j===3)td.className='dt';tr.appendChild(td)});body.appendChild(tr)}
  document.getElementById('boardNote').textContent=SC.note||(SC.mode==='loading'?'Loading scores…':(SC.local?'Saved in this browser only.':''))}
function openBoard(){if(G.mode!=='over'&&SC.bm!==G.gm)boardMode(G.gm);renderBoard();document.getElementById('board').classList.add('open');scoresRefresh()}
function askName(score,done){const box=document.getElementById('nameEntry'),inp=document.getElementById('nameInput');
  document.getElementById('nameScore').textContent=score;document.getElementById('nameRank').textContent=`#${rankOf(score)} of the Top 10`;
  try{inp.value=localStorage.getItem(NAME_KEY)||''}catch(e){inp.value=''}
  box.classList.add('open');setTimeout(()=>{inp.focus();inp.select()},50);
  const finish=async save=>{const name=inp.value.trim().replace(/\s+/g,' ');
    if(save&&!name){inp.focus();inp.classList.add('bad');return}
    cleanup();if(save){try{localStorage.setItem(NAME_KEY,name)}catch(e){};document.getElementById('nameSave').disabled=true;await saveScore(name,score);document.getElementById('nameSave').disabled=false}
    box.classList.remove('open');done(save)};
  const onKey=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();finish(true)}else if(e.key==='Escape'){e.preventDefault();finish(false)}};
  const onSave=()=>finish(true),onSkip=()=>finish(false),onInput=()=>inp.classList.remove('bad');
  inp.addEventListener('keydown',onKey);inp.addEventListener('input',onInput);
  document.getElementById('nameSave').addEventListener('click',onSave);document.getElementById('nameSkip').addEventListener('click',onSkip);
  function cleanup(){inp.removeEventListener('keydown',onKey);inp.removeEventListener('input',onInput);document.getElementById('nameSave').removeEventListener('click',onSave);document.getElementById('nameSkip').removeEventListener('click',onSkip)}}
async function gameOver(){document.getElementById('touch').hidden=true;updateTouch();const sc=G.score;
  if(SC.bm!==G.gm){boardMode(G.gm);await scoresRefresh();if(SC.mode==='loading')SC.mode=SC.cfg?'db':'local'}
  if(sc>G.best){G.best=sc;try{localStorage.setItem('sandBest',sc)}catch(e){}}
  const show=saved=>{document.getElementById('overScore').textContent=sc;
    document.getElementById('overStats').textContent=`${G.gm==='battle'?'Battle':'Race'}  ·  ${Math.floor(G.dist)} m  ·  ${G.spice} spice  ·  ${G.rides} worm ride${G.rides===1?'':'s'}`+(G.gm==='battle'?`  ·  ${G.bossKills} boss${G.bossKills===1?'':'es'}`:'');
    document.getElementById('over').classList.add('open');if(saved)openBoard()};
  if(qualifies(sc))askName(sc,show);else show(false)}

// ===================== INPUT & UI =====================
const $=id=>document.getElementById(id);
function setPause(v){if(G.mode!=='play')return;G.paused=v;$('pause').classList.toggle('open',v);if(v){I.hold=false;I.fire=false;I.left=false;I.right=false}}
function updateDrumBtn(){$('tDrum').classList.toggle('show',canDrum())}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.code;
  if(k==='Space'||k==='ArrowUp'||k==='KeyW'){e.preventDefault();if(e.repeat)return;if(G.mode==='title'&&!document.querySelector('.overlay.open'))startGame(G.gm);else jumpDown()}
  else if(k==='ArrowDown'||k==='KeyS'){e.preventDefault();I.down=true;if(!e.repeat)slideDown()}
  else if(k==='KeyE'||k==='Enter'||k==='KeyR'){if(G.mode==='play')startDrum();else if(k==='Enter'&&$('over').classList.contains('open')&&!$('nameEntry').classList.contains('open'))startGame(G.gm)}
  else if(k==='KeyF'||k==='KeyX'||k==='KeyJ'){I.fire=true;throwKnife()}
  else if(k==='KeyQ'||k==='KeyB'){megaBomb()}
  else if(k==='ArrowLeft'||k==='KeyA'){I.left=true}else if(k==='ArrowRight'||k==='KeyD'){I.right=true}
  else if(k==='KeyP'||k==='Escape'){if(G.mode==='play')setPause(!G.paused)}
  else if(k==='KeyM'){audioInit();toggleMusic()}else if(k==='KeyN'){audioInit();toggleSound()}});
addEventListener('keyup',e=>{const k=e.code;if(k==='Space'||k==='ArrowUp'||k==='KeyW')jumpUp();else if(k==='ArrowDown'||k==='KeyS')I.down=false;
  else if(k==='KeyF'||k==='KeyX'||k==='KeyJ')I.fire=false;else if(k==='ArrowLeft'||k==='KeyA')I.left=false;else if(k==='ArrowRight'||k==='KeyD')I.right=false});
const hold=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();on()});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,off)};
hold('tKnife',()=>{I.fire=true;throwKnife()},()=>{I.fire=false});hold('tLeft',()=>{I.left=true},()=>{I.left=false});hold('tRight',()=>{I.right=true},()=>{I.right=false});
$('tBomb').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();megaBomb()});
cv.addEventListener('pointerdown',e=>{e.preventDefault();I.ptrs.add(e.pointerId);jumpDown()});
const ptrUp=e=>{I.ptrs.delete(e.pointerId);if(!I.ptrs.size)jumpUp()};
addEventListener('pointerup',ptrUp);addEventListener('pointercancel',ptrUp);
$('tSlide').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();I.down=true;slideDown()});
$('tSlide').addEventListener('pointerup',()=>{I.down=false});
$('tDrum').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();startDrum()});
for(const b of document.querySelectorAll('button'))if(!['tSlide','tDrum','tKnife','tLeft','tRight','tBomb'].includes(b.id))b.addEventListener('pointerdown',e=>e.stopPropagation());
$('btnRace').onclick=()=>startGame('race');$('btnBattle').onclick=()=>startGame('battle');
for(const b of document.querySelectorAll('#boardModes button'))b.onclick=()=>{boardMode(b.dataset.m);renderBoard();scoresRefresh()};$('btnHelp').onclick=()=>{audioInit();$('help').classList.add('open')};$('helpOk').onclick=()=>$('help').classList.remove('open');
$('btnTop').onclick=()=>{audioInit();openBoard()};$('boardClose').onclick=()=>$('board').classList.remove('open');
$('btnPause').onclick=e=>{e.currentTarget.blur();if(G.mode==='play')setPause(!G.paused)};
$('btnMusic').onclick=e=>{e.currentTarget.blur();audioInit();toggleMusic()};$('btnSound').onclick=e=>{e.currentTarget.blur();audioInit();toggleSound()};
$('pauseGo').onclick=()=>setPause(false);$('pauseQuit').onclick=()=>toTitle();
$('overAgain').onclick=()=>startGame(G.gm);$('overTop').onclick=()=>openBoard();$('overMenu').onclick=()=>toTitle();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')setPause(true)});


export {audioInit,introMusic,setMusic,cv,ctx,H,GY,W,scale,dpr,M2PX,METER_MAX,RIDE_T,WATER_MAX,BIOME_M,clamp,rnd,lerp,TOUCH,fr,hsh,noise1,dune,BIOMES,rgb,mixC,PAL,palette,G,P,I,segs,ledges,ents,parts,resize,segAt,groundY,baseAt,wormR,BOSSES,bossCenter,wyrmPt,throwKnife,megaBomb,startBoss,startGame,update,jumpDown,jumpUp,slideDown,startDrum,pbox,hitBox,toTitle,boardMode,updateSoundBtn,scoresInit,setPause,hurt};
