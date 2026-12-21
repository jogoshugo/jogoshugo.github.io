// ---------- the map (SVG), camera and drag-to-attack ----------
const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs={},parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const svg=$('#map');
const L={};// layers
const TV={};// per country view parts
let cam={x:0,y:0,w:W};
function buildMap(){
  svg.innerHTML='';
  const defs=el('defs',{},svg);
  defs.innerHTML=`<radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#17406a"/><stop offset="1" stop-color="#0a1c33"/></radialGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".45"/></filter>`;
  L.world=el('g',{},svg);
  el('rect',{x:-2000,y:-1200,width:W+4000,height:H+2400,fill:'#0a1c33'},L.world);
  el('rect',{x:-40,y:-40,width:W+80,height:H+80,fill:'url(#sea)'},L.world);
  const grid=el('g',{class:'grid'},L.world);
  for(let x=0;x<=W;x+=80)el('line',{x1:x,y1:0,x2:x,y2:H},grid);
  for(let y=0;y<=H;y+=80)el('line',{x1:0,y1:y,x2:W,y2:y},grid);
  el('path',{d:MAPDATA.deco,class:'deco'},L.world);
  L.links=el('g',{class:'links'},L.world);
  for(const l of LINKS){if(!l.sea)continue;
    for(const seg of linkPath(l.a,l.b)){const p=el('polyline',{points:seg.map(q=>q.x+','+q.y).join(' '),class:'sea'},L.links);(l.els=l.els||[]).push(p)}}
  L.terr=el('g',{},L.world);
  for(const id of IDS){const p=el('path',{d:MAPDATA.t[id].d,class:'land','data-id':id},L.terr);TV[id]={path:p}}
  L.routes=el('g',{class:'routes'},L.world);
  L.supply=el('g',{class:'supply'},L.world);
  L.armies=el('g',{},L.world);
  L.badges=el('g',{},L.world);
  for(const id of IDS){
    const {x,y}=POS[id];
    const g=el('g',{class:'badge','data-id':id,transform:`translate(${x},${y})`},L.badges);
    const name=el('text',{class:'tname',y:22},g);name.textContent=tn(TNAMES[id]);
    const lv=el('text',{class:'tlv',y:31},g);
    const wall=el('circle',{r:15,class:'wall'},g);wall.style.display='none';
    const ring=el('circle',{r:12.5,class:'ring'},g);
    el('circle',{r:10,class:'disc'},g);
    const num=el('text',{class:'num',y:4},g);
    const crown=el('text',{class:'crown',y:-13},g);crown.textContent='👑';
    const def=el('text',{class:'def',x:-17,y:3},g);
    const rush=el('text',{class:'rush',x:13,y:-8},g);rush.textContent='💰';crown.style.display=rush.style.display='none';
    Object.assign(TV[id],{g,wall,def,ring,num,crown,name,lv,rush,last:{}});
  }
  L.fx=el('g',{},L.world);
  L.drag=el('g',{class:'dragarrow'},L.world);
  fitCam();
}
function relabel(){for(const id of IDS)if(TV[id])TV[id].name.textContent=tn(TNAMES[id])}
// ---------- camera ----------
const view=()=>{const r=svg.getBoundingClientRect();return{w:r.width||1,h:r.height||1}};
function camH(){const v=view();return cam.w*v.h/v.w}
function clampCam(){
  const v=view();const maxW=Math.max(W,H*v.w/v.h)*1.05;cam.w=Math.min(maxW,Math.max(220,cam.w));
  const h=camH();
  const cx=Math.min(Math.max(cam.x+cam.w/2,Math.min(W/2,cam.w/2-30)),Math.max(W/2,W-cam.w/2+30));
  const cy=Math.min(Math.max(cam.y+h/2,Math.min(H/2,h/2-30)),Math.max(H/2,H-h/2+30));
  cam.x=cx-cam.w/2;cam.y=cy-h/2;
}
function fitCam(){const v=view();cam.w=Math.max(W,H*v.w/v.h)*1.02;cam.x=W/2-cam.w/2;cam.y=H/2-camH()/2;applyCam()}
function focusOn(id,w){cam.w=w||700;cam.x=POS[id].x-cam.w/2;cam.y=POS[id].y-camH()/2;applyCam()}
let badgeS=1;
function applyCam(){clampCam();
  // keep the troop badges big enough to read and touch when zoomed far out on small screens
  const s=Math.min(1.6,Math.max(1,cam.w/view().w*0.72));if(Math.abs(s-badgeS)>0.03||!TV.can.scaled){badgeS=s;for(const id of IDS){TV[id].g.setAttribute('transform',`translate(${POS[id].x},${POS[id].y}) scale(${s.toFixed(2)})`)}TV.can.scaled=1}
  svg.setAttribute('viewBox',`${cam.x} ${cam.y} ${cam.w} ${camH()}`);svg.classList.toggle('near',cam.w<1050);svg.classList.toggle('close',cam.w<700)}
