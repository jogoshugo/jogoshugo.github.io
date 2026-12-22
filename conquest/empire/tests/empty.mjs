// a city may be left with nobody in it, and then any attacker takes it unhurt
import {newGame,beginTurn,endTurn,sendable,spare,march,whyMarch,count,none,IDS,LAND} from '../src/rules.js';
const ok=(c,m)=>{if(!c)throw Error(m)};let n=0;
for(let seed=1;seed<60;seed++){const G=newGame({seed,players:[{n:'A',c:'#fff',kind:null},{n:'B',c:'#000',kind:null}]});G.round=20;beginTurn(G);
  const a=G.P[0].cap,b=[...LAND[a]].find(x=>G.T[x].o<0&&LAND[x].size>1);if(!b)continue;
  G.T[b].u={i:1,a:0,t:0};const all=sendable(G,a),had=count(G.T[a].u);ok(count(all)===had,'all may go');ok(count(spare(G,a))===had-1,'one spared');
  ok(march(G,a,b,all),'marches');ok(count(G.T[a].u)===0&&G.T[a].o===0,'empty and still ours');ok(count(sendable(G,a))===0&&whyMarch(G,a,b,none())==='none','nobody left');
  endTurn(G);beginTurn(G);ok(G.cur===1,'turn B');const c=[...LAND[a]].find(x=>x!==b);if(!c)continue;
  Object.assign(G.T[c],{o:1,u:{i:1,a:0,t:0},d:none()});G.T[a].b.walls=3;ok(!whyMarch(G,c,a,{...none(),i:1}),'may attack: '+whyMarch(G,c,a,{...none(),i:1}));march(G,c,a,{...none(),i:1});
  ok(G.T[a].o===1&&count(G.T[a].u)===1,'one soldier takes it');ok(count(G.T[c].u)===0,'attacker emptied too');n++}
console.log('empty cities ok in',n,'games');
