// The rules of Empire. No graphics and no page in here: everything works on one plain object G that can be saved as JSON.
import W from '../world.json';

export const IDS=W.ids,CONT={};for(const id of IDS)(CONT[W.t[id].c]??=[]).push(id);
export const contOf=id=>W.t[id].c,contBonus=c=>Math.max(2,Math.round(CONT[c].length*.75));
export const LAND={},SEA={};for(const id of IDS){LAND[id]=new Set();SEA[id]=new Set()}
for(const[a,b]of W.adj){LAND[a].add(b);LAND[b].add(a)}for(const[a,b]of W.sea){SEA[a].add(b);SEA[b].add(a)}
export const NB={};for(const id of IDS)NB[id]=new Set([...LAND[id],...SEA[id]]);
export const MOUNTAIN=new Set(['per','mex','sca','bal','irn','kaz']);

export const UNITS={i:{gold:10,oil:0,att:2,def:3,move:1},a:{gold:20,oil:0,att:3,def:3,move:1},t:{gold:25,oil:1,att:7,def:5,move:2},s:{gold:10,oil:0,att:0,def:0,move:2},w:{gold:30,oil:0,att:0,def:0,move:1},f:{gold:40,oil:1,att:0,def:0,move:3}};
export const CARGO=6,SINK=2; // units one port level can send over the sea in a turn; units a warship sinks before they land
export const BUILD=['market','lab','barracks','factory','walls','port','airfield','flak'],BCOST=[20,40,60];
export const TECH={army:['engines','gunnery','elite'],eco:['trade','drilling','logistics'],know:['maps','universities','satellites']},TCOST=[10,20,35];
export const GOAL=.6,ORDER=['i','a','t']; // who takes the damage first
// gold: what rivals earn compared with a person. ratio: how sure they want to be before attacking. human: how much they like to go for a person.
// truce: rounds without attacks between players. hits: how many attacks on people one rival makes in a turn, on average (tests/novice.mjs shows what these numbers do to beginners)
export const DIFF={easy:{betray:0,gold:.5,ratio:1.7,human:.3,truce:12,hits:.3},normal:{betray:.6,gold:.65,ratio:1.45,human:.55,truce:10,hits:.6},hard:{betray:1.2,gold:.9,ratio:1.25,human:.9,truce:8,hits:1.5}};

