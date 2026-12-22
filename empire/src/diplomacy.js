// Talking to other players: truces, gifts, bribes and broken promises. Pure rules like rules.js, on the same plain object G.
import {IDS,NB,DIFF,ORDER,rnd,owned,count,truce,truceEnd,pactLeft,setPact,grudge} from './rules.js';

export const PACT=8,GIFT=20,WAR=5,BIG=15; // rounds of a truce, gold of a gift, rounds a bribe lasts, territories from which nobody signs with you any more
export const NATURE={aggro:-15,turtle:20,greedy:0,clever:5};   // how a personality feels about strangers
const FAITH={aggro:.07,turtle:0,greedy:.03,clever:.05};        // chance a turn to break a truce with somebody much weaker
export const mood=(G,q,p)=>Math.max(-100,Math.min(100,(NATURE[G.P[q].kind]||0)+(G.mood[q]?.[p]||0)));
export const power=(G,p)=>owned(G,p).reduce((s,id)=>{const u=G.T[id].u;return s+4+u.i*2.5+u.a*3+u.t*6},0);
export const touch=(G,a,b)=>IDS.some(id=>G.T[id].o===a&&[...NB[id]].some(n=>G.T[n].o===b));
export const alive=(G,p)=>!G.P[p].out;

// would rival q sign a truce with p, and for how much? {gold} or {no: reason}
export function truceDeal(G,q,p){const left=pactLeft(G,p,q);if(left>2)return{no:'have'};if(G.round<=truceEnd(G)-2)return{no:'early'};if(owned(G,p).length>=BIG)return{no:'big'};const m=mood(G,q,p);if(m<=-45)return{no:'angry'};
  const s=m+Math.max(-25,Math.min(35,(power(G,p)/Math.max(1,power(G,q))-1)*35));const gold=s>=8?0:Math.ceil((8-s)*(G.P[q].kind==='greedy'?.7:.9)/5)*5;return gold>60?{no:'strong'}:{gold}}
export function signTruce(G,q,p,gold=0){if(gold>G.P[p].gold)return false;G.P[p].gold-=gold;G.P[q].gold+=gold;setPact(G,p,q,PACT);grudge(G,q,p,-6);G.war[q]?.on===p&&delete G.war[q];G.war[p]?.on===q&&delete G.war[p];return true}
export function gift(G,p,q){if(G.P[p].gold<GIFT)return false;G.P[p].gold-=GIFT;G.P[q].gold+=GIFT;grudge(G,q,p,-GIFT);return true}
// pay q to go after x
export function bribeDeal(G,q,p,x){if(G.war[q]&&G.war[q].until>=G.round)return{no:'busy'};if(mood(G,q,p)<=-45)return{no:'angry'};if(truce(G,q,x))return{no:'pact'};if(!touch(G,q,x))return{no:'far'};const f=power(G,x)/Math.max(1,power(G,q));if(f>1.8)return{no:'fear'};return{gold:Math.round((20+20*f-mood(G,q,p)*.15)*(G.P[q].kind==='greedy'?.75:G.P[q].kind==='turtle'?1.3:1)/5)*5}}
export function bribe(G,q,p,x){const d=bribeDeal(G,q,p,x);if(d.no||d.gold>G.P[p].gold)return false;G.P[p].gold-=d.gold;G.P[q].gold+=d.gold;G.war[q]={on:x,until:G.round+WAR-1,by:p};return true}
// going back on one's word: the victim is furious and everybody else trusts you less
export function betray(G,p,q){if(!pactLeft(G,p,q))return false;setPact(G,p,q,0);grudge(G,q,p,60);G.P.forEach((r,i)=>{if(i!==p&&i!==q&&!r.out)grudge(G,i,p,25)});return true}
// two people on one device make each other offers, and so do rivals: they wait until the other one's turn
export function offer(G,from,to,gold=0){G.offers=G.offers.filter(o=>o.from!==from||o.to!==to);G.offers.push({from,to,gold})}
export function answer(G,o,yes){G.offers=G.offers.filter(x=>x!==o);if(!yes){return false}if(truce(G,o.from,o.to)&&pactLeft(G,o.from,o.to)>2)return false;return signTruce(G,o.to,o.from,Math.min(o.gold,G.P[o.from].gold))}

// what a rival does about all this at the start of its turn. yields {kind:'pact'|'betray'|'offer'}
export function*aiTalk(G,p){const P=G.P[p],D=DIFF[G.diff],me=power(G,p);
  // feelings cool down and warm up again with time
  for(const q in G.mood[p]||{}){const m=G.mood[p][q];G.mood[p][q]=Math.abs(m)<1.5?0:m-Math.sign(m)*1.5}if(G.war[p]&&G.war[p].until<G.round)delete G.war[p];
  if(G.round<truceEnd(G)-1)return;const near=G.P.map((_,i)=>i).filter(i=>i!==p&&alive(G,i)&&touch(G,p,i));let pacts=G.P.filter((q,i)=>i!==p&&!q.human&&pactLeft(G,p,i)).length;
  for(const q of near){const Q=G.P[q],left=pactLeft(G,p,q),you=power(G,q);
    if(left){const big=owned(G,q).length>=BIG+2;if((you<me*.6||big)&&rnd(G)<(big?.25:FAITH[P.kind])*(Q.human?D.betray:1)){betray(G,p,q);yield{kind:'betray',p,q}}continue}
    if(G.war[p]?.on===q)continue;
    if(!Q.human){if(pacts<1&&rnd(G)<.14&&near.length>1){const a=truceDeal(G,q,p),b=truceDeal(G,p,q);if(a.gold===0&&b.gold===0){signTruce(G,q,p);pacts++;yield{kind:'pact',p,q}}}}
    else if(!G.offers.some(o=>o.to===q)&&rnd(G)<.16&&you>me*.75){const d=truceDeal(G,p,q);if(d.gold===0){const gold=you>me*1.35?Math.min(30,Math.floor(P.gold*.6/5)*5):0;offer(G,p,q,gold);yield{kind:'offer',p,q}}}}}
