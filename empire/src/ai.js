// How the computer rivals play. Each turn is a list of orders worked out one at a time: aiTurn yields what happened after every order, so that the page can show it.
// They only use what a player in their place could see: their own land and the land next to it.
import {IDS,LAND,SEA,NB,CONT,contOf,DIFF,BCOST,BUILD,UNITS,TECH,MOUNTAIN,rnd,has,owned,fresh,spare,count,none,reach,range,truce,attackOf,defenceOf,march,scoutGo,build,recruit,whyBuild,whyRecruit,research,look,cargo,ships,bySea,crossing,coastal,CARGO,flights,planes,fly} from './rules.js';
import {aiTalk} from './diplomacy.js';
import {OF,ready,power,whyPower,check} from './extras.js';

export const KINDS={
  aggro:{ratio:1.0,player:1.7,eco:.30,walls:.3,tech:['army','eco','army','army','eco','know']},
  turtle:{ratio:1.5,player:.7,eco:.50,walls:1.8,tech:['know','eco','army','know','army','eco']},
  greedy:{ratio:1.2,player:.6,eco:.62,walls:.6,tech:['eco','army','eco','know','army','eco']},
  clever:{ratio:1.15,player:1,eco:.45,walls:.8,tech:['army','know','army','eco','know','army']}};

// steps from each own territory to the nearest foreign one, and what stands next door
function fronts(G,p,mine){const d={},q=[];for(const id of mine)if([...NB[id]].some(n=>G.T[n].o!==p)){d[id]=0;q.push(id)}while(q.length){const a=q.shift();for(const b of LAND[a])if(G.T[b].o===p&&d[b]===undefined){d[b]=d[a]+1;q.push(b)}}return d}
const threat=(G,p,id)=>{let s=0;for(const n of LAND[id]){const t=G.T[n];if(t.o>=0&&t.o!==p)s+=attackOf(G.P[t.o],t.u)}for(const n of SEA[id]){const t=G.T[n];if(t.o>=0&&t.o!==p)s+=attackOf(G.P[t.o],t.u)*.5}return s};
function worth(G,p,b,K,D){const t=G.T[b],c=contOf(b),left=CONT[c].filter(x=>G.T[x].o!==p).length;let w=1+1.6/left+(t.site?1.1:0)+(t.cap?2.2:0)+(t.b.market+t.b.lab+t.b.factory)*.25;if(t.o>=0){w*=K.player;const q=G.P[t.o];if(q.human)w*=D.human;if(G.war[p]?.on===t.o)w*=q.human?3:4;const n=owned(G,t.o).length;if(n>=14)w*=1+(n-13)*.12;if(n<=2)w*=1.4}return w}

function best(G,p,K,D,hits){let top=null;for(const a of owned(G,p)){const f=spare(G,a);if(count(f)<1)continue;const P=G.P[p],R={};for(const k of['i','a','t'])if(f[k])R[k]=reach(G,a,p,range(P,k));const goals=new Set(Object.values(R).flatMap(r=>Object.keys(r)));
    for(const b of goals){const t=G.T[b];if(t.o===p||truce(G,p,t.o)||(hits<1&&t.o>=0&&G.P[t.o].human))continue;const u=none();for(const k in R)if(R[k][b])u[k]=f[k];if(count(u)<1)continue;const sea=bySea(a,b);let w=0,go=u,esc=0;if(sea){let left=cargo(G,a);for(const k of['t','a','i']){u[k]=Math.min(u[k],left);left-=u[k]}if(count(u)<1)continue;w=Math.min(ships(G,a),t.w+(t.b.walls?1:0));const c=crossing(G,b,{...u,w});go=c.u;esc=c.esc}
      const at=attackOf(P,go),df=defenceOf(G,b,go.a+esc),need=t.o<0?df+.5:df*Math.max(1.02,K.ratio*D.ratio*.85)+(sea?4:1);if(at<need)continue;if(G.sea.some(s=>s.p===p&&s.b===b))continue;
      const hold=threat(G,p,a),stay=G.T[a].u.i*3;if(t.o<0||G.T[a].cap){const rest=count(G.T[a].u)-count(u);if(hold>rest*3*1.6&&G.round>5&&G.T[a].cap)continue}
      const s=worth(G,p,b,K,D)*(sea?.6:1)/(2+df*.55+hold*.04)*(.9+.2*rnd(G));if(!top||s>top.s)top={s,a,b,u:{...u,w},df,need,sunk:count(u)-count(go)}}}
  if(!top)return null;
  // against free land send only what is needed, the rest goes on elsewhere
  if(G.T[top.b].o<0&&!top.sunk){const u={...none(),w:top.u.w},P=G.P[p];for(const k of['t','i','a'])while(u[k]<top.u[k]&&attackOf(P,u)<=top.df+2)u[k]++;top.u=u}return top}

