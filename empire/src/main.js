// The game itself: whose turn it is, what a tap means, the panels and the saved game. Rules are in rules.js, rivals in ai.js, everything 3D in view.js.
import * as R from './rules.js';
import {aiTurn,KINDS} from './ai.js';
import * as view from './view.js';
import {L,LL,isPt,setLang,NAMES,CONTS,UNIT,BLD,BLDT,SITES,BRANCH,TECHS,KIND,AI_NAMES,WHY} from './text.js';
import {sfx,mute} from './sound.js';

const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const SAVE='empireSave',SET='empireSettings',COLORS=['#2f9bff','#ff3b30','#ffb01f','#a65cff','#22c990','#ff7ad1'];
const set=Object.assign({humans:1,rivals:3,diff:'normal',names:['',''],sound:1},store.get(SET)||{});
const wait=s=>new Promise(ok=>setTimeout(ok,s*1000)),nm=id=>LL(NAMES[id]);
const svg=(d,v=16)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true"><path d="${d}"/></svg>`;
const I={i:svg('M8 1.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8M3.6 14.5V10c0-2 1.6-3 4.4-3s4.4 1 4.4 3v4.5z'),t:svg('M5 4h5v1h5v1.5h-5V8H5zM2 8.500h12l1 2-1.500 2.500h-11L1 10.500z'),a:svg('M14.500 3 15.300 4.300 8.500 8.600A3 3 0 1 1 6 7.900zM1 12h3v1.500H1z'),s:svg('M2 5a3 3 0 0 1 5.500-1.200h1A3 3 0 0 1 14 5l1 5.500a3 3 0 0 1-5.900 1L9 9H7l-.1 2.500a3 3 0 0 1-5.900-1z'),
  gold:svg('M8 1.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13m0 2.300 1.200 2.900 3 .3-2.300 2 .7 3L8 10.400 5.400 12l.7-3-2.300-2 3-.3z'),oil:svg('M8 1c2.500 3.300 4.500 5.700 4.500 8.700a4.500 4.500 0 0 1-9 0C3.500 6.700 5.500 4.300 8 1'),sci:svg('M6 1.500h4V3h-.7v3.300l3.900 6.400c.5.900-.1 1.800-1.100 1.800H3.900c-1 0-1.600-.9-1.100-1.800l3.900-6.400V3H6z'),
  market:svg('M1.500 5.500 3 2h10l1.500 3.500V7H1.500zM2.500 8h11v6h-4v-4h-3v4h-4z'),lab:svg('M6 1.500h4V3h-.7v3.300l3.900 6.400c.5.900-.1 1.800-1.100 1.800H3.900c-1 0-1.600-.9-1.100-1.800l3.900-6.400V3H6z'),barracks:svg('M8 1.500 15 7v7.500h-4.500V9h-5v5.500H1V7z'),factory:svg('M1.500 14.500v-7l4 2.500V7.500l4 2.500V2h3l.5 8h1.500v4.500z'),walls:svg('M1.500 3h3v2h2V3h3v2h2V3h3v11.500h-5V11a1.500 1.500 0 0 0-3 0v3.500h-5z'),
  mount:svg('M1 13.500 6 4l2.500 4.500L10 6l5 7.500z'),flag:svg('M3 1.500h1.500V3H13l-2 3 2 3H4.500v5.500H3z')};
I.mine=I.gold;

let G=null,ME=0,sel=null,aim=null,order=null,busy=false,mine=false,vis=new Set(),demo=true,run=0,fail=0;
const P=()=>G.P[ME],two=()=>G.P.filter(p=>p.human).length>1;
view.setL(L);

// ---- hand the state to the picture
function show(o={}){if(!demo)vis=R.look(G,ME);const T={};for(const id of R.IDS){const t=G.T[id];T[id]={o:t.o,cap:t.cap,w:t.b.walls,f:t.b.factory,site:t.site,lv:t.b.market+t.b.lab+t.b.barracks,u:{i:t.u.i,t:t.u.t,a:t.u.a,s:t.o===ME||demo?G.S.filter(s=>s.at===id&&s.o===t.o).length:G.S.filter(s=>s.at===id&&s.o===ME).length}}}
  const known=demo?new Set(R.IDS):new Set(P().known);view.sync({T,players:G.P,me:ME,vis:demo?known:vis,known,ships:G.sea.filter(s=>s.p===ME||demo)},o);text()}
function text(){const goals=!busy&&!demo&&mine&&sel?targets(sel):{};
  view.relabel(id=>{if(demo||!P().known.includes(id))return null;const t=G.T[id],c=t.o>=0?G.P[t.o].c:'#b9b19f',see=vis.has(id),own=t.o===ME,sc=G.S.filter(s=>s.o===ME&&s.at===id);
    const u=['i','t','a'].filter(k=>t.u[k]).map(k=>I[k]+t.u[k]).join('')+(sc.length?`<em>${I.s}${sc.length>1?sc.length:''}</em>`:'');const extra=(t.site?`<i class="${t.site}">${I[t.site==='lab'?'sci':t.site]}</i>`:'')+(R.MOUNTAIN.has(id)?`<i class="mount">${I.mount}</i>`:'')+(t.b.walls&&see?`<i class="mount">${I.walls}${t.b.walls}</i>`:'');
    const ready=mine&&own&&(R.count(R.sendable(G,id))>0||sc.some(s=>!s.d));return{c,k:(goals[id]?(own||goals[id]==='s'?'go':'atk'):'')+(ready?' rdy':''),h:`<b>${t.cap?'<i>★</i>':''}${nm(id)}${extra}</b><span>${see?u||'0':'?'}</span>`}});
  if(!demo){hud();rank()}}
