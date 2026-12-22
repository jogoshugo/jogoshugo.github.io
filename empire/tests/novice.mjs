// how a beginner fares against 3 rivals on each difficulty: takes free land next door, builds and recruits here and there without a plan, attacks rivals only when far stronger
// the expert is played by the rivals' own brain, with a person's income
// node novice.cjs <games> [diff ...]
import * as R from '../src/rules.js';
import {aiTurn,KINDS} from '../src/ai.js';
import * as D from '../src/diplomacy.js';
const kinds=Object.keys(KINDS),N=+process.argv[2]||40,ds=process.argv.slice(3);
function person(G,rn,skill){const p=G.cur,P=G.P[p];if(!P.branch){P.branch=['army','eco','know'].filter(b=>P.tech[b]<3)[Math.floor(rn()*2.9)%3]||null;R.research(G,p)}
  // takes truces that are offered; the casual player also asks strong neighbours
  for(const o of G.offers.filter(o=>o.to===p))D.answer(G,o,true);if(skill)G.P.forEach((q,i)=>{if(i===p||q.out||!D.touch(G,p,i))return;const d=D.truceDeal(G,i,p);if(d.gold!==undefined&&d.gold<=Math.min(25,P.gold)&&D.power(G,i)>D.power(G,p)*.7)D.signTruce(G,i,p,d.gold)});
  let moves=skill?8:3;for(const a of R.owned(G,p)){if(moves<=0)break;const f=R.spare(G,a);if(!R.count(f))continue;let b=null,s=0;for(const x of R.LAND[a]){const t=G.T[x];if(t.o===p||R.truce(G,p,t.o))continue;const k=R.attackOf(P,f)/(R.defenceOf(G,x,f.a)+.5);if(k<(t.o<0?1.05:1.4))continue;const w=(t.o<0?1:.7)+rn();if(w>s){s=w;b=x}}
    if(b){if(skill){const need=R.defenceOf(G,b,f.a)*(G.T[b].o<0?1.3:1.4)+1,u=R.none();for(const k of['t','i','a'])while(u[k]<f[k]&&R.attackOf(P,u)<=need)u[k]++;Object.assign(f,u)}R.march(G,a,b,f);moves--;if(G.over)return}else{const to=[...R.LAND[a]].filter(x=>G.T[x].o===p&&[...R.NB[x]].some(n=>G.T[n].o!==p));if(to.length&&![...R.NB[a]].some(n=>G.T[n].o!==p)){R.march(G,a,to[Math.floor(rn()*to.length)],f);moves--}}}
  const mine=R.owned(G,p);const any=()=>mine[Math.floor(rn()*mine.length)];
  for(let i=0;i<2;i++)if(!skill)R.build(G,any(),['market','lab','barracks','factory','walls'][Math.floor(rn()*5)]);else if(P.gold>=40||i<1)R.build(G,any(),['market','market','factory','barracks','lab'][Math.floor(rn()*5)]);
  const edge=mine.filter(id=>[...R.NB[id]].some(n=>G.T[n].o!==p));// the casual player keeps recruiting where the fight is
  const free=id=>[...R.LAND[id]].filter(n=>G.T[n].o!==p&&!R.truce(G,p,G.T[n].o)).length,hot=edge.slice().sort((a,b)=>free(b)*3+R.count(G.T[b].u)-free(a)*3-R.count(G.T[a].u))[0];
  for(let i=0;i<30&&P.gold>=10;i++){const id=skill&&hot&&i<9?hot:rn()<(skill?.9:.6)&&edge.length?edge[Math.floor(rn()*edge.length)]:any();if(!R.recruit(G,id,'t')&&!(rn()<.3&&R.recruit(G,id,'a')))R.recruit(G,id,'i')}}
for(const diff of ds.length?ds:['easy','normal','hard'])for(const skill of[0,1,2]){let win=0,out=[],lands={10:0,20:0,30:0},top={10:0,20:0,30:0},hit=0,len=[];
  for(let g=0;g<N;g++){const q={seed:g*31+5};const rn=()=>R.rnd(q);const G=R.newGame({seed:g*7919+3,diff,players:[{n:'me',c:'#fff',human:1},...[0,1,2].map(i=>({n:'r',c:'#000',kind:kinds[(g+i)%4]}))]});
    while(!G.over&&G.round<90&&!G.P[0].out){R.beginTurn(G);if(G.over)break;let e;while(e=R.land(G)){}if(G.over)break;if(G.cur===0){if(lands[G.round]!==undefined){lands[G.round]+=R.owned(G,0).length/N;top[G.round]+=Math.max(...[1,2,3].map(i=>R.owned(G,i).length))/N}if(skill<2)person(G,rn,skill);else{for(const o of G.offers.filter(o=>o.to===0))D.answer(G,o,true);G.P[0].kind='clever';for(const _ of aiTurn(G,0));}}else for(const ev of aiTurn(G,G.cur))if(ev.kind==='battle'&&ev.was===0&&ev.win)hit++;if(!G.over)R.endTurn(G)}
    if(G.P[0].out)out.push(G.P[0].out);else if(G.over?.p===0)win++;len.push(G.round)}
  out.sort((a,b)=>a-b);len.sort((a,b)=>a-b);const f=o=>Object.values(o).map(x=>x.toFixed(1)).join('/');
  console.log(diff,['novice','casual','expert'][skill],'wins',win+'/'+N,'wiped out',out.length,'median round',out[out.length>>1]||'-','lands at 10/20/30',f(lands),'top rival',f(top),'cities lost a game',(hit/N).toFixed(1),'length',len[len.length>>1])}