export function*aiTurn(G,p){const P=G.P[p],K=KINDS[P.kind]||KINDS.clever,D=DIFF[G.diff];
  if(!P.branch){const n={army:0,eco:0,know:0};for(const b of K.tech.concat(['army','eco','know','army','eco','know'])){n[b]++;if(P.tech[b]<n[b]&&P.tech[b]<3){P.branch=b;break}}research(G,p)}
  yield*aiTalk(G,p);
  for(const s of G.S.filter(s=>s.o===p)){const r=Object.keys(reach(G,s.at,p,range(P,'s'),true)),kn=new Set(P.known);let b=null,m=0;for(const id of r){const n=[...NB[id]].filter(x=>!kn.has(x)).length+rnd(G)*.5;if(n>m){m=n;b=id}}if(b)scoutGo(G,s,b)}
  P.cmd??=OF[P.kind]||'spy';let hits=Math.floor(D.hits+rnd(G));const soft=id=>{const o=G.T[id].o;return o>=0&&G.P[o].human&&hits<1};
  if(ready(G,p)){const e=early(G,p,soft);if(e){yield e}}
  yield*raids(G,p,soft);
  const attack=function*(){for(let k=0;k<14&&!G.over;k++){const m=best(G,p,K,D,hits);if(!m)break;const o=G.T[m.b].o;if(o>=0&&G.P[o].human)hits--;const ev=march(G,m.a,m.b,m.u);if(!ev)break;look(G,p);yield ev}};yield*attack();
  // a general sends the biggest army that has already fought on again
  if(!G.over&&P.cmd==='general'&&ready(G,p)){let a=null,n=5;for(const id of owned(G,p)){const c=count(G.T[id].d);if(c>n&&[...NB[id]].some(x=>G.T[x].o>=0&&G.T[x].o!==p&&!truce(G,p,G.T[x].o)&&!soft(x))){n=c;a=id}}if(a){const e=power(G,p,a);if(e){yield e;yield*attack()}}}
  if(G.over)return;
  // bring the rest to the front, to one place at a time so that armies grow big enough
  const mine=owned(G,p),fd=fronts(G,p,mine);let hot=null,hs=-1;
  for(const id of mine){if(fd[id]!==0)continue;let s=0;for(const n of NB[id]){const t=G.T[n];if(t.o===p||(truce(G,p,t.o)&&G.round<4))continue;if(!LAND[id].has(n)&&!G.T[id].b.port)continue;s=Math.max(s,worth(G,p,n,K,D)*(LAND[id].has(n)?1:.6)/(3+defenceOf(G,n)*.12))}s+=attackOf(P,G.T[id].u)*.012+threat(G,p,id)*.006;if(s>hs){hs=s;hot=id}}
  if(hot){const d={[hot]:0},q=[hot];while(q.length){const a=q.shift();for(const b of LAND[a])if(G.T[b].o===p&&d[b]===undefined){d[b]=d[a]+1;q.push(b)}}
    for(const a of mine.filter(a=>d[a]>0).sort((x,y)=>d[y]-d[x])){const f=spare(G,a);if(!count(f))continue;const danger=threat(G,p,a);if(danger>0&&G.round>4){const keep=Math.ceil(danger*(K.walls>1?.6:.3)/3);f.i=Math.max(0,f.i-keep)}if(!count(f))continue;
      for(const k of['t','a','i']){if(!f[k])continue;const u=none();u[k]=f[k];const r=reach(G,a,p,range(P,k));let b=null;for(const id in r)if(G.T[id].o===p&&!r[id].sea&&d[id]!==undefined&&d[id]<d[a]&&(b===null||d[id]<d[b]))b=id;if(b){const ev=march(G,a,b,u);if(ev)yield ev}}}}
  spend(G,p,K,mine,fd,hot);
  if(P.cmd==='guardian'&&ready(G,p)&&G.round>G.truce){const l=mine.map(id=>({id,x:threat(G,p,id)-defenceOf(G,id)})).filter(q=>q.x>0&&count(G.T[q.id].u)>1).sort((a,b)=>b.x-a.x);if(l.length){const e=power(G,p,l[0].id);if(e)yield e}}
  const m=check(G,p);if(m)yield{kind:'mission',p,m}}