function hud(){const p=P(),n=R.income(G,ME);$('#gold').innerHTML=`${p.gold}<em>+${n.gold}</em>`;$('#oil').innerHTML=`${p.oil}<em>+${n.oil}</em>`;$('#sci').innerHTML=`+${n.sci}`;$('#round').textContent=L('Round','Ronda')+' '+G.round;
  const b=$('#tech'),all=Object.values(p.tech).every(x=>x>2);b.hidden=all;if(p.branch){const k=p.tech[p.branch],c=R.TCOST[k];b.innerHTML=`${I.sci}<span>${LL(TECHS[R.TECH[p.branch][k]][0])}<s><u style="width:${Math.min(100,p.sci/c*100)}%"></u></s></span><b>${p.sci}/${c}</b>`;b.classList.remove('call')}else{b.innerHTML=`${I.sci}<span>${L('Choose research','Escolher investigação')}</span>`;b.classList.toggle('call',mine)}}
function rank(){$('#rank').innerHTML=G.P.map((p,i)=>`<div class="${p.out?'dead':''}${i===G.cur?' cur':''}" style="--c:${p.c}"><i></i>${esc(p.n)}<b>${R.owned(G,i).length}</b></div>`).join('')+`<small>${G.round<=R.truceEnd(G)?L(`Truce until round ${R.truceEnd(G)+1}`,`Tréguas até à ronda ${R.truceEnd(G)+1}`):L(`${R.goalLands()} territories win`,`${R.goalLands()} territórios ganham`)}</small>`}
let tt;function toast(t,sub,c){const e=$('#toast');e.innerHTML=esc(t)+(sub?`<small>${esc(sub)}</small>`:'');e.style.color=c||'';e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),sub?3800:2300)}
const list=u=>['i','t','a'].filter(k=>u[k]).map(k=>`${u[k]} ${LL(UNIT[k]).toLowerCase()}${u[k]>1&&k==='t'?'s':''}`).join(', ')||L('nothing','nada');

