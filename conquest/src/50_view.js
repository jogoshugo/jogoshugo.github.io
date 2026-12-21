// ---------- the map: WebGL (PixiJS) renderer, camera and drag-to-attack ----------
// Layers, bottom to top: terrain picture (relief, coasts, grid; drawn once), owner fills, inner glows,
// borders, sea routes, supply routes, highlight, armies, markers, effects, drag arrow.
const P=window.PIXI;
let app=null,world=null,cam={x:0,y:0,w:W};
const LY={};const TV={};
const hex=c=>parseInt(c.slice(1),16);
const PSTYLE={num:'erNum'};
// ---------- start-up ----------
async function initView(){
  app=new P.Application();
  await app.init({resizeTo:window,antialias:true,background:'#04080c',resolution:Math.min(2,window.devicePixelRatio||1),autoDensity:true,preference:'webgl'});
  app.canvas.id='map';document.body.prepend(app.canvas);
  try{await Promise.all([document.fonts.load('700 20px Rajdhani'),document.fonts.load('600 20px Barlow')])}catch(e){}
  P.BitmapFont.install({name:'erNum',style:{fontFamily:'Rajdhani, sans-serif',fontWeight:'700',fontSize:40,fill:'#ffffff'},chars:[['0','9'],'?','+','x','×','!',' ','.','-'],resolution:2});
  world=new P.Container();app.stage.addChild(world);
  for(const k of ['terrain','fill','glow','edge','sea','supply','hl','routes','armies','markers','fx','drag'])world.addChild(LY[k]=new P.Container());
  LY.fill.alpha=1;
  await buildTerrain();
  setupInput();
}
// ---------- the terrain picture: an SVG with relief filters, rendered once into a texture ----------
async function buildTerrain(){
  const land=Object.values(MAPDATA.paths).join('')+MAPDATA.deco;
  const S=2,grid=[];
  for(let x=0;x<=W;x+=20)grid.push(`M${x} 0V${H}`);for(let y=0;y<=H;y+=20)grid.push(`M0 ${y}H${W}`);
  const big=[];for(let x=0;x<=W;x+=100)big.push(`M${x} 0V${H}`);for(let y=0;y<=H;y+=100)big.push(`M0 ${y}H${W}`);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*S}" height="${H*S}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="sea" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#0e1f2c"/><stop offset="1" stop-color="#03070b"/></radialGradient>
  <filter id="relief" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="5" seed="4" result="n"/>
   <feDiffuseLighting in="n" surfaceScale="3.4" lighting-color="#a9bdb8" result="l"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>
   <feComposite in="l" in2="SourceGraphic" operator="in" result="lit"/><feBlend in="lit" in2="SourceGraphic" mode="multiply"/></filter>
  <filter id="cg" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#sea)"/>
  <path d="${grid.join('')}" stroke="#5fb8ff" stroke-opacity=".06" stroke-width=".4" fill="none"/>
  <path d="${big.join('')}" stroke="#5fb8ff" stroke-opacity=".13" stroke-width=".5" fill="none"/>
  <path d="${land}" fill="none" stroke="#3fa9ff" stroke-opacity=".45" stroke-width="3" filter="url(#cg)"/>
  <path d="${land}" fill="#1e2b2e" filter="url(#relief)"/>
  <path d="${MAPDATA.deco}" fill="#000" fill-opacity=".35"/>
  <path d="${land}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".45"/></svg>`;
  let tex;
  try{
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
    const cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;cv.getContext('2d').drawImage(img,0,0);
    tex=P.Texture.from(cv);
  }catch(e){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#0a1520';x.fillRect(0,0,W,H);x.fillStyle='#1e2b2e';x.fill(new Path2D(land));tex=P.Texture.from(cv)}
  const back=new P.Graphics().rect(-3000,-2000,W+6000,H+4000).fill('#03070b');
  const sp=new P.Sprite(tex);sp.width=W;sp.height=H;
  LY.terrain.addChild(back,sp);
}
// ---------- per-map layers ----------
const PATH2D={};
function bboxOf(d){const n=d.match(/-?\d+(\.\d+)?/g).map(Number);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i+1<n.length;i+=2){const x=n[i],y=n[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1}}
// a white inner glow along the inside of a country's border, tinted with the owner's colour later
function glowTexture(id){
  const b=bboxOf(TER[id].d),S=1.6,pad=2;
  const w=Math.max(4,Math.ceil((b.x1-b.x0+pad*2)*S)),h=Math.max(4,Math.ceil((b.y1-b.y0+pad*2)*S));
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
  x.setTransform(S,0,0,S,(-b.x0+pad)*S,(-b.y0+pad)*S);x.clip(PATH2D[id]);
  x.shadowColor='#fff';x.shadowBlur=9;x.strokeStyle='#fff';x.lineWidth=2.4;x.stroke(PATH2D[id]);x.shadowBlur=0;x.globalAlpha=.9;x.lineWidth=.9;x.stroke(PATH2D[id]);
  const sp=new P.Sprite(P.Texture.from(cv));sp.x=b.x0-pad;sp.y=b.y0-pad;sp.width=w/S;sp.height=h/S;return sp;
}
function clearLayer(k){for(const c of LY[k].removeChildren())c.destroy({children:true})}
function buildMap(){
  for(const k of ['fill','glow','edge','sea','supply','hl','routes','armies','markers','fx','drag'])clearLayer(k);
  for(const id in TV)delete TV[id];
  ARMY_EL.clear();
  for(const id of IDS){
    PATH2D[id]=new Path2D(TER[id].d);
    const gp=new P.GraphicsPath(TER[id].d);
    const fill=new P.Graphics().path(gp).fill({color:0xffffff});fill.alpha=0;LY.fill.addChild(fill);
    const glow=glowTexture(id);glow.alpha=0;LY.glow.addChild(glow);
    const edge=new P.Graphics();edge.gp=gp;LY.edge.addChild(edge);
    TV[id]={fill,glow,edge,last:{},flash:0};
    makeMarker(id);
  }
  LY.seaG=[];
  for(const l of LINKS){if(!l.sea)continue;const g=new P.Graphics();for(const seg of linkPath(l.a,l.b))dashed(g,seg,3,4);g.stroke({width:1,color:0xffffff,alpha:1});g.tint=0x7fc8ff;g.alpha=.45;LY.sea.addChild(g);l.g=g}
  LY.hlG=new P.Graphics();LY.hl.addChild(LY.hlG);
  LY.supG=new P.Graphics();LY.supply.addChild(LY.supG);
  restroke(true);fitCam();
}
function dashed(g,pts,on,off,phase=0){
  const per=on+off;let m=((-phase%per)+per)%per; // where we are inside the on/off pattern
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b.x-a.x,b.y-a.y);if(!L)continue;const ux=(b.x-a.x)/L,uy=(b.y-a.y)/L;
    let s=0;
    while(s<L-1e-6){const inOn=m<on;const left=inOn?on-m:per-m;const step=Math.max(1e-3,Math.min(L-s,left));
      if(inOn){g.moveTo(a.x+ux*s,a.y+uy*s);g.lineTo(a.x+ux*(s+step),a.y+uy*(s+step))}
      s+=step;m+=step;if(m>=per-1e-6)m=0}}
}
// border lines are vector: rebuilt when the zoom changes a lot so they stay thin and crisp
let strokeK=0;
function restroke(force){
  const k=Math.round(Math.log2(zoomF())*2)/2;if(!force&&k===strokeK)return;strokeK=k;
  const w=1.15/Math.pow(2,k*0.75);
  for(const id of IDS){const e=TV[id].edge;e.clear();e.path(e.gp).stroke({width:w,color:0xffffff,alignment:1})}
  for(const l of LINKS)if(l.g){l.g.clear();for(const seg of linkPath(l.a,l.b))dashed(l.g,seg,3,4);l.g.stroke({width:Math.max(.5,1.1/Math.pow(2,k*0.6)),color:0xffffff})}
  for(const id of IDS)TV[id].last.edge=null;
}
// ---------- markers: a shield with the troop count, owner colour bar, capital star, wall brackets ----------
function makeMarker(id){
  const m=new P.Container();m.x=POS[id].x;m.y=POS[id].y;
  const glow=new P.Graphics().circle(0,0,13).fill({color:0xffffff,alpha:.0});
  const body=new P.Graphics().poly([-10,-7,10,-7,10,3,0,9,-10,3]).fill({color:0x0a121b,alpha:.94}).stroke({width:1,color:0xffffff});
  const bar=new P.Graphics().rect(-10,-7,20,2.4).fill(0xffffff);
  const num=new P.BitmapText({text:'0',style:{fontFamily:'erNum',fontSize:9.5,align:'center'}});num.anchor.set(.5,.5);num.y=-.2;
  const walls=new P.Graphics();
  const star=new P.Graphics().star(0,-13.5,5,4.2,1.9).fill(0xe2b04a).stroke({width:.6,color:0x0a121b});star.visible=false;
  const rush=new P.Graphics().circle(11,-9,3).fill(0xe2b04a).stroke({width:.6,color:0x5a3a08});rush.visible=false;
  const name=new P.Text({text:tn(TNAMES[id]).toUpperCase(),style:{fontFamily:'Barlow, sans-serif',fontWeight:'600',fontSize:22,letterSpacing:3,fill:'#cfdde6',stroke:{color:'#05090d',width:5,join:'round'}},resolution:2});
  name.anchor.set(.5,0);name.scale.set(.27);name.y=10.5;
  m.addChild(glow,walls,body,bar,num,star,rush,name);
  LY.markers.addChild(m);
  Object.assign(TV[id],{m,mglow:glow,body,bar,num,walls,star,rush,name});
}
function relabel(){for(const id of IDS)if(TV[id])TV[id].name.text=tn(TNAMES[id]).toUpperCase()}
// ---------- camera ----------
const view=()=>({w:app?app.screen.width:innerWidth,h:app?app.screen.height:innerHeight});
const camH=()=>{const v=view();return cam.w*v.h/v.w};
const zoomF=()=>W/cam.w;
function clampCam(){
  const v=view();const maxW=Math.max(W,H*v.w/v.h)*1.05;cam.w=Math.min(maxW,Math.max(200,cam.w));
  const h=camH();
  const cx=Math.min(Math.max(cam.x+cam.w/2,Math.min(W/2,cam.w/2-30)),Math.max(W/2,W-cam.w/2+30));
  const cy=Math.min(Math.max(cam.y+h/2,Math.min(H/2,h/2-30)),Math.max(H/2,H-h/2+30));
  cam.x=cx-cam.w/2;cam.y=cy-h/2;
}
let camTo=null;
function fitCam(){const v=view();cam.w=Math.max(W,H*v.w/v.h)*1.02;cam.x=W/2-cam.w/2;cam.y=H/2-camH()/2;camTo=null;applyCam()}
// glide the camera to a place
function focusOn(id,w){const tw=w||700;const v=view();camTo={w:tw,cx:POS[id].x,cy:POS[id].y,t:0,from:{w:cam.w,cx:cam.x+cam.w/2,cy:cam.y+camH()/2}}}
function glide(dt){
  if(!camTo)return;camTo.t=Math.min(1,camTo.t+dt/0.9);const e=1-Math.pow(1-camTo.t,3),f=camTo.from;
  cam.w=f.w+(camTo.w-f.w)*e;const cx=f.cx+(camTo.cx-f.cx)*e,cy=f.cy+(camTo.cy-f.cy)*e;cam.x=cx-cam.w/2;cam.y=cy-camH()/2;applyCam();if(camTo.t>=1)camTo=null;
}
let markerS=1;
function applyCam(){
  if(!world)return;clampCam();const v=view(),s=v.w/cam.w;
  world.scale.set(s);world.position.set(-cam.x*s,-cam.y*s);
  // markers keep a readable size on screen: not tiny when zoomed out, not huge when zoomed in
  const ms=Math.min(1.7,Math.max(.55,cam.w/v.w*1.9));
  if(Math.abs(ms-markerS)>.02){markerS=ms;for(const id of IDS)if(TV[id])TV[id].m.scale.set(ms)}
  const showNames=cam.w/v.w<1.25;for(const id of IDS)if(TV[id])TV[id].name.visible=showNames;
  clearTimeout(applyCam.t);applyCam.t=setTimeout(()=>restroke(false),120);
}
function zoomAt(f,sx,sy){camTo=null;const p=toMap(sx,sy);const nw=cam.w*f;const k=nw/cam.w;cam.x=p.x-(p.x-cam.x)*k;cam.y=p.y-(p.y-cam.y)*k;cam.w=nw;applyCam()}
function toMap(sx,sy){const r=app.canvas.getBoundingClientRect();return{x:cam.x+(sx-r.left)/r.width*cam.w,y:cam.y+(sy-r.top)/r.height*camH()}}
window.addEventListener('resize',()=>setTimeout(applyCam,30));
// ---------- what the human players can see ----------
let VIS=null;
function computeVis(){
  if(!G.fog||G.over){VIS=null;return}
  VIS=new Set();
  const humans=G.players.filter(p=>p.human).map(p=>p.id);
  for(const id of IDS)if(humans.includes(G.terr[id].owner)){VIS.add(id);for(const l of NB[id])VIS.add(l.to)}
}
const visible=id=>!VIS||VIS.has(id);
const colorOf=pid=>pid<0?null:COLORS[G.players[pid].color];
// ---------- draw every frame ----------
let clock=0;
function render(dt){
  if(!G||!TV[IDS[0]])return;
  clock+=dt;glide(dt);
  computeVis();
  for(const id of IDS){
    const t=G.terr[id],v=TV[id],last=v.last;
    const vis=visible(id);
    const col=t.owner<0?0x8a949c:hex(colorOf(t.owner).c);
    if(last.owner!==t.owner){if(last.owner!==undefined&&t.owner>=0)v.flash=1;last.owner=t.owner;
      v.fill.tint=col;v.glow.tint=col;v.edge.tint=t.owner<0?0x2a3a42:col;v.bar.tint=col;v.body.tint=t.owner<0?0x7d8790:col}
    // capture sweep: the new colour floods in, then settles
    if(v.flash>0)v.flash=Math.max(0,v.flash-dt*1.4);
    const base=t.owner<0?0:(vis?.24:.16);
    v.fill.alpha=base+v.flash*.5;v.glow.alpha=t.owner<0?0:(vis?.62:.4)+v.flash*.4;v.edge.alpha=t.owner<0?.55:.95;
    const num=vis?String(Math.floor(t.troops)):'?';
    if(last.num!==num){v.num.text=num;last.num=num;v.num.style.fontSize=num.length>=3?8:9.5}
    if(last.vis!==vis){v.m.alpha=vis?1:.7;last.vis=vis}
    const cap=!!capitalOf(id),capOwn=isCapital(id);
    if(last.cap!==(cap?capOwn?2:1:0)){last.cap=cap?capOwn?2:1:0;v.star.visible=cap;v.star.alpha=capOwn?1:.45}
    // walls: battlements on top of the shield, one per level
    const dl=vis?t.lv.defense:0;
    if(last.dl!==dl){last.dl=dl;v.walls.clear();for(let i=0;i<dl;i++){const x0=-10+i*4.2;v.walls.rect(x0,-10.6,2.6,3.6)}if(dl)v.walls.fill({color:0xc9d6df});v.star.y=dl?-3.6:0}
    const r=t.rush>0;if(last.rush!==r){v.rush.visible=r;last.rush=r}
    if(r)v.rush.alpha=.6+.4*Math.sin(clock*6);
  }
  for(const l of LINKS){if(!l.g)continue;const s=stormed(l.a,l.b);if(l.storm!==s){l.storm=s;l.g.tint=s?0xff5a5a:0x7fc8ff;l.g.alpha=s?.95:.45}}
  drawHighlights();
  drawSupply();
  drawArmies(dt);
  tickFx(dt);
}
// selection, its neighbours, and drag targets
function drawHighlights(){
  const g=LY.hlG;g.clear();const w=1.4/Math.pow(zoomF(),.6);
  const drag=[...PTR.values()].find(p=>p.mode==='drag');
  if(UI.sel&&TV[UI.sel]){
    for(const l of NB[UI.sel])g.path(TV[l.to].edge.gp);g.stroke({width:w*.9,color:0xe8f1ff,alpha:.45});
    g.path(TV[UI.sel].edge.gp).stroke({width:w*1.6,color:0xffffff,alpha:.75+.25*Math.sin(clock*5)});
  }
  if(drag){
    const pid=drag.pid;
    for(const l of NB[drag.id])if(G.terr[l.to].owner!==pid)g.path(TV[l.to].edge.gp);g.stroke({width:w*1.3,color:0xffd27a,alpha:.8});
    for(const c of IDS)if(c!==drag.id&&G.terr[c].owner===pid)g.path(TV[c].edge.gp);g.stroke({width:w,color:0x7dffb5,alpha:.55});
    if(drag.to)g.path(TV[drag.to].edge.gp).stroke({width:w*2.2,color:G.terr[drag.to].owner===pid?0x7dffb5:0xffd27a,alpha:1});
  }
}
// supply routes of the human players: flowing dashes
function drawSupply(){
  const g=LY.supG;g.clear();if(!G.routes)return;
  for(const [f,t] of Object.entries(G.routes)){
    const pid=G.terr[f].owner;if(pid<0||!G.players[pid].human)continue;
    const p=ownPath(pid,f,t);if(!p)continue;
    for(let i=1;i<p.length;i++)for(const seg of linkPath(p[i-1],p[i]))dashed(g,seg,2,5,-clock*14);
    g.stroke({width:2.2/Math.pow(zoomF(),.5),color:hex(colorOf(pid).c),alpha:.95});
    g.circle(POS[t].x,POS[t].y,16).stroke({width:1.2,color:hex(colorOf(pid).c),alpha:.8});
  }
}
// armies: a light trail behind a small chip with the number
const ARMY_EL=new Map();
function drawArmies(){
  const seen=new Set();
  for(const a of G.armies){
    const show=visible(a.from)||visible(a.to);
    let v=ARMY_EL.get(a.id);
    if(!v){
      const trail=new P.Graphics();trail.blendMode='add';LY.routes.addChild(trail);
      const chip=new P.Container();
      chip.addChild(new P.Graphics().poly([-9,-5,9,-5,12,0,9,5,-9,5,-12,0]).fill({color:0x0a121b,alpha:.95}).stroke({width:1,color:hex(colorOf(a.owner).c)}));
      const tx=new P.BitmapText({text:String(a.n),style:{fontFamily:'erNum',fontSize:8.5}});tx.anchor.set(.5,.5);chip.addChild(tx);
      LY.armies.addChild(chip);v={trail,chip,tx,n:a.n,segs:linkPath(a.from,a.to),col:hex(colorOf(a.owner).c)};ARMY_EL.set(a.id,v);
    }
    seen.add(a.id);if(v.n!==a.n){v.n=a.n;v.tx.text=String(a.n)}
    const f=Math.min(1,a.t/a.dur),p=pointOn(v.segs,f);
    v.chip.position.set(p.x,p.y);v.chip.scale.set(markerS*.9);
    const tr=v.trail;tr.clear();
    if(show){const N=10,len=Math.min(.45,90/pathLen(v.segs));let prev=pointOn(v.segs,f-len);
      for(let i=1;i<=N;i++){const q=pointOn(v.segs,f-len+len*i/N);tr.moveTo(prev.x,prev.y).lineTo(q.x,q.y).stroke({width:3.2*markerS*.8*(i/N),color:v.col,alpha:.15+.85*(i/N)});prev=q}}
    v.chip.visible=tr.visible=show;
  }
  for(const [k,v] of ARMY_EL)if(!seen.has(k)){v.trail.destroy();v.chip.destroy({children:true});ARMY_EL.delete(k)}
}
// ---------- effects ----------
const FXL=[];
let burstTex=null;
function burstTexture(){if(burstTex)return burstTex;const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,214,130,.95)');g.addColorStop(.55,'rgba(255,110,40,.45)');g.addColorStop(1,'rgba(255,110,40,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return burstTex=P.Texture.from(cv)}
function addFx(o,life,upd){LY.fx.addChild(o);FXL.push({o,life,t:0,upd})}
function tickFx(dt){for(let i=FXL.length-1;i>=0;i--){const f=FXL[i];f.t+=dt;const k=f.t/f.life;if(k>=1){f.o.destroy({children:true});FXL.splice(i,1);continue}f.upd(f.o,k)}}
function ping(id,color){const {x,y}=POS[id];const g=new P.Graphics().circle(0,0,12).stroke({width:2,color:hex(color||'#ffffff')});g.position.set(x,y);addFx(g,.9,(o,k)=>{o.scale.set(1+k*2.4);o.alpha=1-k})}
function burst(x,y,size=1){const s=new P.Sprite(burstTexture());s.anchor.set(.5);s.position.set(x,y);s.blendMode='add';addFx(s,.7,(o,k)=>{o.width=o.height=(18+k*40)*size;o.alpha=1-k*k});
  for(let i=0;i<10;i++){const a=Math.random()*6.28,sp=20+Math.random()*30;const d=new P.Graphics().circle(0,0,1).fill(0xffd27a);d.position.set(x,y);d.blendMode='add';addFx(d,.6,(o,k)=>{o.x=x+Math.cos(a)*sp*k;o.y=y+Math.sin(a)*sp*k;o.alpha=1-k})}}