// powers that are used before the fighting: gold as soon as it is there, sabotage where the strongest army stands next door
function early(G,p,soft){const P=G.P[p];if(P.cmd==='banker')return power(G,p);if(P.cmd!=='spy')return null;let top=null,m=14;for(const id of owned(G,p))for(const n of NB[id]){if(whyPower(G,p,n)||soft(n))continue;const s=attackOf(G.P[G.T[n].o],G.T[n].u)+G.T[n].b.walls*5;if(s>m){m=s;top=n}}return top&&power(G,p,top)}
// bombers go where they destroy the most, next to land of their own if they can
function*raids(G,p,soft){for(const a of owned(G,p)){const n=planes(G,a);if(!n)continue;let top=null,m=0;const seen=new Set(G.P[p].known);for(const b in flights(a)){const t=G.T[b];if(t.o===p||t.o<0||!seen.has(b)||truce(G,p,t.o)||soft(b))continue;const down=Math.min(n,t.b.flak+t.f),x=Math.min(count(t.u),n-down);if(x<1||x<down)continue;const s=x-down*.7+([...LAND[b]].some(q=>G.T[q].o===p)?1.5:0)+rnd(G)*.3;if(s>m){m=s;top=b}}if(top){const e=fly(G,a,top,n);if(e)yield e}}}