// ---- where the troops of a place can go: id -> 'u' troops, 's' only a scout
function targets(id){const out={},t=G.T[id];const add=(r,k)=>{for(const b in r)out[b]??=k};if(t.o===ME){const f=R.sendable(G,id);for(const k of R.ORDER)if(f[k])for(const b in R.reach(G,id,ME,R.range(P(),k)))if(!R.truce(G,ME,G.T[b].o))out[b]='u'}const s=scoutAt(id);if(s)add(R.reach(G,id,ME,R.range(P(),'s'),true),'s');return out}
const scoutAt=id=>G.S.find(s=>s.o===ME&&s.at===id&&!s.d);
function select(id){if(id&&id!==sel&&!demo)view.reveal(id);sel=id;aim=null;order=null;view.mark(id);panel();text()}
const cost=(g,o)=>`<span class="cost">${I.gold}${g}${o?I.oil+o:''}</span>`;
const pips=n=>`<span class="pips">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
function panel(){const E=$('#panel');E.classList.toggle('on',!!sel&&!demo);document.body.classList.toggle('sheet',!!sel&&!demo);if(!sel||demo)return;const t=G.T[sel],own=t.o===ME,see=vis.has(sel);E.style.setProperty('--c',t.o>=0?G.P[t.o].c:'#cfc6b2');
  if(order)return orderPanel(E);
  const c=R.contOf(sel),info=[t.o>=0?esc(G.P[t.o].n):L('Free land','Terra livre'),t.cap?L('capital','capital'):'',t.site?LL(SITES[t.site]).toLowerCase():'',R.MOUNTAIN.has(sel)?L('mountains +25% defence','montanhas +25% de defesa'):''].filter(Boolean).join(' · ');
  let h=`<header><h2>${nm(sel)}</h2><button class="x" data-do="close" aria-label="${L('Close','Fechar')}">×</button></header><p>${info}</p>`;
  const f=own?R.fresh(G,sel):null;
  if(own&&mine){const canGo=R.count(R.sendable(G,sel))>0,sc=scoutAt(sel);
    h+=`<div class="u">${['i','t','a'].map(k=>`<div>${I[k]}<b>${t.u[k]}</b><small>${f[k]} ${L('ready','prontas')}</small></div>`).join('')}</div>`+produces(sel)+advice(sel,f);
    h+=`<div class="go"><button class="main" data-do="aim" ${canGo?'':'aria-disabled="true"'}>${L('Move or attack','Mover ou atacar')}</button>${sc?`<button data-do="scout">${I.s}${L('Send scout','Enviar batedor')}</button>`:''}</div>`;
    h+=`<h3>${L('Recruit','Recrutar')}</h3><p class="cap">${L('Left this turn: ','Ainda podes neste turno: ')}<b>${R.room(G,sel,'i')}/${2+2*t.b.barracks}</b> ${L('infantry or scouts','infantaria ou batedores')}${t.b.factory?`, <b>${R.room(G,sel,'t')}/${t.b.factory}</b> ${L('tanks or artillery','tanques ou artilharia')}`:''}</p>`;h+=`<div class="grid four">${['i','s','t','a'].map(k=>{const w=R.whyRecruit(G,sel,k),u=R.UNITS[k];return`<button data-do="rec" data-k="${k}" ${w?`aria-disabled="true" data-why="${w}"`:''}>${I[k]}<b>${LL(UNIT[k])}</b>${cost(u.gold,u.oil)}</button>`}).join('')}</div>`;
    h+=`<h3>${L('Build','Construir')}</h3><div class="grid five">${R.BUILD.map(b=>{const w=R.whyBuild(G,sel,b);return`<button data-do="bld" data-k="${b}" title="${LL(BLDT[b])}" ${w?`aria-disabled="true" data-why="${w}"`:''}>${I[b]}<b>${LL(BLD[b])}</b>${pips(t.b[b])}${t.b[b]<3?cost(R.BCOST[t.b[b]]):`<span class="cost">${L('done','feito')}</span>`}</button>`}).join('')}</div><p class="tip" id="tip">${L('Drag from this city to a neighbour, or tap one with a coloured ring.','Arrasta desta cidade para uma vizinha, ou toca numa com anel colorido.')}</p>`}
  else{h+=`<div class="u">${['i','t','a'].map(k=>`<div>${I[k]}<b>${see?t.u[k]:'?'}</b><small>${LL(UNIT[k])}</small></div>`).join('')}</div>`;const b=R.BUILD.filter(b=>t.b[b]).map(b=>`${LL(BLD[b])} ${t.b[b]}`).join(' · ');if(see&&b)h+=`<p>${b}</p>`;if(see)h+=produces(sel);
    if(mine&&scoutAt(sel))h+=`<div class="go"><button class="main" data-do="scout">${I.s}${L('Send scout','Enviar batedor')}</button></div>`;
    h+=`<p class="tip">${LL(CONTS[c])}: ${R.CONT[c].filter(x=>P().known.includes(x)&&G.T[x].o===ME).length}/${R.CONT[c].length} · ${L(`+${R.contBonus(c)} gold for all of it`,`+${R.contBonus(c)} de ouro por todo`)}</p>`}
  E.innerHTML=h}
// what this place gives every turn, and where it comes from
const FROM={land:['territory','território'],capital:['capital','capital'],mine:['gold mine','mina de ouro'],market:['market','mercado'],oil:['oil field','campo de petróleo'],site:['research site','centro de investigação'],lab:['lab','laboratório']};
function produces(id){const s=R.sources(G,id),t=G.T[id];const row=(k,n)=>s[k][0]?`<div class="${k}">${I[k]}<b>+${s[k][0]}</b><span>${n}<small>${s[k][1].map(([w,x])=>`${LL(FROM[w])}${s[k][1].length>1?' '+x:''}`).join(' + ')}</small></span></div>`:'';
  return`<h3>${L('Produces each turn','Produz por turno')}</h3><div class="prod">${row('gold',L('gold','ouro'))}${row('oil',L('oil','petróleo'))}${row('sci',L('science','ciência'))}</div>`}
// one piece of advice for a city of one's own: the most pressing thing first. it never says who would win
function advice(id,f){const t=G.T[id],p=P(),nb=[...R.NB[id]],seen=nb.filter(n=>vis.has(n)),foe=seen.filter(n=>G.T[n].o>=0&&G.T[n].o!==ME&&!R.truce(G,ME,G.T[n].o)&&R.count(G.T[n].u)),
    free=seen.filter(n=>G.T[n].o<0&&R.LAND[id].has(n)),front=nb.some(n=>G.T[n].o!==ME),can=b=>!R.whyBuild(G,id,b),men=k=>!R.whyRecruit(G,id,k);let a='';
  const press=foe.reduce((s,n)=>s+R.count(G.T[n].u),0)>=R.count(t.u);
  if(!p.branch&&Object.values(p.tech).some(x=>x<3))a=L('No technology chosen. Tap the flask at the top, and start with Engines to get tanks.','Nenhuma tecnologia escolhida. Toca no frasco em cima e começa por Motores para teres tanques.');
  else if(foe.length&&press&&(men('i')||can('walls')))a=men('i')?L(`Enemy troops in ${nm(foe[0])}. Recruit here or build walls.`,`Tropas inimigas: ${nm(foe[0])}. Recruta aqui ou constrói muralhas.`):L(`Enemy troops in ${nm(foe[0])}. Build walls.`,`Tropas inimigas: ${nm(foe[0])}. Constrói muralhas.`);
  else if(!front&&R.count(f))a=L('No enemies next door. Send these troops to a city on your border.','Sem inimigos ao lado. Manda estas tropas para uma cidade na fronteira.');
  else if(free.length&&R.count(f)>1)a=L('There is free land next door. In the first rounds, more land is the fastest way to grow.','Há terra livre ao lado. Nas primeiras rondas, mais terra é a forma mais rápida de crescer.');
  else if(can('factory')&&!t.b.factory&&front&&(p.oil||R.income(G,ME).oil))a=L('A factory here lets you recruit tanks close to the front.','Uma fábrica aqui permite recrutar tanques perto da frente.');
  else if(!foe.length&&can('market')&&t.b.market<2)a=L(`Quiet city: a market pays for itself in ${Math.ceil(R.BCOST[t.b.market]/(R.has(p,'trade')?3:2))} turns.`,`Cidade calma: um mercado paga-se em ${Math.ceil(R.BCOST[t.b.market]/(R.has(p,'trade')?3:2))} turnos.`);
  else if(front&&can('barracks')&&!t.b.barracks&&R.room(G,id,'i')<1)a=L('Recruit limit reached. Barracks here raise it by 2.','Limite de recrutas atingido. Um quartel aqui aumenta-o em 2.');
  else if(front&&men('i'))a=L('Save your recruits for border cities like this one: big armies lose fewer soldiers.','Guarda os recrutas para cidades de fronteira como esta: exércitos grandes perdem menos soldados.');
  return a?`<p class="adv">${I.flag}<span>${a}</span></p>`:''}
function orderPanel(E){const{a,b,max,u}=order,t=G.T[b],own=t.o===ME;const sea=!R.LAND[a].has(b)&&R.SEA[a].has(b);E.style.setProperty('--c',own?P().c:t.o>=0?G.P[t.o].c:'#cfc6b2');
  E.innerHTML=`<header><h2>${nm(a)} → ${nm(b)}</h2><button class="x" data-do="back" aria-label="${L('Back','Voltar')}">×</button></header><p>${own?L('Reinforce your territory','Reforçar o teu território'):(vis.has(b)?L('Defended by ','Defendido por ')+list(t.u)+(t.b.walls?L(`, walls ${t.b.walls}`,`, muralhas ${t.b.walls}`):'')+(R.MOUNTAIN.has(b)?L(', mountains',', montanhas'):''):L('Defenders unknown','Defensores desconhecidos'))}</p>
  <div class="step">${['i','t','a'].filter(k=>G.T[a].u[k]).map(k=>`<div>${I[k]}<span>${LL(UNIT[k])}</span><button data-do="less" data-k="${k}" aria-label="−">−</button><b>${u[k]}</b><small>/ ${max[k]}</small><button data-do="more" data-k="${k}" aria-label="+">+</button></div>`).join('')}</div>
  ${R.count(u)&&R.count(u)===R.count(G.T[a].u)?`<p class="tip no">${L(`Nobody stays to defend ${nm(a)}.`,`Ninguém fica a defender: ${nm(a)}.`)}</p>`:''}${sea?`<p class="tip">${L('By sea: they arrive at the start of your next turn.','Por mar: chegam no início do teu próximo turno.')}</p>`:''}<div class="go"><button class="main ${own?'':'war'}" data-do="send" ${R.count(u)?'':'aria-disabled="true"'}>${own?L('Move','Mover'):L('Attack','Atacar')}</button><button data-do="all">${L('All','Todas')}</button></div>`}
function openOrder(a,b){const t=G.T[b];if(R.truce(G,ME,t.o))return toast(LL(WHY.truce));const f=R.sendable(G,a),max=R.none();for(const k of R.ORDER)if(R.reach(G,a,ME,R.range(P(),k))[b])max[k]=f[k];
  if(!R.count(max)){if(scoutAt(a)&&R.reach(G,a,ME,R.range(P(),'s'),true)[b])return sendScout(a,b);return toast(LL(WHY[R.count(f)?'far':R.count(G.T[a].u)?'acted':'none']))}
  // suggest leaving one on guard; the person may send that one as well
  const g=R.spare(G,a),u=R.none();for(const k of R.ORDER)u[k]=Math.min(max[k],g[k]);if(!R.count(u))Object.assign(u,max);
  sel=a;aim=null;order={a,b,max,u};view.mark(b);panel();text()}
function sendScout(a,b){const s=scoutAt(a),ev=s&&R.scoutGo(G,s,b);if(!ev)return toast(L('The scout can’t go there','O batedor não pode ir para aí'));sfx('tap');show();save();toast(L('Scout in ','Batedor em ')+nm(b));select(scoutAt(b)?b:null)}

$('#panel').addEventListener('click',e=>{const q=e.target.closest('[data-do]');if(!q||busy&&!moving)return;const d=q.dataset.do,k=q.dataset.k;if(moving)view.skip();if(!mine)return d==='close'?select(null):0;
  if(q.getAttribute('aria-disabled')==='true'){const w=q.dataset.why||'acted';sfx('tap');const tip=$('#tip');if(tip&&q.dataset.why){tip.textContent=LL(WHY[w]);tip.classList.add('no')}else toast(LL(WHY[R.count(G.T[sel].u)?w:'none']));return}
  if(d==='close')select(null);
  else if(d==='rec'){if(R.recruit(G,sel,k)){sfx('coin');after(k==='s'?L('The scout can go next turn.','O batedor pode partir no próximo turno.'):L('Recruits can move next turn.','Os recrutas podem mover-se no próximo turno.'))}}
  else if(d==='bld'){if(R.build(G,sel,k)){sfx('build');after(LL(BLDT[k]));toast(LL(BLD[k])+' '+G.T[sel].b[k],LL(BLDT[k]))}}
  else if(d==='aim'||d==='scout'){aim=d;$('#panel').classList.remove('on');document.body.classList.remove('sheet');view.goTo(sel,Math.max(18,view.zoomed()));toast(d==='aim'?L('Tap where they should go','Toca no destino das tropas'):L('Tap where the scout should go','Toca no destino do batedor'))}
  else if(d==='less'||d==='more'){order.u[k]=Math.max(0,Math.min(order.max[k],order.u[k]+(d==='more'?1:-1)));sfx('tap');panel()}
  else if(d==='all'){order.u={...order.max};panel()}
  else if(d==='back'){order=null;view.mark(sel);panel();text()}
  else if(d==='send')send()});
function after(tip){show();panel();save();const t=$('#tip');if(t)t.textContent=tip}

// ---- marching orders of the person whose turn it is
let moving=false;
async function send(){const{a,b,u}=order;const w=R.whyMarch(G,a,b,u);if(w)return toast(LL(WHY[w]));select(null);const ev=R.march(G,a,b,u);save();const id=run; // the map is told only when the fight is over
  if(ev.kind==='sail'){show();sfx('go');return toast(L('Embarked','Embarcadas'),L(`They land in ${nm(b)} on your next turn`,`Desembarcam em ${nm(b)} no teu próximo turno`))}
  await stage(ev);if(id!==run)return;if(G.over)return finale();}
// play one event for the person watching, and bring the map up to date at the right moment
async function stage(ev){const id=run;if(ev.kind==='move'){if(ev.p===ME){leave(ev);moving=true;busy=true;await view.play(ev);if(id!==run)return;busy=false;moving=false}show();return}
  if(ev.kind!=='battle')return show();if(ev.p===ME||ev.was===ME){if(ev.sea)ev.at0=view.afloat(ev.a,ev.b);leave(ev);busy=true;controls();await view.play(ev);if(id!==run)return;busy=false;controls()}else show({sweep:ev.win&&vis.has(ev.b)?ev.b:null})}
// the army has left: take it off the starting place while it is on its way
function leave(ev){const s=view.ST?.[ev.a];if(s&&!ev.sea)for(const k of R.ORDER)s.u[k]=Math.max(0,s.u[k]-ev.u[k])}
view.on.settle=ev=>{if(!G)return;show({sweep:ev.win?ev.b:null});if(ev.kind!=='battle')return;const n=nm(ev.b);
  if(ev.p===ME){if(ev.win)toast(ev.out!==undefined?L(`${G.P[ev.out].n} is defeated!`,`${G.P[ev.out].n} foi derrotado!`):L(`${n} is yours`,`Conquistaste: ${n}`),R.count(ev.lost)?L('You lost ','Perdeste ')+list(ev.lost):L('No losses','Sem baixas'));else toast(ev.tie?L('Both armies were destroyed','Os dois exércitos foram destruídos'):L(`The attack on ${n} failed`,`O ataque a ${n} falhou`),L('You lost ','Perdeste ')+list(ev.lost))}
  else if(ev.win)toast(L(`${G.P[ev.p].n} took ${n}`,`${G.P[ev.p].n} tomou ${n}`),L('Take it back!','Recupera-o!'),'#ffb3a8');else toast(L(`${n} held!`,`${n} resistiu!`),L(`${G.P[ev.p].n} was beaten back`,`${G.P[ev.p].n} foi repelido`))};
view.on.busy=b=>controls();
function controls(){const b=$('#end');b.hidden=demo||busy&&!moving;b.disabled=!mine;b.textContent=mine?L('End turn','Terminar turno'):L('Rivals…','Rivais…')}
view.on.grab=id=>mine&&(!busy||moving)&&id===sel&&!order&&(R.count(R.sendable(G,id))>0||!!scoutAt(id));
view.on.drop=(a,b)=>{if(!mine)return;if(moving)view.skip();if(busy&&!moving)return;openOrder(a,b)};
view.on.tap=id=>{if(demo||!G)return;if(moving)view.skip();else if(busy)return;if(!mine)return select(id===sel?null:id);if(order){order=null}
  if(aim&&sel){const a=sel,k=aim;aim=null;if(id&&id!==a)return k==='scout'?sendScout(a,id):openOrder(a,id);return select(a)}
  if(id&&sel&&id!==sel&&G.T[id].o!==ME){const g=targets(sel)[id];if(g==='u')return openOrder(sel,id);if(g==='s'&&!R.count(R.sendable(G,sel)))return sendScout(sel,id)}
  if(id&&id!==sel){sfx('tap');$('#toast').classList.remove('on')}select(id===sel?null:id)};

// ---- turns
const save=()=>{if(!demo&&!G.over)store.set(SAVE,{G,ME})};
$('#end').onclick=()=>{if(!mine||busy&&!moving||demo)return;if(moving)view.skip();const p=P();if(!p.branch&&R.income(G,ME).sci&&Object.values(p.tech).some(x=>x<3)&&!p.asked){p.asked=1;return research()}next()};
async function next(){const id=++run;select(null);mine=false;controls();text();const human=G.P.filter(p=>p.human&&!p.out).length;if(human>1)pass(null);R.endTurn(G);
  while(!G.over){const p=G.cur,q=G.P[p];if(q.human){await begin(id);return}
    R.beginTurn(G);if(G.over)break;rank();const solo=human===1;let ev;
    while(ev=R.land(G)){ev.sea=1;if(solo)await stage(ev);if(id!==run)return;if(G.over)break}
    if(!G.over)for(ev of aiTurn(G,p)){if(solo&&(ev.kind==='battle')){const near=vis.has(ev.b);await stage(ev);if(id!==run)return;if(near&&ev.was!==ME)await wait(.45)}if(id!==run)return;if(G.over||!G.P.some(p=>p.human&&!p.out))break}
    if(!G.P.some(p=>p.human&&!p.out)){G.over??={p,how:'lost'};break}
    if(solo)show();await wait(solo?.12:.02);if(id!==run)return;if(!G.over)R.endTurn(G)}
  finale()}
async function begin(id){ME=G.cur;const p=P(),b=R.beginTurn(G);p.asked=0;if(G.over)return finale();if(two()&&G.P.filter(p=>p.human&&!p.out).length>1)await pass(p);if(id!==run)return;show({instant:two()});if(two())view.goTo(R.owned(G,ME).includes(p.cap)?p.cap:R.owned(G,ME)[0],26,true);
  let ev;while(ev=R.land(G)){ev.sea=1;await stage(ev);if(id!==run)return;if(G.over)return finale()}
  mine=true;controls();show();save();sfx('turn');const news=p.news.filter(n=>two()||n.was!==ME||n.win);p.news=[];
  if(b.tech.length){sfx('tech');toast(L('Discovered: ','Descoberta: ')+b.tech.map(t=>LL(TECHS[t][0])).join(', '),b.tech.map(t=>LL(TECHS[t][1])).join('. '),'#a9e6ff');save()}
  else if(two()&&news.length)toast(L('While you waited','Enquanto esperavas'),news.slice(-4).map(n=>n.out>=0&&n.was!==ME?L(`${G.P[n.out].n} is out of the game`,`${G.P[n.out].n} saiu do jogo`):n.win?L(`${G.P[n.p].n} took ${nm(n.b)}`,`${G.P[n.p].n} tomou ${nm(n.b)}`):L(`${nm(n.b)} held against ${G.P[n.p].n}`,`${nm(n.b)} resistiu a ${G.P[n.p].n}`)).join('. '));
  else toast(L('Your turn','É a tua vez'),(b.inc.gold?`+${b.inc.gold} ${L('gold','ouro')}`:'')+(G.round===R.truceEnd(G)+1?L('. The truce is over!','. As tréguas acabaram!'):''))}

// ---- windows over the map
function over(h,k=''){const o=$('#over');o.className='over on '+k;o.innerHTML=`<div>${h}</div>`;o.querySelector('button,input')?.focus?.({preventScroll:true});return o}
const shut=()=>{$('#over').className='over'};
let passOk=null;function pass(p){if(!p){over(`<h1>${L('One moment','Um momento')}</h1><p>${L('The rivals are playing.','Os rivais estão a jogar.')}</p>`,'dark');return}
  return new Promise(ok=>{passOk=ok;const o=over(`<h1 style="color:${p.c}">${L('Pass to ','Passa a ')}${esc(p.n)}</h1><p>${L('No peeking at the other player’s plans.','Sem espreitar os planos do outro jogador.')}</p><button class="main" id="ready">${L('I’m ready','Estou pronto')}</button>`,'dark');o.querySelector('#ready').onclick=()=>{shut();ok()}})}
function research(){const p=P(),draw=()=>{const o=over(`<header><h1>${L('Research','Investigação')}</h1><button class="x" id="shut" aria-label="${L('Close','Fechar')}">×</button></header><p>${L(`You make ${R.income(G,ME).sci} science a turn. Choose a branch, you can switch at any time.`,`Produzes ${R.income(G,ME).sci} de ciência por turno. Escolhe um ramo, podes mudar quando quiseres.`)}</p><div class="tree">${Object.keys(R.TECH).map(b=>`<button data-b="${b}" class="${p.branch===b?'on':''}" ${p.tech[b]>2?'aria-disabled="true"':''}><h2>${LL(BRANCH[b])}</h2>${R.TECH[b].map((t,i)=>`<div class="${i<p.tech[b]?'got':i===p.tech[b]?'now':''}"><b>${LL(TECHS[t][0])}</b><span>${i<p.tech[b]?'✓':i===p.tech[b]&&p.branch===b?`${p.sci}/${R.TCOST[i]}`:R.TCOST[i]}</span><small>${LL(TECHS[t][1])}</small></div>`).join('')}</button>`).join('')}</div>`,'wide');
    o.querySelector('#shut').onclick=()=>{shut();panel()};for(const e of o.querySelectorAll('[data-b]'))e.onclick=()=>{if(!mine||p.tech[e.dataset.b]>2)return;p.branch=e.dataset.b;const got=R.research(G,ME);sfx(got.length?'tech':'tap');show();save();if(got.length)toast(L('Discovered: ','Descoberta: ')+got.map(t=>LL(TECHS[t][0])).join(', '));draw()}};draw()}
$('#tech').onclick=()=>{if(!demo&&mine)research()};
function help(back){over(`<header><h1>${L('How to play','Como jogar')}</h1><button class="x" id="shut" aria-label="${L('Close','Fechar')}">×</button></header><div class="txt">
  <h3>${L('Goal','Objetivo')}</h3><p>${L(`Hold ${R.goalLands()} of the ${R.IDS.length} territories at the start of your turn, or be the last one standing.`,`Ter ${R.goalLands()} dos ${R.IDS.length} territórios no início do teu turno, ou ser o último a ficar de pé.`)}</p>
  <h3>${L('Your turn','O teu turno')}</h3><p>${L('Tap a territory of yours to recruit and build. Drag from its city to a neighbour to move or attack. Troops with a white dot still have a move. When you are done, end the turn.','Toca num território teu para recrutar e construir. Arrasta da cidade para uma vizinha para mover ou atacar. As tropas com um ponto branco ainda se podem mover. No fim, termina o turno.')}</p>
  <h3>${L('How to grow','Como crescer')}</h3><ol>${[
    ['Take free land every turn during the truce. Each territory brings gold and lets you recruit 2 more.','Conquista terra livre em cada turno durante as tréguas. Cada território dá ouro e permite recrutar mais 2.'],
    ['Build markets early, in cities far from rivals. The first level pays for itself in 10 turns.','Constrói mercados cedo, em cidades longe dos rivais. O primeiro nível paga-se em 10 turnos.'],
    ['Research Engines, hold an oil field and build one factory near the border. Tanks win wars.','Investiga Motores, conquista um campo de petróleo e constrói uma fábrica perto da fronteira. Os tanques ganham guerras.'],
    ['Keep one big army instead of many small ones, and put barracks where it fights.','Mantém um exército grande em vez de muitos pequenos, e põe o quartel onde ele combate.'],
    ['Before the truce ends, put troops or walls in the cities next to a rival.','Antes do fim das tréguas, põe tropas ou muralhas nas cidades ao lado de um rival.']].map(x=>`<li>${LL(x)}</li>`).join('')}</ol>
  <h3>${L('Troops','Tropas')}</h3><table><tr><th></th><th>${L('Attack','Ataque')}</th><th>${L('Defence','Defesa')}</th><th>${L('Special','Especial')}</th></tr><tr><td>${LL(UNIT.i)}</td><td>2</td><td>3</td><td></td></tr><tr><td>${LL(UNIT.t)}</td><td>7</td><td>5</td><td>${L('Goes 2 territories','Anda 2 territórios')}</td></tr><tr><td>${LL(UNIT.a)}</td><td>3</td><td>3</td><td>${L('Cancels 1 wall level','Anula 1 nível de muralha')}</td></tr><tr><td>${LL(UNIT.s)}</td><td>0</td><td>0</td><td>${L('Explores, enters free land','Explora, entra em terra livre')}</td></tr></table>
  <h3>${L('Battles','Batalhas')}</h3><p>${L('No dice. Add up the attack and the defence. Each wall level and mountains add 25% to the defence. The bigger number wins, and the loser’s whole army is gone. The more you outnumber them, the less you lose: losses = their number × their number ÷ your number, infantry first. For example, 20 against 10 loses 10 × 10 ÷ 20 = 5, which is 2 infantry. A tie destroys both armies.','Sem dados. Soma o ataque e a defesa. Cada nível de muralha e as montanhas dão mais 25% à defesa. O número maior ganha, e o exército vencido desaparece todo. Quanto maior for a tua vantagem, menos perdes: perdas = número deles × número deles ÷ o teu número, primeiro a infantaria. Por exemplo, 20 contra 10 perde 10 × 10 ÷ 20 = 5, ou seja, 2 infantaria. Um empate destrói os dois exércitos.')}</p>
  <p>${L('You may empty a city, but then anyone can walk in. Crossing the sea takes until your next turn. In the first rounds nobody can attack another player: 12 on Easy, 10 on Normal, 8 on Hard.','Podes deixar uma cidade vazia, mas assim qualquer um entra. Atravessar o mar demora até ao teu próximo turno. Nas primeiras rondas ninguém pode atacar outro jogador: 12 no Fácil, 10 no Normal, 8 no Difícil.')}</p></div>`,'wide').querySelector('#shut').onclick=back}
function menu(){if(demo)return;const o=over(`<header><h1>${L('Menu','Menu')}</h1><button class="x" id="shut" aria-label="${L('Close','Fechar')}">×</button></header><div class="col"><button id="m1" class="main">${L('Keep playing','Continuar a jogar')}</button><button id="m2">${L('How to play','Como jogar')}</button><button id="m3">${set.sound?L('Sound is on','Som ligado'):L('Sound is off','Som desligado')}</button><button id="m4">${isPt()?'English':'Português'}</button><button id="m5">${L('Save and leave','Guardar e sair')}</button></div>`);
  o.querySelector('#shut').onclick=o.querySelector('#m1').onclick=shut;o.querySelector('#m2').onclick=()=>help(menu);o.querySelector('#m3').onclick=()=>{sound(!set.sound);menu()};o.querySelector('#m4').onclick=()=>{setLang(isPt()?'en':'pt');words();text();panel();menu()};o.querySelector('#m5').onclick=()=>{save();title()}}
$('#menu').onclick=menu;function sound(v){set.sound=v?1:0;mute(!v);store.set(SET,set)}
function finale(){if(!G.over)return;run++;mine=false;store.del(SAVE);const w=G.P[G.over.p],win=w.human;const alone=!two();if(!busy)show();controls();$('#end').hidden=true;sfx(win?'win':'lose');
  const o=over(`<h1 style="color:${w.c}">${alone?win?L('Victory!','Vitória!'):L('Defeat','Derrota'):L(`${esc(w.n)} wins!`,`${esc(w.n)} ganha!`)}</h1><p>${G.over.how==='conquest'?L(`${esc(w.n)} is the last power standing.`,`${esc(w.n)} é a última potência de pé.`):G.over.how==='domination'?L(`${esc(w.n)} rules ${R.owned(G,G.over.p).length} territories.`,`${esc(w.n)} domina ${R.owned(G,G.over.p).length} territórios.`):L('Your last territory has fallen.','O teu último território caiu.')}</p><table><tr><th></th><th>${L('Territories','Territórios')}</th><th>${L('Conquests','Conquistas')}</th><th>${L('Troops beaten','Tropas vencidas')}</th></tr>${G.P.map((p,i)=>`<tr><td style="color:${p.c}">${esc(p.n)}</td><td>${R.owned(G,i).length}</td><td>${p.lands}</td><td>${p.kills}</td></tr>`).join('')}</table><p>${L(`Round ${G.round}`,`Ronda ${G.round}`)}</p><button class="main" id="again">${L('New game','Novo jogo')}</button>`);o.querySelector('#again').onclick=title}

// ---- title screen, with a finished-looking world behind it
function title(){run++;view.skip();demo=true;mine=false;busy=moving=false;sel=null;order=null;document.body.classList.remove('play');G=R.newGame({seed:20,players:COLORS.slice(0,5).map(c=>({n:'',c,kind:'clever'}))});for(let k=0;k<14*5;k++){if(G.over)break;R.beginTurn(G);for(const e of aiTurn(G,G.cur));R.endTurn(G)}ME=0;show({instant:true});view.mark(null);panel();controls();view.goTo('ita',40);words();const s=store.get(SAVE);
  const seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,n])=>`<button data-set="${k}" data-v="${v}" class="${String(set[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
  const o=over(`<h1 class="big">Empire</h1><p>${L('Explore, build, research and conquer, one turn at a time.','Explora, constrói, investiga e conquista, um turno de cada vez.')}</p>${s?`<button class="main" id="cont">${L(`Continue (round ${s.G.round})`,`Continuar (ronda ${s.G.round})`)}</button>`:''}
   <label>${L('Players','Jogadores')}</label>${seg('humans',[[1,L('1 player','1 jogador')],[2,L('2 on this device','2 neste aparelho')]])}<div class="names">${[0,1].slice(0,set.humans).map(i=>`<input data-n="${i}" maxlength="14" autocomplete="off" aria-label="${L('Name','Nome')} ${i+1}" placeholder="${L('Player','Jogador')} ${i+1}" value="${esc(set.names[i])}">`).join('')}</div>
   <label>${L('Computer rivals','Rivais do computador')}</label>${seg('rivals',(set.humans>1?[0,1,2,3,4]:[1,2,3,4,5]).map(n=>[n,n]))}
   <label>${L('Difficulty','Dificuldade')}</label>${seg('diff',[['easy',L('Easy','Fácil')],['normal','Normal'],['hard',L('Hard','Difícil')]])}
   <button class="${s?'':'main'}" id="start">${L('New game','Novo jogo')}</button><div class="row"><button id="how">${L('How to play','Como jogar')}</button><button id="lang">${isPt()?'English':'Português'}</button></div>${window.STANDALONE?'':`<a class="back" href="../">‹ ${L('All games','Todos os jogos')}</a>`}`,'title');
  for(const e of o.querySelectorAll('[data-set]'))e.onclick=()=>{const k=e.dataset.set;set[k]=k==='diff'?e.dataset.v:+e.dataset.v;if(set.humans<2&&!set.rivals)set.rivals=1;if(set.humans>1&&set.rivals>4)set.rivals=4;store.set(SET,set);const d=G;title2(d)};for(const e of o.querySelectorAll('[data-n]'))e.oninput=()=>{set.names[+e.dataset.n]=e.value;store.set(SET,set)};
  o.querySelector('#start').onclick=()=>start();o.querySelector('#how').onclick=()=>help(title);o.querySelector('#lang').onclick=()=>{setLang(isPt()?'en':'pt');title()};if(s)o.querySelector('#cont').onclick=()=>resume(s)}
