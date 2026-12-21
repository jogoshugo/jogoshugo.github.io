// ---------- screens, HUD, country panel, event feed, minimap ----------
const UI={sel:null};
const show=(id,on=true)=>{const e=$(id);if(e)e.hidden=!on};
function screen(name){for(const s of ['#title','#setup','#howto','#game','#over','#menu'])show(s,false);if(name)show(name);if(LY.markers)LY.markers.visible=name==='#game'}
// ---------- title ----------
function renderTitle(){
  $('#title').innerHTML=`<div class="card big">
    <div class="logo"><span>EMPIRE</span><b>RUSH</b></div>
    <p class="sub">${tr('Real-time world conquest','Conquista mundial em tempo real')}</p>
    ${loadGame()?`<button class="b" id="bCont">${tr('Continue campaign','Continuar campanha')}</button>`:''}
    <button class="b${loadGame()?' alt':''}" id="bNew">${tr('New campaign','Nova campanha')}</button>
    <button class="b alt" id="bHow">${tr('Field manual','Manual de campo')}</button>
    <div class="row"><button class="b small alt" id="bLang">${LANG==='pt'?'English':'Português'}</button><button class="b small alt" id="bMute">${muted?tr('Sound off','Som desligado'):tr('Sound on','Som ligado')}</button></div>
    ${window.ER_STANDALONE?'':`<a id="arcadeLink" href="../">‹ ${tr('All games','Todos os jogos')}</a>`}</div>`;
  const c=$('#bCont');if(c)c.onclick=()=>{G=loadGame();G.paused=false;useMap(G.map);buildMap();startPlay(false)};
  $('#bNew').onclick=()=>{renderSetup();screen('#setup')};
  $('#bHow').onclick=()=>{renderHow();screen('#howto')};
  $('#bLang').onclick=()=>{LANG=LANG==='pt'?'en':'pt';LS.set('erLang',LANG);relabel();renderTitle()};
  $('#bMute').onclick=()=>{muted=!muted;LS.set('erMute',muted?'1':'0');renderTitle()};
}
function renderHow(){
  const I=n=>icon(n,'inl');
  $('#howto').innerHTML=`<div class="card"><h2>${tr('Field manual','Manual de campo')}</h2><ul class="how">${tr(
   `<li>You start with one territory, your <b>capital</b> ${I('crown')}. Every territory you hold produces <b>gold</b> ${I('gold')} and <b>troops</b> ${I('troops')} every second.</li>
    <li><b>Drag</b> from your territory to a neighbour to attack. The 25/50/75/All switch sets how many go. One soldier always stays behind.</li>
    <li>Combat is simple: the bigger army wins and keeps the difference. 15 against 10 wins with 5 left.</li>
    <li><b>Walls</b> ${I('walls')} make defenders count more: +25% per level. A capital counts +50%.</li>
    <li>Armies that cross on the same route <b>fight half way</b>, with no walls or capital bonus.</li>
    <li>Tap a territory to build a <b>market</b> ${I('market')} (gold), <b>barracks</b> ${I('barracks')} (troops) or <b>walls</b> ${I('walls')}.</li>
    <li><b>Supply routes</b> ${I('route')}: drag from one of your territories to another of yours, near or far. Every 5 seconds its new troops march there through your land. Drag again to stop.</li>
    <li>Hold a whole <b>continent</b> for extra gold. Dashed lines are <b>sea routes</b>: much slower, and storms can close them.</li>
    <li>Lose your capital and your gold is cut in half until you take it back.</li>
    <li>The game opens with a <b>truce</b> ${I('dove')}: nobody can attack another player, only free land.</li>
    <li>More players means a bigger map: up to 4 players 36 territories, 5-6 players 54, 7-8 players 88.</li>
    <li>Pinch or use the mouse wheel to zoom, drag the sea to move, or tap the minimap.</li>`,
   `<li>Começas com um território, a tua <b>capital</b> ${I('crown')}. Cada território teu produz <b>ouro</b> ${I('gold')} e <b>tropas</b> ${I('troops')} a cada segundo.</li>
    <li><b>Arrasta</b> do teu território para um vizinho para atacar. O seletor 25/50/75/Tudo escolhe quantas tropas vão. Fica sempre um soldado.</li>
    <li>O combate é simples: o exército maior ganha e fica com a diferença. 15 contra 10 ganha e sobram 5.</li>
    <li>As <b>muralhas</b> ${I('walls')} fazem os defensores valer mais: +25% por nível. Uma capital vale +50%.</li>
    <li>Exércitos que se cruzam no mesmo caminho <b>lutam a meio</b>, sem muralhas nem bónus de capital.</li>
    <li>Toca num território para construir <b>mercado</b> ${I('market')} (ouro), <b>quartel</b> ${I('barracks')} (tropas) ou <b>muralhas</b> ${I('walls')}.</li>
    <li><b>Rotas de abastecimento</b> ${I('route')}: arrasta de um território teu para outro teu, perto ou longe. A cada 5 segundos as tropas novas marcham para lá pelas tuas terras. Arrasta outra vez para parar.</li>
    <li>Domina um <b>continente</b> inteiro para ganhar ouro extra. As linhas tracejadas são <b>rotas marítimas</b>: muito mais lentas, e as tempestades podem fechá-las.</li>
    <li>Se perderes a capital, o teu ouro cai para metade até a reconquistares.</li>
    <li>O jogo começa com <b>tréguas</b> ${I('dove')}: ninguém pode atacar outro jogador, só terras livres.</li>
    <li>Mais jogadores, mapa maior: até 4 jogadores 36 territórios, 5-6 jogadores 54, 7-8 jogadores 88.</li>
    <li>Usa dois dedos ou a roda do rato para zoom, arrasta o mar para mover, ou toca no minimapa.</li>`)}</ul>
    <button class="b" id="bBack">${tr('Back','Voltar')}</button></div>`;
  $('#bBack').onclick=()=>{renderTitle();screen('#title')};
}
// ---------- new game set-up ----------
const SET=Object.assign({p1:'Hugo',c1:0,two:false,p2:tr('Player 2','Jogador 2'),c2:1,ais:3,diff:'normal',fog:true},JSON.parse(LS.get('erSetup')||'{}'));
function renderSetup(){
  const sw=(cur,key)=>COLORS.map((c,i)=>`<button class="sw${cur===i?' on':''}" data-k="${key}" data-v="${i}" style="--c:${c.c}" aria-label="${tn(c.n)}"></button>`).join('');
  const humans=SET.two?2:1,maxAI=MAX_PLAYERS-humans,minAI=SET.two?1:2;SET.ais=Math.min(maxAI,Math.max(minAI,SET.ais));
  const total=humans+SET.ais,mk=MAP_FOR(total),nT=Object.keys(MAPDATA.maps[mk].t).length;
  const ais=[];for(let n=minAI;n<=maxAI;n++)ais.push(n);
  $('#setup').innerHTML=`<div class="card wide"><h2>${tr('New campaign','Nova campanha')}</h2>
   <div class="field"><label>${tr('Commander','Comandante')}</label><input id="p1" maxlength="14" value="${esc(SET.p1)}"><div class="sws">${sw(SET.c1,'c1')}</div></div>
   <div class="field"><label class="chk"><input type="checkbox" id="two" ${SET.two?'checked':''}> ${tr('Second commander on this device','Segundo comandante neste aparelho')}</label>
     ${SET.two?`<input id="p2" maxlength="14" value="${esc(SET.p2)}"><div class="sws">${sw(SET.c2,'c2')}</div>`:''}</div>
   <div class="field"><label>${tr('Computer rivals','Rivais do computador')}</label><div class="seg">${ais.map(n=>`<button data-ai="${n}" class="${SET.ais===n?'on':''}">${n}</button>`).join('')}</div>
     <small>${tr(`${total} players · map with <b>${nT} territories</b>. Each rival gets a random personality: aggressive, turtle or greedy.`,`${total} jogadores · mapa com <b>${nT} territórios</b>. Cada rival recebe uma personalidade ao acaso: agressivo, tartaruga ou ganancioso.`)}</small></div>
   <div class="field"><label>${tr('Difficulty','Dificuldade')}</label><div class="seg">${Object.entries(DIFFS).map(([k,d])=>`<button data-diff="${k}" class="${SET.diff===k?'on':''}">${tn(d.n)}</button>`).join('')}</div></div>
   <div class="field"><label class="chk"><input type="checkbox" id="fog" ${SET.fog?'checked':''}> ${tr('Fog of war','Nevoeiro de guerra')}</label></div>
   <div class="row"><button class="b alt" id="bBack2">${tr('Back','Voltar')}</button><button class="b" id="bGo">${tr('Deploy','Começar')}</button></div></div>`;
  const keep=()=>{SET.p1=($('#p1').value.trim()||'Hugo').slice(0,14);if($('#p2'))SET.p2=($('#p2').value.trim()||tr('Player 2','Jogador 2')).slice(0,14)};
  $('#setup').querySelectorAll('.sw').forEach(b=>b.onclick=()=>{keep();const k=b.dataset.k,v=+b.dataset.v;const other=k==='c1'?'c2':'c1';if(SET.two&&SET[other]===v)SET[other]=SET[k];SET[k]=v;renderSetup()});
  $('#two').onchange=e=>{keep();SET.two=e.target.checked;if(SET.c2===SET.c1)SET.c2=(SET.c1+1)%COLORS.length;renderSetup()};
  $('#fog').onchange=e=>{SET.fog=e.target.checked};
  $('#setup').querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{keep();SET.ais=+b.dataset.ai;renderSetup()});
  $('#setup').querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{keep();SET.diff=b.dataset.diff;renderSetup()});
  $('#bBack2').onclick=()=>{keep();renderTitle();screen('#title')};
  $('#bGo').onclick=()=>{keep();LS.set('erSetup',JSON.stringify(SET));
    const humans=[{name:SET.p1,color:SET.c1}];if(SET.two)humans.push({name:SET.p2,color:SET.c2});
    newGame({humans,ais:SET.ais,diff:SET.diff,fog:SET.fog});buildMap();startPlay(true)};
}
// ---------- playing ----------
function startPlay(fresh){
  ac();screen('#game');UI.sel=null;$('#feed').innerHTML='';
  for(const id of IDS)TV[id].last={};
  buildHud();closePanel();
  const humans=G.players.filter(p=>p.human);
  fitCam();
  if(humans.length===1&&fresh)setTimeout(()=>focusOn(humans[0].capital,MAP==='s'?760:MAP==='m'?620:520),350);
  if(fresh)banner(humans.length>1?tr('Deploy! Drag from your territory to attack.','Avançar! Arrasta do teu território para atacar.'):tr(`Your capital: ${tn(TNAMES[humans[0].capital])}. Take free land during the truce.`,`A tua capital: ${tn(TNAMES[humans[0].capital])}. Conquista terras livres durante as tréguas.`),'#ffd27a',4500);
}
function buildHud(){
  const humans=G.players.filter(p=>p.human);
  $('#players').innerHTML=humans.map(humanCard).join('');
  $('#rivals').innerHTML=`<div class="rh">${tr('Powers','Potências')}</div>`+G.players.map(p=>`<div class="rv" data-p="${p.id}" style="--c:${COLORS[p.color].c}"><i></i><span class="pi">${p.human?icon('person'):icon(PERSON[p.person].icon)}</span><span class="nm">${esc(p.name)}</span><b></b></div>`).join('');
  document.querySelectorAll('.pc .pct button').forEach(b=>b.onclick=()=>{const p=G.players[+b.dataset.p];p.sendPct=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#bSpeed').textContent=G.speed===2?'2×':'1×';
}
function humanCard(p){
  const c=COLORS[p.color];
  return `<div class="pc" data-p="${p.id}" style="--c:${c.c}"><div class="emb"><i></i></div><div class="pm"><div class="nm">${esc(p.name)}<span class="cap"></span></div>
   <div class="rs"><span class="r g">${icon('gold')}<b></b><small></small></span><span class="r t">${icon('troops')}<b></b></span><span class="r l">${icon('land')}<b></b></span></div>
   <div class="pct">${[[0.25,'25%'],[0.5,'50%'],[0.75,'75%'],[1,tr('ALL','TUDO')]].map(([v,t])=>`<button data-p="${p.id}" data-v="${v}" class="${p.sendPct===v?'on':''}">${t}</button>`).join('')}</div></div></div>`;
}
function updateHud(){
  for(const card of document.querySelectorAll('.pc')){
    const p=G.players[+card.dataset.p];const mine=owned(p.id);
    card.querySelector('.g b').textContent=fmt(p.gold);
    card.querySelector('.g small').textContent='+'+fmt1(p.rate||0)+'/s';
    card.querySelector('.t b').textContent=fmt(mine.reduce((s,id)=>s+G.terr[id].troops,0));
    card.querySelector('.l b').textContent=p.alive?`${mine.length}/${IDS.length}`:tr('OUT','FORA');
    card.querySelector('.cap').textContent=p.alive&&!hasCapital(p)?tr('CAPITAL LOST · ½ GOLD','CAPITAL PERDIDA · ½ OURO'):'';
    card.classList.toggle('dead',!p.alive);
  }
  for(const r of document.querySelectorAll('.rv')){const p=G.players[+r.dataset.p];const n=owned(p.id).length;r.querySelector('b').textContent=p.alive?n:'×';r.classList.toggle('dead',!p.alive)}
  const m=Math.floor(G.t/60),s=Math.floor(G.t%60),tl=G.truce-G.t;
  $('#clock b').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  $('#clock small').textContent=tl>0?tr(`TRUCE ${Math.floor(tl/60)}:${String(Math.floor(tl%60)).padStart(2,'0')}`,`TRÉGUAS ${Math.floor(tl/60)}:${String(Math.floor(tl%60)).padStart(2,'0')}`):G.paused?tr('PAUSED','PAUSA'):tr('OPEN WAR','GUERRA ABERTA');
  $('#clock').classList.toggle('truce',tl>0);
  if(UI.sel)updatePanel();
  drawMini();
}
// ---------- minimap ----------
let miniK=null;
function drawMini(){
  const cv=$('#mini canvas');if(!cv)return;const r=cv.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(r.width*dpr)){cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr)}
  const x=cv.getContext('2d'),s=cv.width/W;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
  x.setTransform(s,0,0,s,0,(cv.height-H*s)/2);
  if(!miniK)miniK=new Path2D(Object.values(MAPDATA.paths).join('')+MAPDATA.deco);
  x.fillStyle='#22313a';x.fill(miniK);
  for(const id of IDS){const o=G.terr[id].owner;if(o<0)continue;x.fillStyle=COLORS[G.players[o].color].c;x.globalAlpha=.85;x.fill(PATH2D[id])}
  x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=2/s;x.strokeRect(cam.x,cam.y,cam.w,camH());
}
function miniInput(){
  const cv=$('#mini canvas');let down=false;
  const go=e=>{const r=cv.getBoundingClientRect();const s=r.width/W;const mx=(e.clientX-r.left)/s,my=(e.clientY-r.top-(r.height-H*s)/2)/s;camTo=null;cam.x=mx-cam.w/2;cam.y=my-camH()/2;applyCam();drawMini()};
  cv.addEventListener('pointerdown',e=>{down=true;cv.setPointerCapture(e.pointerId);go(e)});
  cv.addEventListener('pointermove',e=>{if(down)go(e)});
  cv.addEventListener('pointerup',()=>down=false);cv.addEventListener('pointercancel',()=>down=false);
}
// ---------- territory panel ----------
UI.select=id=>{if(!id||!G){closePanel();return}UI.sel=id;show('#panel');updatePanel(true);SFX.tick()};
function closePanel(){UI.sel=null;show('#panel',false)}
function updatePanel(full){
  const id=UI.sel,t=G.terr[id],vis=visible(id),pan=$('#panel');
  const o=t.owner>=0?G.players[t.owner]:null;
  const mine=o&&o.human&&o.alive;
  const key=[id,t.owner,vis,t.lv.income,t.lv.recruit,t.lv.defense,isCapital(id),G.routes&&G.routes[id],LANG].join('|');
  if(!full&&pan.dataset.key===key){
    const n=pan.querySelector('.tro');if(n)n.textContent=vis?fmt(t.troops):'?';
    if(mine)pan.querySelectorAll('.bd').forEach(b=>b.classList.toggle('off',o.gold<upCost(id,b.dataset.b)));
    return}
  pan.dataset.key=key;
  const cap=capitalOf(id);
  const tag=[cap?(isCapital(id)?tr('CAPITAL','CAPITAL'):tr('LOST CAPITAL','CAPITAL PERDIDA')):'',tn(CONTS[CONT_OF[id]].n).toUpperCase()].filter(Boolean).join(' · ');
  let h=`<button class="x" id="pClose" aria-label="close">✕</button><div class="hd"><h3>${tn(TNAMES[id])}</h3><span class="tag">${tag}</span></div>
    <div class="own" style="--c:${o?COLORS[o.color].c:'#8a949c'}"><i></i>${o?esc(o.name):tr('Unclaimed land','Terra livre')}${t.rush>0?` · <span class="gold">${tr('GOLD RUSH ×3','CORRIDA AO OURO ×3')}</span>`:''}</div>
    <div class="stats"><div><small>${tr('GARRISON','GUARNIÇÃO')}</small><b class="tro">${vis?fmt(t.troops):'?'}</b></div>
    <div><small>${tr('DEFENCE','DEFESA')}</small><b>${vis?'×'+fmt1(defenceMult(id)):'?'}</b></div>
    <div><small>${tr('RECRUIT','RECRUTA')}</small><b>${o&&vis?'+'+fmt1(troopRate(id))+'/s':'—'}</b></div></div>`;
  if(mine){
    h+=`<div class="builds">`+Object.entries(BUILD).map(([b,B])=>{const l=t.lv[b],c=upCost(id,b);
      return `<button class="bd${o.gold>=c?'':' off'}" data-b="${b}" ${l>=B.max?'disabled':''}>${icon(B.icon)}<span class="tx"><b>${tn(B.n)}</b><small>${tn(B.d)}</small><span class="pips">${[0,1,2,3,4].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</span></span><span class="cost">${l>=B.max?'MAX':fmt(c)}</span></button>`}).join('')+`</div>`;
    const rt=G.routes&&G.routes[id];
    if(rt)h+=`<div class="rt">${icon('route')}<span>${tr('Reinforcing','A reforçar')} <b>${tn(TNAMES[rt])}</b></span><button id="pRoute">${tr('Stop','Parar')}</button></div>`;
    h+=`<div class="hint">${tr('Drag to a neighbour to attack · drag to one of your territories for a supply route','Arrasta para um vizinho para atacar · arrasta para um território teu para criar uma rota')}</div>`;
  }else if(vis){
    h+=`<div class="lvls">${Object.entries(BUILD).map(([b,B])=>`<span>${icon(B.icon)} ${tn(B.n)} <b>${t.lv[b]}</b></span>`).join('')}</div>`;
  }else h+=`<div class="hint">${tr('Hidden by the fog of war.','Escondido pelo nevoeiro de guerra.')}</div>`;
  pan.innerHTML=h;
  $('#pClose').onclick=closePanel;
  const rb=$('#pRoute');if(rb)rb.onclick=()=>{setRoute(o.id,id,null);updatePanel(true)};
  pan.querySelectorAll('.bd').forEach(b=>b.onclick=()=>{if(upgrade(o.id,id,b.dataset.b)){SFX.coin();updatePanel(true)}else{SFX.no();UI.toast(tr('Not enough gold','Não tens ouro suficiente'))}});
}
// ---------- messages ----------
let bannerT=0;
function banner(text,color,ms=3200){const b=$('#banner');b.textContent=text;b.style.setProperty('--c',color||'#ffd27a');b.hidden=false;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(bannerT);bannerT=setTimeout(()=>b.hidden=true,ms)}
UI.toast=t=>banner(t,'#ff8a8a',1600);
// the event feed: newest on top, fades out
UI.feed=(text,color)=>{const f=$('#feed');if(!f)return;const d=document.createElement('div');d.textContent=text;d.style.setProperty('--c',color||'#9fc3dc');f.prepend(d);
  while(f.children.length>4)f.lastChild.remove();setTimeout(()=>d.classList.add('old'),6500);setTimeout(()=>d.remove(),7600)};