// repeatable chance: the state of the generator is part of the saved game
export function rnd(G){G.seed=G.seed+0x6D2B79F5|0;let t=Math.imul(G.seed^G.seed>>>15,1|G.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pick=(G,a)=>a[Math.floor(rnd(G)*a.length)];
export const none=()=>({i:0,a:0,t:0}),count=u=>u.i+u.a+u.t;
export const has=(p,t)=>{for(const b in TECH){const k=TECH[b].indexOf(t);if(k>=0)return p.tech[b]>k}return false};
export const owned=(G,p)=>IDS.filter(id=>G.T[id].o===p);
export const fresh=(G,id)=>{const t=G.T[id];return{i:t.u.i-t.d.i,a:t.u.a-t.d.a,t:t.u.t-t.d.t}};
export const goalLands=()=>Math.ceil(IDS.length*GOAL);

function dist(from){const d={[from]:0},q=[from];while(q.length){const a=q.shift();for(const b of NB[a])if(d[b]===undefined){d[b]=d[a]+1;q.push(b)}}return d}
// players: [{n,c,human,kind}]
export function newGame({players,diff='normal',seed=Math.floor(Math.random()*2**31)}){
  const G={v:1,seed,diff,truce:DIFF[diff].truce,round:1,cur:0,T:{},P:[],S:[],sea:[],pact:{},mood:{},war:{},offers:[],over:null,next:1};
  const D={};for(const id of IDS)D[id]=dist(id);
  // capitals: on a continent with room around, as far from one another as the map allows
  const good=IDS.filter(id=>LAND[id].size>=2);let best=null;
  for(let k=0;k<400;k++){const c=[];while(c.length<players.length){const id=pick(G,good);if(!c.includes(id))c.push(id)}let m=99,sum=0;c.forEach((a,i)=>c.slice(i+1).forEach(b=>{m=Math.min(m,D[a][b]);sum+=Math.min(4,D[a][b])}));const s=m*100+sum+rnd(G);if(!best||s>best.s)best={s,c}}
  for(const id of IDS){const r=rnd(G);G.T[id]={o:-1,cap:0,b:{market:0,lab:0,barracks:0,factory:0,walls:0,port:0,airfield:0,flak:0},w:0,wd:0,f:0,fd:0,fort:0,frz:0,u:{i:r<.30?0:r<.72?1:r<.94?2:3,a:0,t:0},d:none(),r:{i:0,v:0,w:0,c:0,f:0},built:0,site:null}}
  players.forEach((p,i)=>{const cap=best.c[i];G.P.push({n:p.n,c:p.c,human:!!p.human,kind:p.kind||null,gold:40,oil:0,sci:0,tech:{army:0,eco:0,know:0},branch:null,cap,cmd:p.cmd||null,cool:6,mis:null,out:0,known:[],met:[],news:[],kills:0,lands:0});
    Object.assign(G.T[cap],{o:i,cap:1,u:{i:4,a:0,t:0}});G.S.push({id:G.next++,o:i,at:cap,d:0});for(const n of LAND[cap])if(G.T[n].u.i>1&&rnd(G)<.7)G.T[n].u.i=1});
  // sites at random, with an oil field and a mine never too far from anyone
  const free=()=>IDS.filter(id=>!G.T[id].cap&&!G.T[id].site);const near=kind=>{for(const p of G.P)if(!IDS.some(id=>G.T[id].site===kind&&D[p.cap][id]<=2)){const l=free().filter(id=>D[p.cap][id]<=2);if(l.length)G.T[pick(G,l)].site=kind}};
  near('oil');near('mine');const n={oil:7,mine:6,lab:5};for(const k in n)while(IDS.filter(id=>G.T[id].site===k).length<n[k]&&free().length)G.T[pick(G,free())].site=k;
  G.P.forEach((p,i)=>look(G,i));return G}
// a game saved by an older version gets what was added since
export function upgrade(G){for(const k of['pact','mood','war'])G[k]??={};G.offers??=[];for(const id of IDS){const t=G.T[id];t.b.port??=0;t.b.airfield??=0;t.b.flak??=0;for(const k of['w','wd','f','fd','fort','frz'])t[k]??=0;t.r={i:0,v:0,w:0,c:0,f:0,...t.r}}for(const p of G.P){p.cmd??=null;p.cool??=Math.max(6,G.round);p.mis??=null}for(const p of G.P)p.met??=G.P.map((_,i)=>i).filter(i=>IDS.some(id=>G.T[id].o===i&&p.known.includes(id)&&G.P[i]!==p));return G}

// ---- what a player sees
export function sight(G,p){const v=new Set();const eye=id=>{v.add(id);for(const n of NB[id])v.add(n)};for(const id of IDS)if(G.T[id].o===p)eye(id);for(const s of G.S)if(s.o===p)eye(s.at);if(has(G.P[p],'satellites'))for(const id of G.P[p].known)v.add(id);return v}
export function look(G,p){const v=sight(G,p),k=new Set([...G.P[p].known,...v]);G.P[p].known=[...k];for(const id of v){const o=G.T[id].o;if(o>=0&&o!==p&&!G.P[p].met.includes(o))G.P[p].met.push(o)}return v}

// ---- money
// the same by source, for the city menu: [what, amount]
export function sources(G,id){const t=G.T[id],p=G.P[t.o],q=landIncome(G,id),m=t.b.market*(2+(p&&has(p,'trade')?1:0)),l=t.b.lab*(1+(p&&has(p,'universities')?1:0)),f=a=>a.filter(x=>x[1]);
  return{gold:[q.gold,f([['land',2],['capital',t.cap?5:0],['mine',t.site==='mine'?4:0],['market',m]])],oil:[q.oil,f([['oil',q.oil]])],sci:[q.sci,f([['capital',t.cap?2:0],['site',t.site==='lab'?2:0],['lab',l]])]}}
export function landIncome(G,id){const t=G.T[id],p=G.P[t.o];const r={gold:2+t.b.market*(2+(p&&has(p,'trade')?1:0)),oil:0,sci:t.b.lab*(1+(p&&has(p,'universities')?1:0))};if(t.cap){r.gold+=5;r.sci+=2}if(t.site==='mine')r.gold+=4;if(t.site==='oil')r.oil+=p&&has(p,'drilling')?2:1;if(t.site==='lab')r.sci+=2;return r}
export function income(G,p){const r={gold:0,oil:0,sci:0};for(const id of IDS)if(G.T[id].o===p){const q=landIncome(G,id);r.gold+=q.gold;r.oil+=q.oil;r.sci+=q.sci}for(const c in CONT)if(CONT[c].every(id=>G.T[id].o===p))r.gold+=contBonus(c);if(!G.P[p].human)r.gold=Math.round(r.gold*DIFF[G.diff].gold);return r}

// ---- building and recruiting. each returns null when allowed, or the reason why not
export const coastal=id=>SEA[id].size>0;
export function whyBuild(G,id,b){const t=G.T[id],p=G.P[t.o];if(b==='port'&&!coastal(id))return'coast';if((b==='factory'||b==='airfield')&&!has(p,'engines'))return'engines';if(t.b[b]>=3)return'max';if(t.built)return'built';if(p.gold<BCOST[t.b[b]])return'gold';return null}
export function build(G,id,b){if(whyBuild(G,id,b))return false;const t=G.T[id];G.P[t.o].gold-=BCOST[t.b[b]];t.b[b]++;t.built=1;return true}
export const room=(G,id,k)=>{const t=G.T[id];return k==='w'?t.b.port-t.r.w:k==='f'?t.b.airfield-t.r.f:k==='i'||k==='s'?2+2*t.b.barracks-t.r.i:t.b.factory-t.r.v};
export function whyRecruit(G,id,k){const t=G.T[id],p=G.P[t.o],u=UNITS[k];if(k==='t'&&!has(p,'engines'))return'engines';if(k==='a'&&!has(p,'gunnery'))return'gunnery';if((k==='t'||k==='a')&&!t.b.factory)return'factory';if(k==='w'&&!t.b.port)return'port';if(k==='f'&&!t.b.airfield)return'airfield';if(room(G,id,k)<1)return'room';if(p.gold<u.gold)return'gold';if(p.oil<u.oil)return'oil';return null}
export function recruit(G,id,k){if(whyRecruit(G,id,k))return false;const t=G.T[id],p=G.P[t.o];p.gold-=UNITS[k].gold;p.oil-=UNITS[k].oil;t.r[k==='w'||k==='f'?k:k==='i'||k==='s'?'i':'v']++;if(k==='w'){t.w++;t.wd++;return true}if(k==='f'){t.f++;t.fd++;return true}if(k==='s')G.S.push({id:G.next++,o:t.o,at:id,d:1});else{t.u[k]++;t.d[k]++}return true}

// ---- research
export function research(G,p){const P=G.P[p],done=[];while(P.branch&&P.tech[P.branch]<3&&P.sci>=TCOST[P.tech[P.branch]]){P.sci-=TCOST[P.tech[P.branch]];done.push(TECH[P.branch][P.tech[P.branch]]);P.tech[P.branch]++;if(P.tech[P.branch]>=3)P.branch=null}return done}

// ---- marching. reach: territory -> {d: steps, sea: last step crosses water}
export const range=(p,k)=>UNITS[k].move+(k==='s'&&has(p,'maps')?1:0)+(has(p,'logistics')?1:0);
export function reach(G,from,p,max,scout){const out={},q=[[from,0]],seen=new Set([from]);while(q.length){const[a,d]=q.shift();if(d>=max)continue;for(const b of NB[a]){if(seen.has(b))continue;const o=G.T[b].o,sea=SEA[a].has(b);if(sea&&(d>0||(!scout&&!G.T[from].b.port)))continue;if(scout&&o!==p&&o!==-1)continue;seen.add(b);out[b]={d:d+1,sea};if(!sea&&(o===p||(scout&&o===-1)))q.push([b,d+1])}}return out}
export const truce=(G,a,b)=>a>=0&&b>=0&&a!==b&&(G.round<=truceEnd(G)||pactLeft(G,a,b)>0);
// agreements between two players: the last round in which they hold
const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
export const pactLeft=(G,a,b)=>Math.max(0,(G.pact[key(a,b)]||0)-G.round+1);
export function setPact(G,a,b,rounds){if(rounds)G.pact[key(a,b)]=G.round+rounds-1;else delete G.pact[key(a,b)]}
export const truceEnd=G=>G.truce??6; // games saved before this was a setting had 6 rounds
// whatever has not acted yet may leave, even if that empties the place
export const sendable=fresh;
// the same, but with one unit left on guard: how the rivals play, and what the order panel suggests
export function spare(G,id){const f=fresh(G,id);if(count(f)>=count(G.T[id].u)){if(f.i)f.i--;else if(f.a)f.a--;else if(f.t)f.t--}return f}
// what a port can still send over the sea this turn, and the ships of a place that have not moved yet
export const cargo=(G,id)=>CARGO*G.T[id].b.port-G.T[id].r.c;
export const ships=(G,id)=>G.T[id].w-G.T[id].wd;
export const bySea=(a,b)=>SEA[a].has(b)&&!LAND[a].has(b);
// u may carry w, a number of warships
export function whyMarch(G,a,b,u){const t=G.T[a],p=t.o,f=fresh(G,a),n=count(u),w=u.w||0;if(n+w<1)return'none';for(const k of ORDER)if(u[k]>f[k])return'acted';if(w>ships(G,a))return'acted';if(truce(G,p,G.T[b].o))return'truce';const sea=bySea(a,b);if(w&&!sea)return'shore';if(sea&&n){if(!t.b.port)return'port';if(n>cargo(G,a))return'cargo'}for(const k of ORDER)if(u[k]&&!reach(G,a,p,range(G.P[p],k))[b])return'far';return null}

export const attackOf=(P,u)=>u.i*(P&&has(P,'elite')?3:2)+u.a*3+u.t*7;
// what happens to an army on the water. warships sink each other one for one; every enemy ship left over sinks SINK units, every escort left over opens a wall like artillery does
export function crossing(G,b,u){const e=u.w||0,d=G.T[b].w,gone=Math.min(e,d),left=d-gone;let n=left*SINK;const v={i:u.i,a:u.a,t:u.t},sunk=none();for(const k of ORDER){const x=Math.min(v[k],n);v[k]-=x;sunk[k]=x;n-=x}return{u:v,esc:e-gone,gone,left,sunk}}
export function defenceOf(G,id,guns=0){const t=G.T[id];const s=t.u.i*3+t.u.a*3+t.u.t*5,m=1+.25*Math.max(0,t.b.walls-guns)+(MOUNTAIN.has(id)?.25:0)+(t.fort?.5:0);return Math.ceil(s*m-1e-9)}
// the winner pays the loser's total, times loser / winner: a close fight costs nearly all of it, an army twice as strong pays half, one ten times as strong almost nothing
export const damage=(win,lose)=>win>0?lose*lose/win:0;
function hurt(u,dmg,val){const l={...u};for(const k of ORDER)while(l[k]&&dmg>=val[k]&&count(l)>1){l[k]--;dmg-=val[k]}return l}
const less=(a,b)=>({i:a.i-b.i,a:a.a-b.a,t:a.t-b.t});
// an army reaches a place it does not own (or reinforces its own). changes G and says what happened
function arrive(G,p,from,b,u,sea){const t=G.T[b],P=G.P[p];let guns=0,esc=u.w||0,c=null;
  if(sea&&t.o!==p){c=crossing(G,b,u);esc=c.esc;t.w=c.left;t.wd=Math.min(t.wd,t.w);guns=esc;const all=u;u=c.u;
    if(!count(u)){home(G,p,from,b,esc);const ev={kind:'sunk',p,a:from,b,u:{...all},was:t.o,gone:c.gone,sunk:c.sunk,left:c.left,esc};if(t.o>=0){G.P[t.o].kills+=count(c.sunk);if(c.gone||count(all))grudge(G,t.o,p,5)}return ev}}
  const ev={p,a:from,b,u:{...u},was:t.o,garrison:{...t.u}};
  if(c){ev.gone=c.gone;ev.sunk=c.sunk;ev.esc=esc}if(t.o===p){t.w+=esc;t.wd+=esc;for(const k of ORDER){t.u[k]+=u[k];t.d[k]+=u[k]}ev.kind='move';return ev}
  const at=attackOf(P,u),df=defenceOf(G,b,u.a+guns);ev.kind='battle';ev.at=at;ev.df=df;const D=t.o>=0?G.P[t.o]:null;
  if(at>df){const left=hurt(u,damage(at,df),{i:has(P,'elite')?3:2,a:3,t:7});ev.win=1;ev.left=left;ev.lost=less(u,left);P.kills+=count(t.u);P.lands++;if(D)D.kills+=count(ev.lost);const cap=t.cap;take(G,b,p,left);t.w=t.wd=esc;if(D)grudge(G,ev.was,p,12);if(D&&!owned(G,ev.was).length)fall(G,ev.was,p,ev);ev.cap=cap}
  else if(at===df&&df>0){ev.win=0;ev.tie=1;ev.left=none();ev.lost={...u};P.kills+=count(t.u);if(D)D.kills+=count(u);t.u=none();t.d=none()}
  else{const left=df>0?hurt(t.u,damage(df,at),{i:3,a:3,t:5}):{...t.u};ev.win=0;ev.left=left;ev.lost={...u};P.kills+=count(less(t.u,left));if(D)D.kills+=count(u);t.u=left;for(const k of ORDER)t.d[k]=Math.min(t.d[k],left[k])}
  if(!ev.win){home(G,p,from,b,esc);if(D)grudge(G,ev.was,p,6)}return ev}
// escorts of a landing that failed sail back, or are lost if there is nowhere to go
function home(G,p,from,b,n){if(!n)return;const q=G.T[from].o===p?from:[...SEA[b]].find(x=>G.T[x].o===p);if(q){G.T[q].w+=n;G.T[q].wd+=n}}
// how a player feels about another, -100 to 100, only kept for computer rivals
export function grudge(G,q,p,n){if(G.P[q].human)return;const m=G.mood[q]??={};m[p]=Math.max(-100,Math.min(100,(m[p]||0)-n))}
function take(G,b,p,u){const t=G.T[b];t.o=p;t.u={...u};t.d={...u};t.r={i:0,v:0,w:0,c:0,f:0};t.f=t.fd=t.fort=t.frz=0;t.built=1;t.b.walls=Math.max(0,t.b.walls-1);G.S=G.S.filter(s=>s.at!==b||s.o===p)}
function fall(G,q,by,ev){G.P[q].out=G.round;G.S=G.S.filter(s=>s.o!==q);G.sea=G.sea.filter(s=>s.p!==q);G.offers=G.offers.filter(o=>o.from!==q&&o.to!==q);ev.out=q;const l=G.P.filter(p=>!p.out);if(l.length===1)G.over={p:by,how:'conquest'}}
export function march(G,a,b,u){if(whyMarch(G,a,b,u))return null;const t=G.T[a],p=t.o,sea=bySea(a,b);for(const k of ORDER)t.u[k]-=u[k];t.w-=u.w||0;if(sea)t.r.c+=count(u);
  if(sea){G.sea.push({p,a,b,u:{...u},r:G.round});return{kind:'sail',p,a,b,u:{...u}}}return note(G,arrive(G,p,a,b,u))}
export function scoutGo(G,s,b){const r=reach(G,s.at,s.o,range(G.P[s.o],'s'),true)[b];if(!r||s.d)return null;const a=s.at;s.at=b;s.d=1;look(G,s.o);return{kind:'scout',p:s.o,a,b}}
// ---- planes. they live in cities with an airfield and fly over anything, FLY territories far, there and back in one turn
export const FLY=3;
export function flights(a){const d={[a]:0},q=[a];while(q.length){const x=q.shift();if(d[x]<FLY)for(const n of NB[x])if(d[n]===undefined){d[n]=d[x]+1;q.push(n)}}delete d[a];return d}
export const planes=(G,id)=>G.T[id].f-G.T[id].fd;
export function whyFly(G,a,b,n){const p=G.T[a].o,t=G.T[b];if(n<1)return'none';if(n>planes(G,a))return'acted';if(!flights(a)[b])return'far';if(t.o===p)return t.b.airfield?null:'airfield';if(truce(G,p,t.o))return'truce';return null}
// to an own airfield: they move there. to anybody else's city: every level of anti-aircraft guns shoots one down, then planes guarding it take one each down with them, and each of the rest destroys a unit
export function fly(G,a,b,n){if(whyFly(G,a,b,n))return null;const s=G.T[a],t=G.T[b],p=s.o;if(t.o===p){s.f-=n;t.f+=n;t.fd+=n;return{kind:'rebase',p,a,b,n}}
  const shot=Math.min(n,t.b.flak),gone=Math.min(n-shot,t.f),hit=none();let x=n-shot-gone;for(const k of ORDER){hit[k]=Math.min(t.u[k],x);x-=hit[k]}
  s.f-=shot+gone;s.fd+=n-shot-gone;t.f-=gone;t.fd=Math.min(t.fd,t.f);for(const k of ORDER){t.u[k]-=hit[k];t.d[k]=Math.min(t.d[k],t.u[k])}G.P[p].kills+=count(hit);if(t.o>=0)grudge(G,t.o,p,6);
  return note(G,{kind:'raid',p,a,b,n,was:t.o,gone,shot,hit})}
// tell the people it concerns what happened while they were not looking
function note(G,ev){if(ev.kind==='battle'||ev.kind==='sunk'||ev.kind==='raid')G.P.forEach((P,q)=>{if(P.human&&q!==ev.p&&(ev.was===q||ev.out!==undefined))P.news.push({p:ev.p,b:ev.b,was:ev.was,win:ev.win,tie:ev.tie||0,out:ev.out??-1,cap:ev.cap||0,...(ev.kind==='raid'?{raid:count(ev.hit)}:{})})});return ev}

// ---- turns
export function beginTurn(G){const p=G.cur,P=G.P[p],mine=owned(G,p),out={arrivals:[],tech:[]};
  for(const id of mine){const t=G.T[id];t.d=t.frz?{...t.u}:none();t.wd=t.frz?t.w:0;t.fd=t.frz?t.f:0;t.fort=t.frz=0;t.r={i:0,v:0,w:0,c:0,f:0};t.built=0}for(const s of G.S)if(s.o===p)s.d=0;
  const inc=income(G,p);P.gold+=inc.gold;P.oil+=inc.oil;P.sci+=inc.sci;out.inc=inc;out.tech=research(G,p);
  if(owned(G,p).length>=goalLands())G.over={p,how:'domination'};return out}
// one ship of armies lands: call until null
export function land(G){const p=G.cur,i=G.sea.findIndex(s=>s.p===p&&s.r<G.round);if(i<0||G.over)return null;const s=G.sea.splice(i,1)[0];if(truce(G,p,G.T[s.b].o)){const home=G.T[s.a].o===p?s.a:owned(G,p)[0];return note(G,arrive(G,p,s.a,home,s.u))}const e=note(G,arrive(G,p,s.a,s.b,s.u,1));look(G,p);return e}
export function endTurn(G){do{G.cur++;if(G.cur>=G.P.length){G.cur=0;G.round++}}while(G.P[G.cur].out)}