const title2=()=>title();
function start(seed){const names=AI_NAMES.slice(),kinds=Object.keys(KINDS),cut=a=>a.splice(Math.floor(Math.random()*a.length),1)[0];const pl=[];for(let i=0;i<set.humans;i++)pl.push({n:set.names[i].trim()||L('Player ','Jogador ')+(i+1),human:1,c:COLORS[i]});let ks=[];for(let i=0;i<set.rivals;i++){if(!ks.length)ks=kinds.slice();pl.push({n:cut(names),kind:cut(ks),c:COLORS[pl.length]})}
  enter(R.newGame({players:pl,diff:set.diff,...(seed?{seed}:{})}),0);begin(run).then(()=>{if(!two())toast(L('Your capital: ','A tua capital: ')+nm(P().cap),L('Tap it to recruit and build','Toca nela para recrutar e construir'))})}
function enter(g,me){run++;G=g;ME=me;demo=false;mine=false;busy=moving=false;sel=null;shut();document.body.classList.add('play');words();show({instant:true});view.goTo(R.owned(G,ME).includes(P().cap)?P().cap:R.owned(G,ME)[0],view.portrait()?28:20,true)}
async function resume(s){enter(s.G,s.ME);const id=run;if(two()){await pass(P());if(id!==run)return}mine=true;controls();show()}
function words(){document.documentElement.lang=isPt()?'pt':'en';$('#l-gold').textContent=L('gold','ouro');$('#l-oil').textContent=L('oil','petróleo');$('#l-sci').textContent=L('science','ciência');$('#skip').textContent=L('Skip','Saltar');$('#menu').setAttribute('aria-label','Menu');controls()}
addEventListener('keydown',e=>{if(e.target.closest?.('input'))return;if(e.key==='Escape'){if($('#over').classList.contains('on')){if(!demo&&mine)shut()}else select(null)}else if(e.key==='Enter'&&!$('#over').classList.contains('on')&&!e.target.closest?.('button'))$('#end').click()});
mute(!set.sound);view.on.world=()=>title();view.on.ready=()=>{};
window.__g={R,get G(){return G},get ME(){return ME},get mine(){return mine},get busy(){return busy},start,title,select,openOrder,send,next,show,aiTurn,set,enter,view,stage};