const isHuman=pid=>pid>=0&&G.players[pid].human;
const pname=pid=>pid<0?tr('Rebels','Rebeldes'):G.players[pid].name;
const pcol=pid=>pid<0?'#cfdde6':COLORS[G.players[pid].color].c;
const T_=id=>tn(TNAMES[id]);
const FX={
  send(pid){if(isHuman(pid))SFX.send()},
  capture(id,pid,old,capOf){
    const p=POS[id];ping(id,pcol(pid));if(visible(id))burst(p.x,p.y,.8);
    if(isHuman(pid)){SFX.win();floatText(id,tr('CAPTURED','CONQUISTADO'),'#ffffff')}
    else if(isHuman(old)){SFX.lose();floatText(id,tr('LOST','PERDIDO'),'#ff8a8a');UI.feed(tr(`${T_(id)} lost to ${pname(pid)}`,`${T_(id)} perdido para ${pname(pid)}`),pcol(pid))}
    if(capOf>=0){const who=G.players[capOf];banner(tr(`${pname(pid)} took the capital of ${who.name}!`,`${pname(pid)} conquistou a capital de ${who.name}!`),pcol(pid),3500);shake(isHuman(capOf)?6:3)}
    else if(G.players[pid].capital===id&&isHuman(pid))banner(tr('Capital recovered! Full gold again.','Capital recuperada! Ouro por inteiro outra vez.'),'#ffd27a');
    for(const c in CONT_IDS){if(CONT_IDS[c].includes(id)&&contOwner(c)===pid)banner(tr(`${pname(pid)} holds all of ${tn(CONTS[c].n)}! +${contBonus(c)} gold/s`,`${pname(pid)} domina a ${tn(CONTS[c].n)} toda! +${contBonus(c)} ouro/s`),pcol(pid),3500)}
  },
  repelled(id,pid,old){const p=POS[id];if(visible(id))burst(p.x,p.y,.5);if(isHuman(pid)){SFX.hold();floatText(id,tr('REPELLED','REPELIDO'),'#ff8a8a')}else if(isHuman(old)){SFX.hold();floatText(id,tr('HELD','DEFENDIDO'),'#7dffb5')}},
  upgrade(id,b,pid){if(isHuman(pid))floatText(id,tn(BUILD[b].n).toUpperCase()+' +1','#ffd27a')},
  out(p){banner(tr(`${p.name} has been eliminated`,`${p.name} foi eliminado`),COLORS[p.color].c,3500);UI.feed(tr(`${p.name} eliminated`,`${p.name} eliminado`),COLORS[p.color].c)},
  clash(p,a,b,na,nb,win){
    if(!(visible(a.from)||visible(a.to)))return;burst(p.x,p.y,1);
    floatText(null,`${na} vs ${nb}`,'#ffd27a',p);
    if(isHuman(a.owner)||isHuman(b.owner)){const mine=isHuman(a.owner)?a:b;(win===mine?SFX.win:SFX.hold)()}
  },
  routeEnd(from){UI.feed(tr(`Supply route from ${T_(from)} ended`,`Rota de ${T_(from)} terminou`),'#ff8a8a')},
  event(kind,a,b){
    SFX.event();
    if(kind==='rebel'){ping(a,'#ffffff');UI.feed(tr(`REBELLION in ${T_(a)}: ${pname(b)} is stretched too thin`,`REVOLTA em ${T_(a)}: ${pname(b)} está demasiado esticado`),'#ffb02e')}
    if(kind==='rush'){ping(a,'#e2b04a');UI.feed(tr(`GOLD RUSH in ${T_(a)}: ×3 income for 30 s`,`CORRIDA AO OURO em ${T_(a)}: ×3 ouro durante 30 s`),'#e2b04a')}
    if(kind==='volunteers'){ping(a,'#7dffb5');floatText(a,'+8','#7dffb5');UI.feed(tr(`VOLUNTEERS join ${T_(a)}: +8 troops`,`VOLUNTÁRIOS em ${T_(a)}: +8 tropas`),'#7dffb5')}
    if(kind==='storm')UI.feed(tr(`STORM closes the sea route ${T_(a)} – ${T_(b)} for 40 s`,`TEMPESTADE fecha a rota ${T_(a)} – ${T_(b)} durante 40 s`),'#7fc8ff');
  },
  truceOver(){SFX.event();banner(tr('The truce is over. Open war!','Acabaram as tréguas. Guerra aberta!'),'#ffd27a',4000)},
  gameOver(){setTimeout(showOver,1200)},
};
// a small camera shake for big moments
let shakeT=0;function shake(n){shakeT=Math.max(shakeT,n)}
function showOver(){
  clearSave();
  const w=G.winner>=0?G.players[G.winner]:null;
  const humans=G.players.filter(p=>p.human);
  const title=w&&w.human?(humans.length>1?tr(`${w.name} rules the world`,`${w.name} governa o mundo`):tr('Victory. The world is yours.','Vitória. O mundo é teu.')):tr('Your empire has fallen','O teu império caiu');
  (w&&w.human?SFX.fanfare:SFX.sad)();
  const m=Math.floor(G.t/60),s=Math.floor(G.t%60);
  $('#over').innerHTML=`<div class="card wide"><h2>${esc(title)}</h2>${w?`<p class="sub">${tr('Winner','Vencedor')}: <b style="color:${COLORS[w.color].c}">${esc(w.name)}</b> · ${m}:${String(s).padStart(2,'0')}</p>`:''}
   <table class="st"><tr><th></th><th>${tr('Captured','Conquistas')}</th><th>${tr('Lost','Perdas')}</th><th>${tr('Peak','Máximo')}</th></tr>
   ${G.players.map(p=>`<tr><td><i style="background:${COLORS[p.color].c}"></i>${esc(p.name)}${p.human?'':` <small>${tn(PERSON[p.person].n)}</small>`}</td><td>${G.stats[p.id].captured}</td><td>${G.stats[p.id].lost}</td><td>${G.stats[p.id].peak}</td></tr>`).join('')}</table>
   <div class="row"><button class="b alt" id="bLook">${tr('View the map','Ver o mapa')}</button><button class="b" id="bAgain">${tr('New campaign','Nova campanha')}</button></div></div>`;
  show('#over');
  $('#bAgain').onclick=()=>{renderSetup();screen('#setup')};
  $('#bLook').onclick=()=>show('#over',false);
}
// ---------- pause menu ----------
function openMenu(){
  if(!G)return;
  if(G.over){showOver();return}
  G.paused=true;
  $('#menu').innerHTML=`<div class="card"><h2>${tr('Paused','Pausa')}</h2>
   <button class="b" id="mRes">${tr('Resume','Continuar')}</button>
   <button class="b alt" id="mHow">${tr('Field manual','Manual de campo')}</button>
   <div class="row"><button class="b small alt" id="mLang">${LANG==='pt'?'English':'Português'}</button><button class="b small alt" id="mMute">${muted?tr('Sound off','Som desligado'):tr('Sound on','Som ligado')}</button></div>
   <button class="b alt" id="mQuit">${tr('Save and leave','Guardar e sair')}</button>
   <button class="b alt danger" id="mNew">${tr('Surrender and start again','Render e recomeçar')}</button></div>`;
  show('#menu');
  $('#mRes').onclick=()=>{show('#menu',false);G.paused=false};
  $('#mHow').onclick=()=>{renderHow();show('#howto');$('#bBack').onclick=()=>show('#howto',false)};
  $('#mLang').onclick=()=>{LANG=LANG==='pt'?'en':'pt';LS.set('erLang',LANG);relabel();buildHud();openMenu()};
  $('#mMute').onclick=()=>{muted=!muted;LS.set('erMute',muted?'1':'0');openMenu()};
  $('#mQuit').onclick=()=>{G.paused=false;saveGame();G=null;renderTitle();screen('#title')};
  $('#mNew').onclick=()=>{clearSave();G=null;renderSetup();screen('#setup')};
}