function zoomAt(f,sx,sy){const p=toMap(sx,sy);const nw=cam.w*f;const k=nw/cam.w;cam.x=p.x-(p.x-cam.x)*k;cam.y=p.y-(p.y-cam.y)*k;cam.w=nw;applyCam()}
function toMap(sx,sy){const r=svg.getBoundingClientRect();return{x:cam.x+(sx-r.left)/r.width*cam.w,y:cam.y+(sy-r.top)/r.height*camH()}}
window.addEventListener('resize',()=>{applyCam()});
// ---------- what the human players can see ----------
let VIS=null;
function computeVis(){
  if(!G.fog){VIS=null;return}
  VIS=new Set();
  const humans=G.players.filter(p=>p.human).map(p=>p.id);
  for(const id of IDS)if(humans.includes(G.terr[id].owner)){VIS.add(id);for(const l of NB[id])VIS.add(l.to)}
  if(G.over)VIS=null;
}
const visible=id=>!VIS||VIS.has(id);
// ---------- draw every frame ----------
const colorOf=pid=>pid<0?null:COLORS[G.players[pid].color];
function render(){
  if(!G)return;
  computeVis();
  for(const id of IDS){
    const t=G.terr[id],v=TV[id],last=v.last;
    const fill=t.owner<0?CONTS[CONT_OF[id]].tint:colorOf(t.owner).c;
    if(last.fill!==fill){v.path.style.fill=fill;v.ring.style.fill=t.owner<0?'#5b5a55':colorOf(t.owner).c;last.fill=fill;v.path.classList.toggle('neutral',t.owner<0)}
    const vis=visible(id);
    const num=vis?String(Math.floor(t.troops)):'?';
    if(last.num!==num){v.num.textContent=num;last.num=num;v.num.setAttribute('font-size',num.length>=3?9:11)}
    if(last.vis!==vis){v.g.classList.toggle('fog',!vis);v.path.classList.toggle('fog',!vis);last.vis=vis}
    const cap=isCapital(id)||!!capitalOf(id);
    const capS=cap?(isCapital(id)?'own':'lost'):'';
    if(last.cap!==capS){v.crown.style.display=cap?'':'none';v.crown.classList.toggle('lost',capS==='lost');last.cap=capS}
    const lv=vis?['income','recruit','defense'].map(b=>t.lv[b]?BUILD[b].icon+t.lv[b]:'').filter(Boolean).join(' '):'';
    if(last.lv!==lv){v.lv.textContent=lv;last.lv=lv}
    // walls: a stone ring around the badge that gets thicker with each level, plus the level number
    const dl=vis?t.lv.defense:0;
    if(last.dl!==dl){v.wall.style.display=dl?'':'none';v.wall.setAttribute('r',13.5+dl*1.1);v.wall.style.strokeWidth=1.6+dl*1.1;v.def.textContent=dl?'🏰'+dl:'';v.def.setAttribute('x',-(16+dl*1.2));v.name.setAttribute('y',22+dl*1.6);v.lv.setAttribute('y',31+dl*1.6);last.dl=dl}
    const r=t.rush>0;if(last.rush!==r){v.rush.style.display=r?'':'none';last.rush=r}
    const nbr=!!(UI.sel&&UI.sel!==id&&linkOf(UI.sel,id));if(last.nbr!==nbr){v.path.classList.toggle('nbr',nbr);last.nbr=nbr}
    const sel=UI.sel===id;if(last.sel!==sel){v.path.classList.toggle('sel',sel);v.g.classList.toggle('sel',sel);last.sel=sel}
  }
  for(const l of LINKS){if(!l.sea)continue;const s=stormed(l.a,l.b);if(l.storm!==s){l.storm=s;for(const p of l.els)p.classList.toggle('storm',s)}}
  // supply routes of the human players
  const rk=G.routes?Object.entries(G.routes).filter(([f])=>isHuman(G.terr[f].owner)).map(([f,t])=>{const p=ownPath(G.terr[f].owner,f,t);return p?G.terr[f].owner+':'+p.join('>'):''}).join('|'):'';
  if(rk!==L.supply.dataset.k){L.supply.dataset.k=rk;L.supply.innerHTML='';
    for(const r of rk.split('|').filter(Boolean)){const [pid,ps]=r.split(':');const ids=ps.split('>');
      const pts=[];for(let i=1;i<ids.length;i++)for(const seg of linkPath(ids[i-1],ids[i]))pts.push(seg);
      for(const seg of pts){const pl=el('polyline',{points:seg.map(q=>q.x+','+q.y).join(' ')},L.supply);pl.style.stroke=COLORS[G.players[+pid].color].l}
      const e=POS[ids[ids.length-1]];el('circle',{cx:e.x,cy:e.y,r:17,class:'rdst'},L.supply).style.stroke=COLORS[G.players[+pid].color].l}}
  // armies on the move
  const seen=new Set();
  for(const a of G.armies){
    const show=visible(a.from)||visible(a.to);
    let v=ARMY_EL.get(a.id);
    if(!v){
      const g=el('g',{class:'army'},L.armies);
      const line=el('polyline',{class:'route',points:linkPath(a.from,a.to).flat().map(q=>q.x+','+q.y).join(' ')},L.routes);
      line.style.stroke=colorOf(a.owner).c;
      el('circle',{r:9,class:'adisc'},g).style.fill=colorOf(a.owner).c;
      const tx=el('text',{y:3.5},g);tx.textContent=a.n;
      v={g,line,tx,n:a.n};ARMY_EL.set(a.id,v);
    }
    seen.add(a.id);if(v.n!==a.n){v.n=a.n;v.tx.textContent=a.n}
    const p=pointOn(linkPath(a.from,a.to),Math.min(1,a.t/a.dur));
    v.g.setAttribute('transform',`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
    v.g.style.display=v.line.style.display=show?'':'none';
  }
  for(const [k,v] of ARMY_EL)if(!seen.has(k)){v.g.remove();v.line.remove();ARMY_EL.delete(k)}
}
const ARMY_EL=new Map();
// ---------- effects on the map ----------
function floatText(id,text,color){
  const {x,y}=POS[id];const t=el('text',{class:'float',x,y:y-16},L.fx);t.textContent=text;if(color)t.style.fill=color;
  setTimeout(()=>t.remove(),1600);
}
function ping(id,color){const {x,y}=POS[id];const c=el('circle',{class:'ping',cx:x,cy:y,r:14},L.fx);c.style.stroke=color||'#fff';setTimeout(()=>c.remove(),900)}
// ---------- input: pan, pinch, wheel, drag from your country to attack ----------
const PTR=new Map();
let pinch=null;
const humanOwner=id=>{const o=G&&G.terr[id].owner;return o>=0&&G.players[o].human&&G.players[o].alive?o:-1};
const idAt=(sx,sy)=>{const e=document.elementFromPoint(sx,sy);const h=e&&e.closest&&e.closest('[data-id]');return h?h.dataset.id:null};
function dropTarget(from,sx,sy){
  const m=toMap(sx,sy);
  const pid=G.terr[from].owner;
  // neighbours can be attacked; any of your countries reachable through your land can get a supply route
  const ok=id=>id&&id!==from&&(linkOf(from,id)||(G.terr[id].owner===pid&&ownPath(pid,from,id)));
  const id=idAt(sx,sy);if(ok(id))return id;
  // otherwise the country whose badge is closest to the finger
  let best=null,bd=Math.max(28,cam.w/30);
  for(const c of IDS){const p=POS[c];const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<bd&&ok(c)){bd=d;best=c}}
  return best;
}
svg.addEventListener('pointerdown',e=>{
  if(!G)return;
  svg.setPointerCapture(e.pointerId);
  const id=idAt(e.clientX,e.clientY);
  const pid=id?humanOwner(id):-1;
  const p={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,id,moved:false,mode:pid>=0&&!G.over?'drag':'pan',pid};
  PTR.set(e.pointerId,p);
  const pans=[...PTR.values()].filter(q=>q.mode==='pan');
  if(pans.length===2){pinch={d:Math.hypot(pans[0].x-pans[1].x,pans[0].y-pans[1].y)}}
  if(p.mode==='drag'){p.arrow=el('g',{},L.drag);el('line',{class:'shaft'},p.arrow).style.stroke=colorOf(pid).c;el('circle',{r:16,class:'tip'},p.arrow);p.lbl=el('text',{class:'dlabel'},p.arrow);hiliteNeighbours(id,true)}
});
svg.addEventListener('pointermove',e=>{
  const p=PTR.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(Math.hypot(p.x-p.sx,p.y-p.sy)>8)p.moved=true;
  if(p.mode==='pan'){
    const pans=[...PTR.values()].filter(q=>q.mode==='pan');
    if(pans.length>=2&&pinch){const d=Math.hypot(pans[0].x-pans[1].x,pans[0].y-pans[1].y);zoomAt(pinch.d/d,(pans[0].x+pans[1].x)/2,(pans[0].y+pans[1].y)/2);pinch.d=d;return}
    const r=svg.getBoundingClientRect();cam.x-=dx/r.width*cam.w;cam.y-=dy/r.height*camH();applyCam();return;
  }
  // dragging an attack
  const from=POS[p.id],m=toMap(e.clientX,e.clientY);
  const to=dropTarget(p.id,e.clientX,e.clientY);
  const end=to?POS[to]:m;
  const sh=p.arrow.querySelector('.shaft');sh.setAttribute('x1',from.x);sh.setAttribute('y1',from.y);sh.setAttribute('x2',end.x);sh.setAttribute('y2',end.y);
  const tip=p.arrow.querySelector('.tip');tip.setAttribute('cx',end.x);tip.setAttribute('cy',end.y);tip.style.display=to?'':'none';
  const n=sendCount(p.pid,p.id);
  p.lbl.setAttribute('x',(from.x+end.x)/2);p.lbl.setAttribute('y',(from.y+end.y)/2-8);
  p.lbl.textContent=to&&G.terr[to].owner===p.pid?(G.routes&&G.routes[p.id]===to?'✖🚚':'🚚'):to&&stormed(p.id,to)?'⛈':to&&truceBlocks(p.pid,to)?'🕊':n>0?String(n):'';
  p.to=to;
});
function endPtr(e){
  const p=PTR.get(e.pointerId);if(!p)return;PTR.delete(e.pointerId);
  if([...PTR.values()].filter(q=>q.mode==='pan').length<2)pinch=null;
  if(p.mode==='drag'){
    p.arrow.remove();hiliteNeighbours(p.id,false);
    if(!p.moved){UI.select(p.id);return}
    if(e.type==='pointerup'&&p.to&&G&&!G.over){
      const n=sendCount(p.pid,p.id);
      if(G.terr[p.to].owner===p.pid){ // your own country: start (or stop) a supply route
        if(G.routes&&G.routes[p.id]===p.to){setRoute(p.pid,p.id,null);banner(tr('Supply route stopped','Rota de abastecimento parada'),'#ffb0b0',2000)}
        else if(setRoute(p.pid,p.id,p.to)){SFX.coin();G.routeT=0.3;banner(tr(`Supply route: ${tn(TNAMES[p.id])} → ${tn(TNAMES[p.to])}`,`Rota de abastecimento: ${tn(TNAMES[p.id])} → ${tn(TNAMES[p.to])}`),'#b8ffcf',2500)}
        else{SFX.no();UI.toast(tr('No way through your land','Não há caminho pelas tuas terras'))}
        if(UI.sel===p.id)updatePanel(true);
      }
      else if(stormed(p.id,p.to)){UI.toast(tr('A storm blocks that sea route!','Uma tempestade bloqueia essa rota marítima!'));SFX.no()}
      else if(truceBlocks(p.pid,p.to)){UI.toast(tr('Truce! You can only take free land for now.','Tréguas! Por agora só podes conquistar terras livres.'));SFX.no()}
      else if(n<1){UI.toast(tr('Not enough troops to send','Não tens tropas para enviar'));SFX.no()}
      else sendArmy(p.pid,p.id,p.to,n);
    }
    return;
  }
  if(!p.moved&&e.type==='pointerup'){const id=idAt(e.clientX,e.clientY);UI.select(id)}
}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(e.deltaY*0.0015),e.clientX,e.clientY)},{passive:false});
function sendCount(pid,id){const t=G.terr[id];const can=Math.floor(t.troops)-1;if(can<1)return 0;return Math.max(1,Math.floor(can*G.players[pid].sendPct))}
function hiliteNeighbours(id,on){
  for(const l of NB[id])if(G.terr[l.to].owner!==G.terr[id].owner){TV[l.to].path.classList.toggle('target',on);TV[l.to].g.classList.toggle('target',on)}
  const pid=G.terr[id].owner;for(const c of IDS)if(c!==id&&(on?G.terr[c].owner===pid&&ownPath(pid,id,c):true))TV[c].path.classList.toggle('pick',on);
}
