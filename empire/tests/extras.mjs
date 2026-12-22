// planes, commander powers and secret missions: hand-made checks, then how often rivals use them
import {newGame,upgrade,beginTurn,endTurn,land,whyBuild,build,recruit,none,count,planes,fly,whyFly,flights,defenceOf,fresh,income,owned,IDS,NB,setPact,MOUNTAIN} from '../src/rules.js';
import {aiTurn,KINDS} from '../src/ai.js';import * as X from '../src/extras.js';
const ok=(c,m)=>{if(!c)throw Error(m)};
const G=newGame({seed:3,players:['A','B','C'].map((n,i)=>({n,c:'#fff',human:i===0,kind:i?'clever':null}))}),A=G.P[0];G.round=30;A.gold=900;A.oil=20;G.cur=0;
const set=(id,o,u,x={})=>Object.assign(G.T[id],{o,u:{...none(),...u},d:none(),built:0,...x});
const a='fra',b='deu',c='ukr';set(a,0,{i:4});set(b,1,{i:3,t:2});set(c,1,{i:1});
ok(whyBuild(G,a,'airfield')==='engines','needs engines');A.tech.army=1;ok(build(G,a,'airfield')&&recruit(G,a,'f')&&planes(G,a)===0,'new planes wait');Object.assign(G.T[a],{f:6,fd:0});G.T[b].f=1;G.T[b].b.walls=2;G.T[b].b.flak=2;
ok(flights(a)[b]===1&&!flights(a).nzl,'range');const e=fly(G,a,b,6);ok(e.gone===1&&e.shot===2&&e.hit.i===3&&count(e.hit)===3&&G.T[b].f===0&&G.T[b].u.t===2,'raid '+JSON.stringify(e));ok(G.T[a].f===3&&planes(G,a)===0&&whyFly(G,a,c,1)==='acted','once a turn');
G.T[a].fd=0;setPact(G,0,1,8);ok(whyFly(G,a,b,1)==='truce','truce');setPact(G,0,1,0);set('ibe',0,{i:1});ok(whyFly(G,a,'ibe',1)==='airfield','needs a field');G.T.ibe.b.airfield=1;ok(fly(G,a,'ibe',2).kind==='rebase'&&G.T.ibe.f===2,'moves');
// powers
A.cmd='banker';const g=A.gold;ok(X.power(G,0).gold===income(G,0).gold&&A.gold>g&&!X.ready(G,0)&&X.rest(G,0)===X.REST,'gold');A.cool=0;A.cmd='general';G.T[a].d={i:4,a:0,t:0};ok(X.whyPower(G,0,b)==='yours'&&X.power(G,0,a)&&fresh(G,a).i===4,'again');
A.cool=0;A.cmd='guardian';const d=defenceOf(G,a);ok(X.power(G,0,a)&&defenceOf(G,a)===Math.ceil(d*1.5),'fortress');A.cool=0;A.cmd='spy';ok(X.whyPower(G,0,a)==='enemy'&&X.power(G,0,b)&&G.T[b].b.walls===0,'sabotage');G.cur=1;beginTurn(G);ok(fresh(G,b).t===0,'stays put');beginTurn(G);ok(fresh(G,b).t===2,'one turn only');G.cur=0;beginTurn(G);ok(defenceOf(G,a)===d,'fortress is over');
// missions
A.mis={k:'take',x:b,n:1,gold:30,from:0,since:20};ok(X.check(G,0)===null&&X.canSwap(G,0),'not yet');G.T[b].o=0;const g2=A.gold,m=X.check(G,0);ok(m&&A.gold===g2+30&&A.mis&&A.mis.k!=='take'&&!X.canSwap(G,0),'paid, next one');
const old=JSON.parse(JSON.stringify(G));for(const p of old.P){delete p.cmd;delete p.cool;delete p.mis}for(const id of IDS){delete old.T[id].f;delete old.T[id].fort;delete old.T[id].b.airfield;delete old.T[id].b.flak}upgrade(old);ok(old.T[a].f===0&&old.T[a].b.flak===0&&old.P[0].cool===30,'old saves open');
const kinds=Object.keys(KINDS),n={};for(let g=0;g<30;g++){const G=newGame({seed:g*91+4,players:kinds.map(k=>({n:k,c:'#fff',kind:k}))});while(!G.over&&G.round<120){beginTurn(G);if(G.over)break;while(land(G));for(const ev of aiTurn(G,G.cur)){const k=ev.kind==='power'?ev.cmd:ev.kind==='mission'?'mission '+ev.m.k:ev.kind;n[k]=(n[k]||0)+1;if(ev.kind==='raid')n.bombed=(n.bombed||0)+count(ev.hit)}for(const id of IDS){const t=G.T[id];if(t.f<t.fd||t.fd<0||t.d.i>t.u.i)throw Error('planes '+JSON.stringify(t))}if(G.over)break;endTurn(G)}}
for(const k in n)n[k]=+(n[k]/30).toFixed(1);console.log('ok, per game:',JSON.stringify(n));
