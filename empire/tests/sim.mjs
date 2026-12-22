// plays whole games between computer rivals and prints how long they take. node tests/run-sim.sh
import {newGame,beginTurn,endTurn,land,income,owned,IDS,count,ORDER} from '../src/rules.js';
import {aiTurn,KINDS} from '../src/ai.js';
const kinds=Object.keys(KINDS),N=+process.argv[2]||60;
for(const np of[2,3,4,6]){const len=[],wins={},how={},at={},conq=[];let stuck=0,bat=0,vs=0;for(let g=0;g<N;g++){const ks=Array.from({length:np},(_,i)=>kinds[(g+i)%4]);const G=newGame({seed:g*7919+np,diff:'normal',players:ks.map((k,i)=>({n:k,c:'#fff',kind:k}))});
  while(!G.over&&G.round<150){beginTurn(G);if(G.over)break;let e;while(e=land(G)){}for(const ev of aiTurn(G,G.cur)){if(ev.kind==='battle'){bat++;if(ev.was>=0)vs++}}check(G);
    if(G.cur===0&&[10,20,30].includes(G.round)){const q=at[G.round]??=[0,0,0,0,0];q[0]++;q[1]+=Math.max(...G.P.map((_,i)=>owned(G,i).length));q[2]+=G.P.reduce((s,_,i)=>s+owned(G,i).length,0);q[3]+=Math.max(...G.P.map((_,i)=>income(G,i).gold));q[4]+=G.P.reduce((s,p)=>s+p.tech.army+p.tech.eco+p.tech.know,0)/np}
    if(G.over)break;endTurn(G)}
  if(!G.over)stuck++;else{len.push(G.round);wins[ks[G.over.p]]=(wins[ks[G.over.p]]||0)+1;how[G.over.how]=(how[G.over.how]||0)+1}}
  len.sort((a,b)=>a-b);console.log(np,'players: rounds min/med/max',len[0],len[len.length>>1],len.at(-1),'stuck',stuck,wins,how,'battles',(bat/N).toFixed(0),'between players',(vs/N).toFixed(0));for(const r in at)console.log('   round',r,'most lands',(at[r][1]/at[r][0]).toFixed(1),'taken',(at[r][2]/at[r][0]).toFixed(1),'best gold',(at[r][3]/at[r][0]).toFixed(0),'tech each',(at[r][4]/at[r][0]).toFixed(1))}
function check(G){for(const id of IDS){const t=G.T[id];for(const k of ORDER)if(!(t.u[k]>=0&&t.d[k]>=0&&t.d[k]<=t.u[k])||!Number.isInteger(t.u[k]))throw Error('bad units '+id+JSON.stringify(t))}for(const p of G.P)if(!(p.gold>=0&&p.oil>=0&&p.sci>=0))throw Error('bad purse');JSON.parse(JSON.stringify(G))}