function floatText(id,text,color,at){
  const {x,y}=at||POS[id];const t=new P.Text({text,style:{fontFamily:'Rajdhani, sans-serif',fontWeight:'700',fontSize:40,fill:color||'#ffd27a',stroke:{color:'#000000',width:7,join:'round'},letterSpacing:2},resolution:2});
  t.anchor.set(.5);t.scale.set(.25*markerS);t.position.set(x,y-18);addFx(t,1.5,(o,k)=>{o.y=y-18-k*20*markerS;o.alpha=k<.7?1:1-(k-.7)/.3})}
// ---------- input: pan, pinch, wheel, drag from your country to attack or to set a supply route ----------
const PTR=new Map();
let pinch=null;
const HIT=document.createElement('canvas').getContext('2d');
const humanOwner=id=>{const o=G&&G.terr[id].owner;return o>=0&&G.players[o].human&&G.players[o].alive?o:-1};
function idAt(sx,sy){
  if(!G)return null;const m=toMap(sx,sy);
  let best=null,bd=14*markerS;for(const id of IDS){const d=Math.hypot(POS[id].x-m.x,POS[id].y-m.y+1);if(d<bd){bd=d;best=id}}
  if(best)return best;
  for(const id of IDS)if(HIT.isPointInPath(PATH2D[id],m.x,m.y))return id;
  return null;
}
function dropTarget(from,sx,sy){
  const m=toMap(sx,sy);const pid=G.terr[from].owner;
  const ok=id=>id&&id!==from&&(linkOf(from,id)||(G.terr[id].owner===pid&&ownPath(pid,from,id)));
  const id=idAt(sx,sy);if(ok(id))return id;
  let best=null,bd=Math.max(28,cam.w/30);
  for(const c of IDS){const p=POS[c];const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<bd&&ok(c)){bd=d;best=c}}
  return best;
}
function setupInput(){
  const cv=app.canvas;cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{
    if(!G)return;cv.setPointerCapture(e.pointerId);camTo=null;
    const id=idAt(e.clientX,e.clientY);const pid=id?humanOwner(id):-1;
    const p={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,id,moved:false,mode:pid>=0&&!G.over?'drag':'pan',pid};
    PTR.set(e.pointerId,p);
    const pans=[...PTR.values()].filter(q=>q.mode==='pan');
    if(pans.length===2)pinch={d:Math.hypot(pans[0].x-pans[1].x,pans[0].y-pans[1].y)};
    if(p.mode==='drag'){p.arrow=new P.Graphics();p.lbl=new P.Text({text:'',style:{fontFamily:'Rajdhani, sans-serif',fontWeight:'700',fontSize:56,fill:'#ffffff',stroke:{color:'#000',width:9,join:'round'}},resolution:2});p.lbl.anchor.set(.5);LY.drag.addChild(p.arrow,p.lbl)}
  });
  cv.addEventListener('pointermove',e=>{
    const p=PTR.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(Math.hypot(p.x-p.sx,p.y-p.sy)>8)p.moved=true;
    if(p.mode==='pan'){
      const pans=[...PTR.values()].filter(q=>q.mode==='pan');
      if(pans.length>=2&&pinch){const d=Math.hypot(pans[0].x-pans[1].x,pans[0].y-pans[1].y);zoomAt(pinch.d/d,(pans[0].x+pans[1].x)/2,(pans[0].y+pans[1].y)/2);pinch.d=d;return}
      const r=cv.getBoundingClientRect();cam.x-=dx/r.width*cam.w;cam.y-=dy/r.height*camH();applyCam();return;
    }
    const from=POS[p.id],m=toMap(e.clientX,e.clientY);
    const to=dropTarget(p.id,e.clientX,e.clientY);p.to=to;
    const end=to?POS[to]:m;const own=to&&G.terr[to].owner===p.pid;
    const col=own?0x7dffb5:hex(colorOf(p.pid).c);
    const g=p.arrow;g.clear();const w=1/Math.pow(zoomF(),.5);
    g.moveTo(from.x,from.y).lineTo(end.x,end.y).stroke({width:9*w,color:col,alpha:.25});
    dashed(g,[from,end],6*w,4*w,-clock*20);g.stroke({width:3.2*w,color:col,alpha:1});
    const ang=Math.atan2(end.y-from.y,end.x-from.x),hs=9*w;
    g.poly([end.x,end.y,end.x-Math.cos(ang-0.45)*hs,end.y-Math.sin(ang-0.45)*hs,end.x-Math.cos(ang+0.45)*hs,end.y-Math.sin(ang+0.45)*hs]).fill(col);
    const n=sendCount(p.pid,p.id);
    p.lbl.scale.set(.25*w*1.6);p.lbl.position.set((from.x+end.x)/2,(from.y+end.y)/2-10*w);
    p.lbl.text=own?(G.routes&&G.routes[p.id]===to?tr('STOP ROUTE','PARAR ROTA'):tr('SUPPLY ROUTE','ROTA')):to&&stormed(p.id,to)?tr('STORM','TEMPESTADE'):to&&truceBlocks(p.pid,to)?tr('TRUCE','TRÉGUAS'):n>0?String(n):'';
  });
  const end=e=>{
    const p=PTR.get(e.pointerId);if(!p)return;PTR.delete(e.pointerId);
    if([...PTR.values()].filter(q=>q.mode==='pan').length<2)pinch=null;
    if(p.mode==='drag'){
      p.arrow.destroy();p.lbl.destroy();
      if(!p.moved){UI.select(p.id);return}
      if(e.type==='pointerup'&&p.to&&G&&!G.over)orderTroops(p.pid,p.id,p.to);
      return;
    }
    if(!p.moved&&e.type==='pointerup')UI.select(idAt(e.clientX,e.clientY));
  };
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(e.deltaY*0.0015),e.clientX,e.clientY)},{passive:false});
}
// what a finished drag does: attack/move to a neighbour, or start/stop a supply route to one of your countries
function orderTroops(pid,from,to){
  const n=sendCount(pid,from);
  if(G.terr[to].owner===pid){
    if(G.routes&&G.routes[from]===to){setRoute(pid,from,null);UI.feed(tr('Supply route stopped','Rota de abastecimento parada'),'#ff8a8a')}
    else if(setRoute(pid,from,to)){SFX.coin();G.routeT=0.3;UI.feed(tr(`Supply route: ${tn(TNAMES[from])} → ${tn(TNAMES[to])}`,`Rota: ${tn(TNAMES[from])} → ${tn(TNAMES[to])}`),'#7dffb5')}
    else{SFX.no();UI.toast(tr('No way through your land','Não há caminho pelas tuas terras'))}
    if(UI.sel===from)updatePanel(true);return;
  }
  if(stormed(from,to)){UI.toast(tr('A storm blocks that sea route!','Uma tempestade bloqueia essa rota marítima!'));SFX.no()}
  else if(truceBlocks(pid,to)){UI.toast(tr('Truce! You can only take free land for now.','Tréguas! Por agora só podes conquistar terras livres.'));SFX.no()}
  else if(n<1){UI.toast(tr('Not enough troops to send','Não tens tropas para enviar'));SFX.no()}
  else sendArmy(pid,from,to,n);
}
function sendCount(pid,id){const t=G.terr[id];const can=Math.floor(t.troops)-1;if(can<1)return 0;return Math.max(1,Math.floor(can*G.players[pid].sendPct))}
