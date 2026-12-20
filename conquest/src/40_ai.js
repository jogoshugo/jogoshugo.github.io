// ---------- computer rivals ----------
// distance (in links) from each of my countries to the nearest country that isn't mine
function frontDist(pid){
  const d={},q=[];
  for(const id of owned(pid))if(NB[id].some(l=>G.terr[l.to].owner!==pid)){d[id]=0;q.push(id)}
  while(q.length){const id=q.shift();for(const l of NB[id]){if(G.terr[l.to].owner===pid&&d[l.to]===undefined){d[l.to]=d[id]+1;q.push(l.to)}}}
  return d;
}
// enemy strength next to a country
const threat=(pid,id)=>NB[id].reduce((s,l)=>{const t=G.terr[l.to];return t.owner>=0&&t.owner!==pid?s+t.troops:s},0);
function aiThink(p){
  const P=PERSON[p.person],mine=owned(p.id);if(!mine.length)return;
  for(let k=0;k<3;k++)if(!aiBuy(p,P,mine))break;   // 1) spend gold (up to three buildings)
  aiAttack(p,P,mine);                                // 2) attack the best target
  aiGather(p,mine);                                  // 3) bring troops to the front
}
function aiBuy(p,P,mine){
  const w=P.spend;let r=Math.random()*(w.recruit+w.defense+w.income),b='income';
  for(const k of ['recruit','defense','income']){r-=w[k];if(r<=0){b=k;break}}
  const byThreat=mine.slice().sort((a,c)=>threat(p.id,c)*(isCapital(c)?2:1)-threat(p.id,a)*(isCapital(a)?2:1));
  let where;
  if(b==='defense')where=byThreat.find(id=>upCost(id,b)<Infinity);
  else if(b==='recruit')where=(hasCapital(p)&&Math.random()<0.5&&upCost(p.capital,b)<Infinity)?p.capital:byThreat.find(id=>upCost(id,b)<Infinity);
  else where=byThreat.slice().reverse().find(id=>upCost(id,b)<Infinity);
  const reserve=b==='defense'?0:10;
  if(where&&p.gold>=upCost(where,b)+reserve)return upgrade(p.id,where,b);
  return false;
}
function aiAttack(p,P,mine){
  const incoming={};for(const a of G.armies)if(a.owner===p.id)incoming[a.to]=(incoming[a.to]||0)+a.n;
  let best=null;
  for(const from of mine){
    const t=G.terr[from];const avail=Math.floor(t.troops)-1-(from===p.capital?Math.ceil(threat(p.id,from)*0.5):0);if(avail<2)continue;
    for(const l of NB[from]){
      const dt=G.terr[l.to];if(dt.owner===p.id||stormed(from,l.to)||truceBlocks(p.id,l.to))continue;
      const need=defencePower(l.to)*P.attackRatio+1.5+(dt.owner>=0?troopRate(l.to)*3:0)-(incoming[l.to]||0);
      if(need>avail)continue;
      const c=CONT_OF[l.to];const contLeft=CONT_IDS[c].filter(x=>G.terr[x].owner!==p.id).length;
      let score=(dt.owner>=0?P.preferPlayers:1)*(1+2/contLeft)*(isCapital(l.to)?2:1)*(1+dt.lv.income*0.3)/(need+3);
      if(dt.owner>=0&&G.players[dt.owner].human&&G.diff==='easy')score*=0.6;
      if(!best||score>best.score)best={from,to:l.to,score,n:Math.max(Math.ceil(need),Math.floor(avail*P.sendPct))};
    }
  }
  if(best)sendArmy(p.id,best.from,best.to,best.n);
}
function aiGather(p,mine){
  const fd=frontDist(p.id);
  const inner=mine.filter(id=>fd[id]>0&&G.terr[id].troops>=5);
  if(!inner.length)return;
  const from=inner.sort((a,c)=>G.terr[c].troops-G.terr[a].troops)[0];
  const to=NB[from].filter(l=>G.terr[l.to].owner===p.id&&!stormed(from,l.to)).sort((a,c)=>(fd[a.to]??99)-(fd[c.to]??99))[0];
  if(to)sendArmy(p.id,from,to.to,G.terr[from].troops-1);
}
