// ---------- helpers, language, the map in play ----------
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
let LANG=(LS.get('erLang')||((navigator.language||'').toLowerCase().startsWith('pt')?'pt':'en'));
const tr=(en,pt)=>LANG==='pt'?pt:en;          // inline text in both languages
const tn=a=>a[LANG==='pt'?1:0];               // [en,pt] pairs from the data tables
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>Math.floor(n).toLocaleString(LANG==='pt'?'pt-PT':'en-GB');
const fmt1=n=>(Math.round(n*10)/10).toLocaleString(LANG==='pt'?'pt-PT':'en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const W=MAPDATA.W,H=MAPDATA.H;
const linkKey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
// the map in play (set by useMap): its territories, their badge positions, links and continents
let MAP='s',TER={},IDS=[],POS={},NB={},LINKS=[],CONT_OF={},CONT_IDS={};
function useMap(k){
  MAP=k;const m=MAPDATA.maps[k];TER={};
  for(const id in m.t){const t=m.t[id];TER[id]=Object.assign({d:t.p.map(l=>MAPDATA.paths[l]).join('')},t)}
  IDS=Object.keys(TER);POS={};
  for(const id of IDS){const f=(k==='s'&&LABEL_FIX[id])||[0,0];POS[id]={x:TER[id].x+f[0],y:TER[id].y+f[1]}}
  NB={};for(const id of IDS)NB[id]=[];LINKS=[];
  const add=(a,b,sea)=>{const wrap=Math.abs(POS[a].x-POS[b].x)>W/2;NB[a].push({to:b,sea,wrap});NB[b].push({to:a,sea,wrap});LINKS.push({a,b,sea,wrap})};
  for(const [a,b] of m.adj)add(a,b,false);
  for(const [a,b] of m.sea)add(a,b,true);
  CONT_OF={};CONT_IDS={};for(const id of IDS){const c=TER[id].c;CONT_OF[id]=c;(CONT_IDS[c]=CONT_IDS[c]||[]).push(id)}
}
// gold per second for owning a whole continent
const contBonus=c=>Math.max(2,Math.round(CONT_IDS[c].length*0.75));
const linkOf=(a,b)=>NB[a]&&NB[a].find(l=>l.to===b);
// the points an army travels through on a link (a link across the date line leaves the map on one side and comes back on the other)
function linkPath(a,b){
  const l=linkOf(a,b),A=POS[a],B=POS[b];
  if(l&&l.wrap){const y=(A.y+B.y)/2-20,ex=A.x<W/2?-30:W+30,en=B.x<W/2?-30:W+30;return [[A,{x:ex,y}],[{x:en,y},B]]}
  return [[A,B]];
}
function pathLen(segs){let s=0;for(const g of segs)for(let i=1;i<g.length;i++)s+=Math.hypot(g[i].x-g[i-1].x,g[i].y-g[i-1].y);return s}
function pointOn(segs,f){
  const L=pathLen(segs);let d=Math.max(0,f)*L;
  for(const g of segs)for(let i=1;i<g.length;i++){const s=Math.hypot(g[i].x-g[i-1].x,g[i].y-g[i-1].y);if(d<=s||(g===segs[segs.length-1]&&i===g.length-1)){const k=s?Math.min(1,d/s):1;return{x:g[i-1].x+(g[i].x-g[i-1].x)*k,y:g[i-1].y+(g[i].y-g[i-1].y)*k}}d-=s}
  return segs[0][0];
}
useMap('s');
