// how truces, bribes, betrayals and sea fights are used in rival-only games, and hand-made checks of the sea rules
import {newGame,upgrade,beginTurn,endTurn,land,march,whyMarch,build,recruit,crossing,none,count,truce,pactLeft,owned,IDS,SEA,LAND,has} from '../src/rules.js';
import {aiTurn,KINDS} from '../src/ai.js';import * as D from '../src/diplomacy.js';
const ok=(c,m)=>{if(!c)throw Error(m)};
const G=newGame({seed:3,players:['A','B','C'].map((n,i)=>({n,c:'#fff',human:i===0,kind:i?'clever':null}))});G.round=30;for(const p of G.P)p.gold=500;
const a=IDS.find(x=>[...SEA[x]].some(n=>!LAND[x].has(n))),b=[...SEA[a]].find(n=>!LAND[a].has(n));const set=(id,o,u,w=0)=>Object.assign(G.T[id],{o,u:{...none(),...u},d:none(),w,wd:0,built:0});
set(a,0,{i:8});set(b,1,{i:1},2);G.T[b].b.walls=0;G.cur=0;const u={i:8,a:0,t:0,w:0};
ok(whyMarch(G,a,b,u)==='port','needs a port');ok(build(G,a,'port'),'port');ok(whyMarch(G,a,b,u)==='cargo','too many');ok(whyMarch(G,a,b,{...u,i:6})===null,'fits');
ok(recruit(G,a,'w')&&whyMarch(G,a,b,{...u,i:6,w:1})==='acted','new ships wait');G.T[a].wd=0;
const c=crossing(G,b,{...u,i:6,w:1});ok(c.gone===1&&c.left===1&&c.u.i===4,'escort takes one, the other sinks two');
ok(march(G,a,b,{...u,i:6,w:1}).kind==='sail','sails');ok(whyMarch(G,a,b,{...u,i:1})==='cargo','port is used up');ok(land(G)===null,'not yet');G.round++;const e=land(G);ok(e.kind==='battle'&&e.win&&G.T[b].o===0&&e.sunk.i===2&&G.T[b].w===0,'lands and wins');
// diplomacy
ok(D.mood(G,1,0)<D.NATURE.clever,'the victim is cross');G.mood={};D.gift(G,0,1);const m=D.mood(G,1,0);ok(m===25,'gift '+m);ok(D.signTruce(G,1,0,0)&&truce(G,0,1)&&pactLeft(G,0,1)===8,'truce');G.round+=8;ok(!truce(G,0,1),'it ends');D.signTruce(G,1,0,0);D.betray(G,0,1);ok(!truce(G,0,1)&&D.mood(G,1,0)<-20&&D.mood(G,2,0)<0,'betrayal');
D.offer(G,2,0,10);const g=G.P[0].gold;D.answer(G,G.offers[0],true);ok(G.P[0].gold===g+10&&truce(G,0,2),'offer with gold');const old=JSON.parse(JSON.stringify(G));for(const k of['pact','mood','war','offers'])delete old[k];for(const id of IDS){delete old.T[id].b.port;delete old.T[id].w}upgrade(old);ok(!truce(old,0,2)&&old.T[a].w===0,'old saves open');
const kinds=Object.keys(KINDS),n={ships:0};for(let g=0;g<30;g++){const G=newGame({seed:g*91+4,players:kinds.map(k=>({n:k,c:'#fff',kind:k}))});while(!G.over&&G.round<120){beginTurn(G);if(G.over)break;let e;while(e=land(G)){n['land '+e.kind+(e.win??'')]=(n['land '+e.kind+(e.win??'')]||0)+1;if(e.gone)n.shipfight=(n.shipfight||0)+1}for(const ev of aiTurn(G,G.cur)){n[ev.kind]=(n[ev.kind]||0)+1}n.ships=Math.max(n.ships||0,IDS.reduce((s,id)=>s+G.T[id].w,0));for(const id of IDS){const t=G.T[id];if(!(t.w>=t.wd&&t.wd>=0&&t.r.c>=0))throw Error('ships '+JSON.stringify(t))}if(G.over)break;endTurn(G)}}
for(const k in n)if(k!=='ships')n[k]=+(n[k]/30).toFixed(1);console.log('ok, per game:',JSON.stringify(n));
