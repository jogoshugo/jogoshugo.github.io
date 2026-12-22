// Commanders with one special power each, and secret missions. Pure rules like rules.js, on the same plain object G.
import {IDS,NB,CONT,DIFF,TECH,rnd,owned,count,truce,income,look} from './rules.js';

// ---- commanders. each has one power, ready again REST rounds after it is used
export const REST=8,FIRST=6;
export const CMD={general:'march',guardian:'fort',banker:'gold',spy:'sabotage'};
export const OF={aggro:'general',turtle:'guardian',greedy:'banker',clever:'spy'};
export const ready=(G,p)=>!!G.P[p].cmd&&G.round>=G.P[p].cool;
export const rest=(G,p)=>Math.max(0,G.P[p].cool-G.round);
export const aimed=c=>c!=='banker'; // does the power need a place on the map?
// null when the power can be used on that place, or the reason why not
export function whyPower(G,p,id){const P=G.P[p];if(!P.cmd)return'nocmd';if(!ready(G,p))return'rest';if(P.cmd==='banker')return null;const t=G.T[id];if(!t)return'none';
  if(P.cmd==='spy')return t.o<0||t.o===p?'enemy':truce(G,p,t.o)?'truce':null;if(t.o!==p)return'yours';if(P.cmd==='general')return count(t.d)?null:'rested';return null}
export function power(G,p,id){if(whyPower(G,p,id))return null;const P=G.P[p],t=G.T[id],ev={kind:'power',p,cmd:P.cmd,b:id||null,was:t?t.o:-1};P.cool=G.round+REST;
  if(P.cmd==='banker'){ev.gold=income(G,p).gold;P.gold+=ev.gold}
  else if(P.cmd==='general')t.d={i:0,a:0,t:0};
  else if(P.cmd==='guardian')t.fort=1;
  else{t.b.walls=Math.max(0,t.b.walls-2);t.frz=1}return ev}

// ---- secret missions. everybody has one, and gets a new one when it is done
export const SWAP=5; // rounds before a mission may be exchanged
const levels=(G,p)=>owned(G,p).reduce((s,id)=>Math.max(s,...Object.values(G.T[id].b)),0),techs=P=>P.tech.army+P.tech.eco+P.tech.know;
const sites=(G,p,k)=>owned(G,p).filter(id=>G.T[id].site===k).length,tanks=(G,p)=>owned(G,p).reduce((s,id)=>s+G.T[id].u.t,0);
// how far along a mission is: [now, goal]
export function progress(G,p){const P=G.P[p],m=P.mis;if(!m)return[0,1];const n=m.k==='take'?+(G.T[m.x].o===p):m.k==='cont'?CONT[m.x].filter(id=>G.T[id].o===p).length:m.k==='site'?sites(G,p,m.x):m.k==='tech'?techs(P):m.k==='kills'?P.kills-m.from:m.k==='lands'?owned(G,p).length:m.k==='tanks'?tanks(G,p):levels(G,p);return[Math.min(n,m.n),m.n]}
export function deal(G,p){const P=G.P[p],mine=owned(G,p);if(!mine.length)return P.mis=null;const known=new Set(P.known),last=P.mis?.k,l=[],add=(k,n,gold,x)=>k!==last&&l.push({k,n,gold,x,from:P.kills,since:G.round});
  const near=new Set(mine.flatMap(id=>[...NB[id]]).flatMap(id=>[id,...NB[id]]).filter(id=>known.has(id)&&G.T[id].o!==p&&!truce(G,p,G.T[id].o)));if(near.size){const a=[...near];add('take',1,30,a[Math.floor(rnd(G)*a.length)])}
  add('lands',mine.length+3,30);if(techs(P)<8)add('tech',techs(P)+2,30);add('kills',G.round<10?8:15,30);if(P.tech.army)add('tanks',tanks(G,p)+4,40);if(levels(G,p)<3)add('build',levels(G,p)+1,25);
  for(const k of['oil','mine','lab']){const h=sites(G,p,k);if(IDS.some(id=>G.T[id].site===k&&known.has(id)&&G.T[id].o!==p))add('site',h+1,30,k)}
  for(const c in CONT){const h=CONT[c].filter(id=>G.T[id].o===p).length;if(h<CONT[c].length&&h>=CONT[c].length/2)add('cont',CONT[c].length,60,c)}
  return P.mis=l[Math.floor(rnd(G)*l.length)]}
// call after anything that may finish a mission: pays, deals the next one and says what was done
export function check(G,p){const P=G.P[p];if(P.out||G.over)return null;if(!P.mis){deal(G,p);return null}const[a,b]=progress(G,p);if(a<b)return null;const m=P.mis,gold=P.human?m.gold:Math.round(m.gold*DIFF[G.diff].gold);P.gold+=gold;P.done=(P.done||0)+1;deal(G,p);return{...m,gold}}
export const canSwap=(G,p)=>!!G.P[p].mis&&G.round-G.P[p].mis.since>=SWAP;
export function swap(G,p){if(!canSwap(G,p))return false;deal(G,p);return true}
