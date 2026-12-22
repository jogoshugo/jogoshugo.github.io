// the bigger the advantage, the smaller the losses of the winner
import {newGame,march,none,LAND,MOUNTAIN,IDS} from '../src/rules.js';
const fight=(u,d,w=0)=>{const G=newGame({seed:3,players:[{n:'A',c:'#fff'},{n:'B',c:'#000'}]});G.round=50;const b=IDS.find(x=>!MOUNTAIN.has(x)&&LAND[x].size&&!G.T[x].cap),a=[...LAND[b]][0];Object.assign(G.T[a],{o:0,u:{...none(),...u},d:none()});Object.assign(G.T[b],{o:1,u:{...none(),...d},d:none()});G.T[b].b.walls=w;return march(G,a,b,{...none(),...u})};
const t=(u,d,w,win,i,tk)=>{const e=fight(u,d,w),ok=e.win===win&&e.left.i===i&&e.left.t===tk;console.log(ok?'ok ':'BAD',JSON.stringify(u),'against',JSON.stringify(d),'walls',w,'->',e.at,e.df,'left',JSON.stringify(e.left));if(!ok)process.exitCode=1};
t({i:3,t:4},{i:1},0,1,3,4); // Zé's battle: nothing is lost
t({i:3},{i:1},0,1,3,0);t({i:2},{i:1},0,1,1,0);t({i:10},{i:3},0,1,8,0);t({i:4,t:2},{i:5},1,1,0,1); // the example in the design doc
t({i:1},{i:6},0,0,6,0);t({i:8},{i:6},0,0,2,0);
