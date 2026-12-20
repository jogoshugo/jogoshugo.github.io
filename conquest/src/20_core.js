// ---------- helpers, language, links between countries ----------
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
const IDS=Object.keys(MAPDATA.t);
const W=MAPDATA.W,H=MAPDATA.H;
// badge position of each country
const POS={};for(const id of IDS){const f=LABEL_FIX[id]||[0,0];POS[id]={x:MAPDATA.t[id].x+f[0],y:MAPDATA.t[id].y+f[1]}}
const linkKey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
// neighbours: NB[id] = [{to, sea, wrap}]; wrap = the Bering link that goes off the map edge
const NB={};for(const id of IDS)NB[id]=[];
const LINKS=[];
for(const [a,b] of MAPDATA.adj){NB[a].push({to:b,sea:false});NB[b].push({to:a,sea:false});LINKS.push({a,b,sea:false})}
for(const [a,b] of MAPDATA.sea){const wrap=(a==='rus'&&b==='usa')||(a==='usa'&&b==='rus');NB[a].push({to:b,sea:true,wrap});NB[b].push({to:a,sea:true,wrap});LINKS.push({a,b,sea:true,wrap})}
const linkOf=(a,b)=>NB[a].find(l=>l.to===b);
// the points an army travels through on a link (the Bering link leaves the map on one side and comes back on the other)
const BERING={usa:{x:70,y:150},rus:{x:1560,y:130}};
function linkPath(a,b){
  const l=linkOf(a,b),A=POS[a],B=POS[b];
  if(l&&l.wrap){const ea=BERING[a],eb=BERING[b];return [[A,ea,{x:a==='usa'?-20:W+20,y:ea.y}],[{x:b==='usa'?-20:W+20,y:eb.y},eb,B]]}
  return [[A,B]];
}
function pathLen(segs){let s=0;for(const g of segs)for(let i=1;i<g.length;i++)s+=Math.hypot(g[i].x-g[i-1].x,g[i].y-g[i-1].y);return s}
function pointOn(segs,f){
  const L=pathLen(segs);let d=f*L;
  for(const g of segs)for(let i=1;i<g.length;i++){const s=Math.hypot(g[i].x-g[i-1].x,g[i].y-g[i-1].y);if(d<=s||(g===segs[segs.length-1]&&i===g.length-1)){const k=s?Math.min(1,d/s):1;return{x:g[i-1].x+(g[i].x-g[i-1].x)*k,y:g[i-1].y+(g[i].y-g[i-1].y)*k}}d-=s}
  return segs[0][0];
}
// continent membership
const CONT_OF={};const CONT_IDS={};for(const id of IDS){const c=MAPDATA.t[id].c;CONT_OF[id]=c;(CONT_IDS[c]=CONT_IDS[c]||[]).push(id)}
