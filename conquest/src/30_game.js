// ---------- the game state and its rules ----------
let G=null;
function newGame(opt){
  // opt: {humans:[{name,color}], ais:n, diff, fog, }
  const players=[];
  const used=new Set();
  opt.humans.forEach((h,i)=>{players.push({id:players.length,name:h.name,color:h.color,human:true,gold:ECON.startGold,alive:true,sendPct:0.5,seat:i});used.add(h.color)});
  const names=shuffle(AI_NAMES.slice()),persons=shuffle(Object.keys(PERSON));
  for(let i=0;i<opt.ais;i++){
    let c=0;while(used.has(c))c++;used.add(c);
    players.push({id:players.length,name:names[i],color:c,human:false,person:i<persons.length?persons[i]:pick(persons),gold:ECON.startGold,alive:true,sendPct:0.7,think:rnd(1,3)});
  }
  useMap(MAP_FOR(players.length));
  const terr={};
  for(const id of IDS){const a=TER[id].a;terr[id]={owner:-1,troops:Math.round(Math.min(14,3+Math.sqrt(a)/18+rnd(0,3))),lv:{income:0,recruit:0,defense:0},rush:0}}
  // capitals: spread players over different continents, on reasonably big countries
  const conts=shuffle(Object.keys(CONTS));
  const taken=new Set();
  players.forEach((p,i)=>{
    const c=conts[i%conts.length];
    const land=id=>NB[id].some(l=>!l.sea);
    let opts=CONT_IDS[c].filter(id=>land(id)&&!taken.has(id)&&!NB[id].some(l=>taken.has(l.to))&&TER[id].a>(MAP==='s'?1200:500));
    if(!opts.length)opts=IDS.filter(id=>land(id)&&!taken.has(id)&&!NB[id].some(l=>taken.has(l.to)));
    if(!opts.length)opts=IDS.filter(id=>land(id)&&!taken.has(id));
    const id=pick(opts);taken.add(id);
    p.capital=id;Object.assign(terr[id],{owner:p.id,troops:ECON.startTroops});
  });
  G={v:2,map:MAP,t:0,speed:1,paused:false,diff:opt.diff,fog:opt.fog,players,terr,armies:[],storms:{},nextEvent:DIFFS[opt.diff].truce+rnd(20,40),truce:DIFFS[opt.diff].truce,over:false,winner:-1,aid:1,stats:{}};
  for(const p of players)G.stats[p.id]={captured:0,lost:0,sent:0,peak:1};
  return G;
}
const owned=pid=>IDS.filter(id=>G.terr[id].owner===pid);
const isCapital=id=>{const o=G.terr[id].owner;return o>=0&&G.players[o].capital===id};
const capitalOf=id=>G.players.find(p=>p.capital===id); // whose capital this is (even if lost)
const hasCapital=p=>G.terr[p.capital].owner===p.id;
function defenceMult(id){const t=G.terr[id];return 1+t.lv.defense*ECON.defPerLvl+(isCapital(id)?ECON.capitalDef:0)}
const defencePower=id=>G.terr[id].troops*defenceMult(id);
function contOwner(c){if(!CONT_IDS[c])return -1;const o=G.terr[CONT_IDS[c][0]].owner;if(o<0)return -1;return CONT_IDS[c].every(id=>G.terr[id].owner===o)?o:-1}
const diffOf=p=>p.human?{gold:1,troops:1}:DIFFS[G.diff];
function goldRate(p){
  let g=0;
  for(const id of IDS){const t=G.terr[id];if(t.owner!==p.id)continue;g+=(ECON.goldBase+t.lv.income*ECON.goldPerLvl)*(t.rush>0?3:1)}
  if(hasCapital(p))g+=ECON.capitalGold;
  for(const c in CONT_IDS)if(contOwner(c)===p.id)g+=contBonus(c);
  if(!hasCapital(p))g*=ECON.lostCapitalFactor;
  return g*diffOf(p).gold;
}
function troopRate(id){
  const t=G.terr[id];if(t.owner<0)return 0;
  return (ECON.troopBase+t.lv.recruit*ECON.troopPerLvl+(isCapital(id)?ECON.capitalTroops:0))*diffOf(G.players[t.owner]).troops;
}
const upCost=(id,b)=>{const l=G.terr[id].lv[b];return l>=BUILD[b].max?Infinity:BUILD[b].cost[l]};
function upgrade(pid,id,b){
  const p=G.players[pid],t=G.terr[id],c=upCost(id,b);
  if(t.owner!==pid||p.gold<c)return false;
  p.gold-=c;t.lv[b]++;FX.upgrade(id,b,pid);return true;
}
const stormed=(a,b)=>G.storms[linkKey(a,b)]>0;
// at the start nobody may attack another player, only free land
const inTruce=()=>(G.truce||0)>G.t;
const truceBlocks=(pid,to)=>inTruce()&&G.terr[to].owner>=0&&G.terr[to].owner!==pid;
// send troops along a link. n = how many (one always stays home)
function sendArmy(pid,from,to,n,via){
  const t=G.terr[from];const l=linkOf(from,to);
  if(!l||t.owner!==pid||stormed(from,to)||truceBlocks(pid,to))return false;
  n=Math.min(Math.floor(n),Math.floor(t.troops)-1);if(n<1)return false;
  t.troops-=n;
  const segs=linkPath(from,to);
  const dur=pathLen(segs)/ECON.armySpeed/(l.sea?ECON.seaSlow:1);
  G.armies.push(newArmy(pid,from,to,n,via));
  G.stats[pid].sent+=n;if(!via)FX.send(pid,from,to,n);return true;
}
function newArmy(pid,from,to,n,via){
  const l=linkOf(from,to);const dur=pathLen(linkPath(from,to))/ECON.armySpeed/(l.sea?ECON.seaSlow:1);
  return {id:G.aid++,owner:pid,from,to,n,t:0,dur:Math.max(0.8,dur),sea:l.sea,via:via&&via.length?via:null};
}
// a fight: attackers against the troops in a country (walls and capitals make defenders count more)
function resolveBattle(a){
  const t=G.terr[a.to];
  if(t.owner===a.owner){
    // troops on a supply route keep walking through your own countries
    if(a.via){const nx=a.via[0];if(linkOf(a.to,nx)&&!stormed(a.to,nx)){G.armies.push(newArmy(a.owner,a.to,nx,a.n,a.via.slice(1)));return}}
    t.troops+=a.n;return}
  if(truceBlocks(a.owner,a.to)&&G.terr[a.from].owner===a.owner){G.terr[a.from].troops+=a.n;return}
  const mult=defenceMult(a.to),def=t.troops*mult;
  const old=t.owner;
  if(a.n>def){
    const was=isCapital(a.to)?old:-1;
    t.owner=a.owner;t.troops=a.n-def;t.rush=t.rush>0?t.rush:0;
    G.stats[a.owner].captured++;if(old>=0)G.stats[old].lost++;
    FX.capture(a.to,a.owner,old,was);
  }else{
    t.troops=Math.max(0,t.troops-a.n/mult);
    FX.repelled(a.to,a.owner,old);
  }
}
function step(dt){
  if(!G||G.over)return;
  const wasTruce=inTruce();G.t+=dt;if(wasTruce&&!inTruce())FX.truceOver();
  for(const p of G.players)if(p.alive){p.rate=goldRate(p);p.gold+=p.rate*dt}
  for(const id of IDS){const t=G.terr[id];if(t.owner>=0)t.troops+=troopRate(id)*dt;if(t.rush>0)t.rush-=dt}
  for(const k in G.storms){G.storms[k]-=dt;if(G.storms[k]<=0)delete G.storms[k]}
  runRoutes(dt);
  for(const a of G.armies)a.t+=dt;
  clashes();
  const arrived=G.armies.filter(a=>a.t>=a.dur);
  if(arrived.length){G.armies=G.armies.filter(a=>a.t<a.dur);for(const a of arrived)resolveBattle(a)}
  G.nextEvent-=dt;if(G.nextEvent<=0){G.nextEvent=rnd(50,85);randomEvent()}
  for(const p of G.players)if(p.alive&&!p.human){p.think-=dt;if(p.think<=0){p.think=DIFFS[G.diff].think*rnd(0.7,1.3);aiThink(p)}}
  checkEnd();
}
function checkEnd(){
  for(const p of G.players){
    if(!p.alive)continue;
    const n=owned(p.id).length;G.stats[p.id].peak=Math.max(G.stats[p.id].peak,n);
    if(n===0&&!G.armies.some(a=>a.owner===p.id)){p.alive=false;FX.out(p)}
  }
  const alive=G.players.filter(p=>p.alive);
  if(alive.length<=1){G.over=true;G.winner=alive.length?alive[0].id:-1;FX.gameOver()}
  else if(!alive.some(p=>p.human)){G.over=true;G.winner=-1;FX.gameOver()}
}
// ---------- armies that meet on the way: they fight in the open, no walls, no capital bonus ----------
function clashes(){
  const arms=G.armies;
  for(let i=0;i<arms.length;i++){const a=arms[i];if(a.n<=0)continue;
    for(let j=i+1;j<arms.length;j++){const b=arms[j];if(b.n<=0||b.owner===a.owner)continue;
      if(a.from!==b.to||a.to!==b.from)continue;           // same link, opposite ways
      if(a.t/a.dur+b.t/b.dur<1)continue;                   // not met yet
      const where=pointOn(linkPath(a.from,a.to),Math.min(1,a.t/a.dur));
      const win=a.n>b.n?a:b.n>a.n?b:null,lose=win===a?b:a;
      const na=a.n,nb=b.n;
      if(win){win.n-=lose.n;lose.n=0}else{a.n=0;b.n=0}
      FX.clash(where,a,b,na,nb,win);
      if(a.n<=0)break;
    }}
  if(arms.some(a=>a.n<=0))G.armies=arms.filter(a=>a.n>0);
}
// ---------- supply routes: a country keeps sending its new troops to another of your countries ----------
const ROUTE_EVERY=5,ROUTE_KEEP=2;
// shortest way through your own countries (no stormy seas)
function ownPath(pid,from,to){
  const prev={[from]:null},q=[from];
  while(q.length){const id=q.shift();if(id===to)break;
    for(const l of NB[id])if(!(l.to in prev)&&G.terr[l.to].owner===pid&&!stormed(id,l.to)){prev[l.to]=id;q.push(l.to)}}
  if(!(to in prev))return null;
  const p=[];for(let x=to;x!==null;x=prev[x])p.unshift(x);return p;
}
function setRoute(pid,from,to){
  if(!G.routes)G.routes={};
  if(!to){delete G.routes[from];return true}
  if(from===to||G.terr[from].owner!==pid||G.terr[to].owner!==pid||!ownPath(pid,from,to))return false;
  G.routes[from]=to;return true;
}
function runRoutes(dt){
  if(!G.routes)return;
  G.routeT=(G.routeT||ROUTE_EVERY)-dt;if(G.routeT>0)return;G.routeT=ROUTE_EVERY;
  for(const from in G.routes){
    const to=G.routes[from],pid=G.terr[from].owner;
    if(pid<0||G.terr[to].owner!==pid){delete G.routes[from];if(isHuman(pid))FX.routeEnd(from);continue}
    const path=ownPath(pid,from,to);if(!path)continue; // blocked for now (storm or cut off): try again later
    const n=Math.floor(G.terr[from].troops)-ROUTE_KEEP;
    if(n>=1)sendArmy(pid,from,path[1],n,path.slice(2));
  }
}
// ---------- surprises ----------
function randomEvent(){
  const opts=[];
  const big=G.players.filter(p=>p.alive).map(p=>({p,n:owned(p.id).length})).sort((a,b)=>b.n-a.n)[0];
  // rebellion: the biggest empire, if it is stretched thin
  if(big&&big.n>=7){const weak=owned(big.p.id).filter(id=>!isCapital(id)&&G.terr[id].troops<6);if(weak.length)opts.push(['rebel',3])}
  opts.push(['rush',3],['volunteers',2]);
  if(LINKS.some(l=>l.sea&&!G.storms[linkKey(l.a,l.b)]))opts.push(['storm',2.5]);
  let r=Math.random()*opts.reduce((s,o)=>s+o[1],0),kind=opts[0][0];for(const o of opts){r-=o[1];if(r<=0){kind=o[0];break}}
  if(kind==='rebel'){
    const weak=owned(big.p.id).filter(id=>!isCapital(id)&&G.terr[id].troops<6).sort((a,b)=>G.terr[a].troops-G.terr[b].troops);
    const id=weak[0],t=G.terr[id];const old=t.owner;t.owner=-1;t.troops=Math.round(rnd(6,10));t.lv.defense=Math.max(0,t.lv.defense-1);
    G.stats[old].lost++;FX.event('rebel',id,old);
  }else if(kind==='rush'){
    const ids=IDS.filter(id=>G.terr[id].owner>=0);const id=ids.length?pick(ids):pick(IDS);G.terr[id].rush=30;FX.event('rush',id);
  }else if(kind==='volunteers'){
    const id=pick(IDS);G.terr[id].troops+=8;FX.event('volunteers',id);
  }else{
    const l=pick(LINKS.filter(l=>l.sea&&!G.storms[linkKey(l.a,l.b)]));G.storms[linkKey(l.a,l.b)]=40;FX.event('storm',l.a,l.b);
  }
}
// ---------- saving ----------
const SAVE_KEY='empireRushSave';
function saveGame(){if(G&&!G.over)try{LS.set(SAVE_KEY,JSON.stringify(G))}catch(e){}}
function loadGame(){try{const g=JSON.parse(LS.get(SAVE_KEY)||'null');if(g&&g.v===2&&g.terr&&g.players)return g}catch(e){}return null}
const clearSave=()=>LS.del(SAVE_KEY);