function spend(G,p,K,mine,fd,hot){const P=G.P[p],near=mine.slice().sort((a,b)=>threat(G,p,b)*(G.T[b].cap?2:1)-threat(G,p,a)*(G.T[a].cap?2:1));
  // first of all hold what is about to fall
  for(const id of near.slice(0,4)){const th=threat(G,p,id);if(G.round<=4||!th)break;while(defenceOf(G,id)<th*.9&&recruit(G,id,'i'));if(K.walls>.5&&defenceOf(G,id)<th*1.1&&P.gold>=BCOST[G.T[id].b.walls]&&rnd(G)<K.walls*.5)build(G,id,'walls')}
  let eco=P.gold*(G.round<9?Math.min(.75,K.eco+.15):K.eco);const safe=mine.slice().sort((a,b)=>threat(G,p,a)-threat(G,p,b));const tr=has(P,'trade')?1.3:1;
  if(has(P,'engines')&&hot){const n=mine.filter(id=>G.T[id].b.factory).length,want=Math.min(3,1+Math.floor(mine.length/6));const c=mine.filter(id=>(fd[id]??9)<=1&&!whyBuild(G,id,'factory')).sort((a,b)=>(G.T[b].b.factory-G.T[a].b.factory)||((fd[a]??9)-(fd[b]??9)));const oil=P.oil+mine.filter(id=>G.T[id].site==='oil').length*2;if(c.length&&oil>0&&(n<want||(P.oil>4&&rnd(G)<.5)))build(G,c[0],'factory')}
  // a port where there is something worth taking across the water, sooner when there is little left to take on land
  const over=id=>[...SEA[id]].filter(n=>!LAND[id].has(n)&&G.T[n].o!==p&&!truce(G,p,G.T[n].o)).length,ports=mine.filter(id=>G.T[id].b.port&&over(id)).length,land=mine.some(id=>[...LAND[id]].some(n=>G.T[n].o!==p&&!truce(G,p,G.T[n].o)));
  if(ports<1+Math.floor(mine.length/7)&&rnd(G)<(land?.4:.9)*(G.round<4?.4:1)){const c=mine.filter(id=>over(id)&&!whyBuild(G,id,'port')&&!G.T[id].b.port).sort((a,b)=>over(b)+(b===hot?1:0)-over(a)-(a===hot?1:0));if(c.length)build(G,c[0],'port')}
  // a bigger port when the army waiting there does not fit
  if(hot&&G.T[hot].b.port&&over(hot)&&count(G.T[hot].u)>CARGO*G.T[hot].b.port+2&&P.gold>90)build(G,hot,'port');
  // one airfield behind the front, and a few planes once the tanks are paid for
  if(has(P,'engines')&&hot&&mine.length>=6&&P.gold>60&&mine.filter(id=>G.T[id].b.airfield).length<1+Math.floor(mine.length/12)&&rnd(G)<.35){const c=mine.filter(id=>(fd[id]??9)<=1&&!G.T[id].b.airfield&&!whyBuild(G,id,'airfield')).sort((a,b)=>threat(G,p,a)-threat(G,p,b));if(c.length)build(G,c[0],'airfield')}
  for(const id of mine)if(G.T[id].b.airfield&&G.T[id].f<3&&P.oil>1&&P.gold>=45&&rnd(G)<.6)recruit(G,id,'f');
  // guns where enemy planes can reach a city that matters
  if(P.gold>=20&&rnd(G)<.5){const fly={};for(const id of IDS){const t=G.T[id];if(t.o>=0&&t.o!==p&&t.f&&!truce(G,p,t.o)&&P.known.includes(id))for(const b in flights(id))if(G.T[b].o===p)fly[b]=Math.max(fly[b]||0,t.f)}const c=Object.keys(fly).filter(id=>G.T[id].b.flak<Math.min(2,fly[id])&&!whyBuild(G,id,'flak')&&(G.T[id].cap||id===hot||count(G.T[id].u)>3)).sort((a,b)=>count(G.T[b].u)-count(G.T[a].u));if(c.length)build(G,c[0],'flak')}
  // warships guard the harbours that an enemy fleet or port can reach
  for(const id of mine)if(coastal(id)&&G.T[id].b.port&&P.gold>=30&&G.T[id].w<2&&[...SEA[id]].some(n=>{const t=G.T[n];return t.o>=0&&t.o!==p&&(t.b.port||t.w||t.b.walls>1)&&!truce(G,p,t.o)})&&rnd(G)<.35)recruit(G,id,'w');
  for(let k=0;k<5&&eco>=20;k++){let top=null;for(const id of safe)for(const b of['market','lab','barracks']){if(whyBuild(G,id,b))continue;const c=BCOST[G.T[id].b[b]];if(c>eco)continue;const gain=b==='market'?2*tr:b==='lab'?(P.kind==='turtle'||P.kind==='clever'?1.8:1.2)*(P.tech.army+P.tech.eco+P.tech.know>=9?0:1):(id===hot||G.T[id].cap?1.5:.2)*(P.gold>70?1.6:.6);const s=gain/c*(.9+rnd(G)*.2);if(!top||s>top.s)top={s,id,b,c}}if(!top||!build(G,top.id,top.b))break;eco-=top.c}
  for(const id of mine.filter(id=>G.T[id].b.factory).sort((a,b)=>(fd[a]??9)-(fd[b]??9))){while(!whyRecruit(G,id,'t')&&recruit(G,id,'t'));if(rnd(G)<.5)recruit(G,id,'a')}
  const where=[hot,...mine.filter(id=>id!==hot&&fd[id]!==undefined).sort((a,b)=>fd[a]-fd[b]||threat(G,p,b)-threat(G,p,a))].filter(Boolean);for(const id of where)while(P.gold>=10+(eco>0?0:0)&&recruit(G,id,'i'));
  if(G.round<12&&P.gold>=10&&G.S.filter(s=>s.o===p).length<1&&hot)recruit(G,hot,'s')}
