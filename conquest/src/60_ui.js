// ---------- screens, HUD, country panel and messages ----------
const UI={sel:null};
const show=(id,on=true)=>{const e=$(id);if(e)e.hidden=!on};
function screen(name){for(const s of ['#title','#setup','#howto','#game','#over','#menu'])show(s,false);if(name)show(name)}
// ---------- title ----------
function renderTitle(){
  $('#title').innerHTML=`<div class="card big">
    <div class="logo"><span>EMPIRE</span><b>RUSH</b></div>
    <p class="sub">${tr('Conquer the world, country by country, in real time.','Conquista o mundo, país a país, em tempo real.')}</p>
    ${loadGame()?`<button class="b" id="bCont">▶ ${tr('Continue','Continuar')}</button>`:''}
    <button class="b" id="bNew">${tr('New game','Novo jogo')}</button>
    <button class="b alt" id="bHow">${tr('How to play','Como se joga')}</button>
    <div class="row"><button class="b small alt" id="bLang">${LANG==='pt'?'English':'Português'}</button><button class="b small alt" id="bMute">${muted?'🔇':'🔊'}</button></div>
    ${window.ER_STANDALONE?'':`<a id="arcadeLink" href="../">‹ ${tr('All games','Todos os jogos')}</a>`}</div>`;
  const c=$('#bCont');if(c)c.onclick=()=>{G=loadGame();G.paused=false;startPlay(false)};
  $('#bNew').onclick=()=>{renderSetup();screen('#setup')};
  $('#bHow').onclick=()=>{renderHow();screen('#howto')};
  $('#bLang').onclick=()=>{LANG=LANG==='pt'?'en':'pt';LS.set('erLang',LANG);relabel();renderTitle()};
  $('#bMute').onclick=()=>{muted=!muted;LS.set('erMute',muted?'1':'0');renderTitle()};
}
function renderHow(){
  $('#howto').innerHTML=`<div class="card"><h2>${tr('How to play','Como se joga')}</h2><ul class="how">${tr(
   `<li>You start with one country, your <b>capital 👑</b>. Every country you own gives you <b>gold</b> and new <b>troops</b> every second.</li>
    <li><b>Drag</b> from your country to a neighbour to send troops. The % buttons choose how many go. One soldier always stays home.</li>
    <li>Combat is simple: the bigger army wins and keeps the difference. 15 against 10 wins with 5 left.</li>
    <li>If two enemy armies cross on the same route, they <b>fight half way</b>, with no walls or capital bonus. The bigger one goes on with what is left.</li>
    <li>But <b>walls 🏰</b> make defenders count more: each level adds 25%. A capital counts 50% more.</li>
    <li>Tap a country to build: <b>market 💰</b> (gold), <b>barracks ⛺</b> (troops), <b>walls 🏰</b> (defence).</li>
    <li><b>Supply routes 🚚</b>: drag from one of your countries to another of yours. Every 5 seconds it sends its new troops there (keeping 2 at home) through your own land.</li>
    <li>Own a whole <b>continent</b> for extra gold. Dotted lines are <b>sea routes</b> (much slower). Storms can close them.</li>
    <li>The game starts with a <b>truce 🕊</b>: for a while nobody can attack another player, only free land.</li>
    <li>Lose your capital and your gold income is cut in half until you take it back.</li>
    <li>With the fog of war on, you only see troop numbers next to your borders.</li>
    <li>Pinch or use the mouse wheel to zoom, drag the sea to move the map.</li>`,
   `<li>Começas com um país, a tua <b>capital 👑</b>. Cada país teu dá-te <b>ouro</b> e novas <b>tropas</b> a cada segundo.</li>
    <li><b>Arrasta</b> do teu país para um vizinho para enviar tropas. Os botões de % escolhem quantas vão. Fica sempre um soldado em casa.</li>
    <li>O combate é simples: o exército maior ganha e fica com a diferença. 15 contra 10 ganha e sobram 5.</li>
    <li>Se dois exércitos inimigos se cruzarem no mesmo caminho, <b>lutam a meio</b>, sem muralhas nem bónus de capital. O maior continua com o que sobrar.</li>
    <li>Mas as <b>muralhas 🏰</b> fazem os defensores valer mais: cada nível dá +25%. Uma capital vale +50%.</li>
    <li>Toca num país para construir: <b>mercado 💰</b> (ouro), <b>quartel ⛺</b> (tropas), <b>muralhas 🏰</b> (defesa).</li>
    <li><b>Rotas de abastecimento 🚚</b>: arrasta de um país teu para outro teu. A cada 5 segundos o primeiro envia-lhe as tropas novas (ficam 2 em casa) pelas tuas terras.</li>
    <li>Conquista um <b>continente</b> inteiro para ganhar ouro extra. As linhas tracejadas são <b>rotas marítimas</b> (muito mais lentas). As tempestades podem fechá-las.</li>
    <li>O jogo começa com <b>tréguas 🕊</b>: durante algum tempo ninguém pode atacar outro jogador, só terras livres.</li>
    <li>Se perderes a capital, o teu ouro cai para metade até a reconquistares.</li>
    <li>Com o nevoeiro de guerra ligado, só vês os números de tropas junto às tuas fronteiras.</li>
    <li>Usa dois dedos ou a roda do rato para fazer zoom, e arrasta o mar para mover o mapa.</li>`)}</ul>
    <h3>${tr('Continents','Continentes')}</h3><div class="conts">${Object.values(CONTS).map(c=>`<span><i style="background:${c.tint}"></i>${tn(c.n)} +${c.bonus}</span>`).join('')}</div>
    <button class="b" id="bBack">${tr('Back','Voltar')}</button></div>`;
  $('#bBack').onclick=()=>{renderTitle();screen('#title')};
}
// ---------- new game set-up ----------
const SET=Object.assign({p1:'Hugo',c1:0,two:false,p2:tr('Player 2','Jogador 2'),c2:1,ais:3,diff:'normal',fog:true},JSON.parse(LS.get('erSetup')||'{}'));
function renderSetup(){
  const sw=(sel,cur,key)=>COLORS.map((c,i)=>`<button class="sw${cur===i?' on':''}" data-k="${key}" data-v="${i}" style="background:${c.c}" aria-label="${tn(c.n)}"></button>`).join('');
  const maxAI=SET.two?4:5,minAI=SET.two?0:1;SET.ais=Math.min(maxAI,Math.max(minAI,SET.ais));
  $('#setup').innerHTML=`<div class="card"><h2>${tr('New game','Novo jogo')}</h2>
   <div class="field"><label>${tr('Player 1','Jogador 1')}</label><input id="p1" maxlength="14" value="${esc(SET.p1)}"><div class="sws">${sw(0,SET.c1,'c1')}</div></div>
   <div class="field"><label><input type="checkbox" id="two" ${SET.two?'checked':''}> ${tr('Second player on this device','Segundo jogador neste aparelho')}</label>
     ${SET.two?`<input id="p2" maxlength="14" value="${esc(SET.p2)}"><div class="sws">${sw(1,SET.c2,'c2')}</div>`:''}</div>
   <div class="field"><label>${tr('Computer rivals','Rivais do computador')}</label><div class="seg">${[0,1,2,3,4,5].filter(n=>n>=minAI&&n<=maxAI).map(n=>`<button data-ai="${n}" class="${SET.ais===n?'on':''}">${n}</button>`).join('')}</div>
     <small>${tr('Each rival gets a random personality: ⚔️ aggressive, 🐢 turtle or 🪙 greedy.','Cada rival recebe uma personalidade ao acaso: ⚔️ agressivo, 🐢 tartaruga ou 🪙 ganancioso.')}</small></div>
   <div class="field"><label>${tr('Difficulty','Dificuldade')}</label><div class="seg">${Object.entries(DIFFS).map(([k,d])=>`<button data-diff="${k}" class="${SET.diff===k?'on':''}">${tn(d.n)}</button>`).join('')}</div></div>
   <div class="field"><label><input type="checkbox" id="fog" ${SET.fog?'checked':''}> ${tr('Fog of war','Nevoeiro de guerra')}</label></div>
   <div class="row"><button class="b alt" id="bBack2">${tr('Back','Voltar')}</button><button class="b" id="bGo">${tr('Start!','Começar!')}</button></div></div>`;
  const keep=()=>{SET.p1=($('#p1').value.trim()||'Hugo').slice(0,14);if($('#p2'))SET.p2=($('#p2').value.trim()||tr('Player 2','Jogador 2')).slice(0,14)};
  $('#setup').querySelectorAll('.sw').forEach(b=>b.onclick=()=>{keep();const k=b.dataset.k,v=+b.dataset.v;const other=k==='c1'?'c2':'c1';if(SET.two&&SET[other]===v)SET[other]=SET[k];SET[k]=v;renderSetup()});
  $('#two').onchange=e=>{keep();SET.two=e.target.checked;if(SET.c2===SET.c1)SET.c2=(SET.c1+1)%COLORS.length;renderSetup()};
  $('#fog').onchange=e=>{SET.fog=e.target.checked};
  $('#setup').querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{keep();SET.ais=+b.dataset.ai;renderSetup()});
  $('#setup').querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{keep();SET.diff=b.dataset.diff;renderSetup()});
  $('#bBack2').onclick=()=>{keep();renderTitle();screen('#title')};
  $('#bGo').onclick=()=>{keep();LS.set('erSetup',JSON.stringify(SET));
    const humans=[{name:SET.p1,color:SET.c1}];if(SET.two)humans.push({name:SET.p2,color:SET.c2});
    newGame({humans,ais:SET.ais,diff:SET.diff,fog:SET.fog});startPlay(true)};
}
// ---------- playing ----------
function startPlay(fresh){
  ac();screen('#game');UI.sel=null;ARMY_EL.forEach(v=>{v.g.remove();v.line.remove()});ARMY_EL.clear();
  for(const id of IDS)TV[id].last={};
  buildHud();closePanel();
  const humans=G.players.filter(p=>p.human);
  requestAnimationFrame(()=>{if(humans.length===1&&fresh)focusOn(humans[0].capital,760);else fitCam()});
  if(fresh)banner(humans.length>1?tr('Go! Drag from your country to attack.','Já! Arrasta do teu país para atacar.'):tr(`Your capital is ${tn(TNAMES[humans[0].capital])}. Grab free land during the truce!`,`A tua capital é ${tn(TNAMES[humans[0].capital])}. Conquista terras livres durante as tréguas!`),'#ffd56a',4000);
}
function buildHud(){
  const humans=G.players.filter(p=>p.human);
  $('#hudL').innerHTML=humanCard(humans[0]);
  $('#hudR').innerHTML=humans[1]?humanCard(humans[1]):'';
  $('#hudR').hidden=!humans[1];
  $('#rivals').innerHTML=G.players.filter(p=>!p.human||humans.length>1).map(p=>`<div class="rv" data-p="${p.id}"><i style="background:${COLORS[p.color].c}"></i><span>${p.human?'🙂':PERSON[p.person].icon} ${esc(p.name)}</span><b></b></div>`).join('');
  document.querySelectorAll('.pc .pct button').forEach(b=>b.onclick=()=>{const p=G.players[+b.dataset.p];p.sendPct=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#bSpeed').textContent=G.speed===2?'⏩ 2x':'▶ 1x';
}
function humanCard(p){
  const c=COLORS[p.color];
  return `<div class="pc" data-p="${p.id}" style="--pc:${c.c}"><div class="top"><i></i><b>${esc(p.name)}</b><span class="cap"></span></div>
   <div class="gold"><span class="g">0</span> <small class="rate"></small></div><div class="cnt"></div>
   <div class="pct">${[[0.25,'25%'],[0.5,'50%'],[0.75,'75%'],[1,tr('All','Tudo')]].map(([v,t])=>`<button data-p="${p.id}" data-v="${v}" class="${p.sendPct===v?'on':''}">${t}</button>`).join('')}</div></div>`;
}
function updateHud(){
  for(const card of document.querySelectorAll('.pc')){
    const p=G.players[+card.dataset.p];
    card.querySelector('.g').textContent='💰 '+fmt(p.gold);
    card.querySelector('.rate').textContent='+'+fmt1(p.rate||0)+'/s';
    const n=owned(p.id).length;
    card.querySelector('.cnt').textContent=p.alive?(n===1?tr('1 country','1 país'):tr(`${n} countries`,`${n} países`)):tr('Defeated','Derrotado');
    card.querySelector('.cap').textContent=p.alive&&!hasCapital(p)?tr('👑 lost! ½ gold','👑 perdida! ½ ouro'):'';
    card.classList.toggle('dead',!p.alive);
  }
  const tl=G.truce-G.t;$('#truce').hidden=!(tl>0)||G.over;if(tl>0)$('#truce').textContent=`🕊 ${tr('Truce','Tréguas')} ${Math.floor(tl/60)}:${String(Math.floor(tl%60)).padStart(2,'0')}`;
  for(const r of document.querySelectorAll('.rv')){const p=G.players[+r.dataset.p];const n=owned(p.id).length;r.querySelector('b').textContent=p.alive?n:'✖';r.classList.toggle('dead',!p.alive)}
  if(UI.sel)updatePanel();
}
// ---------- country panel ----------
UI.select=id=>{
  if(UI.pick){pickRoute(id);return}
  if(!id||!G){closePanel();return}
  UI.sel=id;SFX.hold&&0;show('#panel');updatePanel(true);
};
function closePanel(){UI.sel=null;show('#panel',false);endPick()}
// choosing where a supply route goes
function startPick(pid,from){
  UI.pick={pid,from};
  for(const id of IDS)if(id!==from&&G.terr[id].owner===pid&&ownPath(pid,from,id))TV[id].path.classList.add('pick');
  banner(tr(`Tap the country that should receive the troops from ${tn(TNAMES[from])}`,`Toca no país que vai receber as tropas de ${tn(TNAMES[from])}`),'#b8ffcf',6000);
}
function endPick(){if(!UI.pick)return;UI.pick=null;for(const id of IDS)TV[id].path.classList.remove('pick')}
function pickRoute(id){
  const {pid,from}=UI.pick;endPick();
  if(!id||id===from){updatePanel(true);return}
  if(setRoute(pid,from,id)){SFX.coin();banner(tr(`Supply route: ${tn(TNAMES[from])} → ${tn(TNAMES[id])}`,`Rota de abastecimento: ${tn(TNAMES[from])} → ${tn(TNAMES[id])}`),'#b8ffcf',2500);G.routeT=0.3}
  else{SFX.no();UI.toast(tr('Pick one of your countries that is connected through your land.','Escolhe um país teu ligado pelas tuas terras.'))}
  UI.sel=from;updatePanel(true);
}
function updatePanel(full){
  const id=UI.sel,t=G.terr[id],vis=visible(id),pan=$('#panel');
  const o=t.owner>=0?G.players[t.owner]:null;
  const mine=o&&o.human&&o.alive;
  const key=[id,t.owner,vis,t.lv.income,t.lv.recruit,t.lv.defense,isCapital(id),G.routes&&G.routes[id]].join('|');
  if(!full&&pan.dataset.key===key){
    // update in place: rebuilding the buttons while a finger is on them loses the click
    const n=pan.querySelector('.tro');if(n)n.textContent=vis?fmt(t.troops):'?';
    if(mine)pan.querySelectorAll('.bd').forEach(b=>b.classList.toggle('off',o.gold<upCost(id,b.dataset.b)));
    return}
  pan.dataset.key=key;
  const cap=capitalOf(id);
  let h=`<button class="x" id="pClose" aria-label="close">✕</button><h3>${tn(TNAMES[id])}${cap?` <span title="capital">👑</span>`:''}</h3>
    <div class="own"><i style="background:${o?COLORS[o.color].c:CONTS[CONT_OF[id]].tint}"></i>${o?esc(o.name):tr('Free land','Terra livre')} · ${tn(CONTS[CONT_OF[id]].n)}</div>`;
  if(cap)h+=`<div class="note">${hasCapital(cap)&&isCapital(id)?tr(`Capital of ${esc(cap.name)}: +50% defence, extra gold and troops.`,`Capital de ${esc(cap.name)}: +50% defesa, mais ouro e tropas.`):tr(`${esc(cap.name)}'s lost capital!`,`Capital perdida de ${esc(cap.name)}!`)}</div>`;
  h+=`<div class="stats"><div><small>${tr('Troops','Tropas')}</small><b class="tro">${vis?fmt(t.troops):'?'}</b></div>`;
  if(vis)h+=`<div><small>${tr('Defence','Defesa')}</small><b>×${fmt1(defenceMult(id))}</b></div>`;
  if(o&&vis)h+=`<div><small>${tr('Troops/s','Tropas/s')}</small><b>+${fmt1(troopRate(id))}</b></div>`;
  h+='</div>';
  if(t.rush>0)h+=`<div class="note">💰 ${tr('Gold rush! This country gives triple gold.','Corrida ao ouro! Este país dá ouro a triplicar.')}</div>`;
  if(mine){
    h+=`<div class="builds">`+Object.entries(BUILD).map(([b,B])=>{const l=t.lv[b],c=upCost(id,b);const can=o.gold>=c;
      return `<button class="bd${can?'':' off'}" data-b="${b}" ${l>=B.max?'disabled':''}><span class="ic">${B.icon}</span><span class="tx"><b>${tn(B.n)} ${'★'.repeat(l)}${'☆'.repeat(B.max-l)}</b><small>${tn(B.d)}</small></span><span class="cost">${l>=B.max?'MAX':'💰'+c}</span></button>`}).join('')+`</div>`;
    const rt=G.routes&&G.routes[id];
    h+=rt?`<div class="rt">🚚 <span>${tr('New troops go to','Tropas novas vão para')} <b>${tn(TNAMES[rt])}</b></span><button class="stop" id="pRoute">${tr('Stop','Parar')}</button></div>`
         :'';
    h+=`<div class="hint">${tr('Drag to a neighbour to attack. Drag to one of your countries to send it all new troops (supply route 🚚).','Arrasta para um vizinho para atacar. Arrasta para um país teu para lhe enviar todas as tropas novas (rota de abastecimento 🚚).')}</div>`;
  }else if(vis){
    h+=`<div class="lvls">${Object.entries(BUILD).map(([b,B])=>`<span>${B.icon} ${tn(B.n)} ${t.lv[b]}</span>`).join('')}</div>`;
  }else h+=`<div class="hint">${tr('Hidden by the fog of war. Get closer to see it.','Escondido pelo nevoeiro de guerra. Aproxima-te para ver.')}</div>`;
  pan.innerHTML=h;
  $('#pClose').onclick=closePanel;
  const rb=$('#pRoute');if(rb)rb.onclick=()=>{setRoute(o.id,id,null);updatePanel(true)};
  pan.querySelectorAll('.bd').forEach(b=>b.onclick=()=>{if(upgrade(o.id,id,b.dataset.b)){SFX.coin();updatePanel(true)}else{SFX.no();UI.toast(tr('Not enough gold','Não tens ouro suficiente'))}});
}
// ---------- messages ----------
let bannerT=0;
function banner(text,color,ms=3200){const b=$('#banner');b.textContent=text;b.style.color=color||'';b.hidden=false;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(bannerT);bannerT=setTimeout(()=>b.hidden=true,ms)}
UI.toast=t=>banner(t,'#ffb0b0',1600);
const isHuman=pid=>pid>=0&&G.players[pid].human;
const pname=pid=>pid<0?tr('Rebels','Rebeldes'):G.players[pid].name;
const FX={
  send(pid,from,to,n){if(isHuman(pid))SFX.send()},
  capture(id,pid,old,capOf){
    ping(id,colorOf(pid).c);
    if(isHuman(pid)){SFX.win();floatText(id,tr('Captured!','Conquistado!'),'#fff')}
    else if(isHuman(old)){SFX.lose();floatText(id,tr('Lost!','Perdido!'),'#ff8080')}
    if(capOf>=0){const who=G.players[capOf];banner(tr(`${pname(pid)} took the capital of ${who.name}!`,`${pname(pid)} conquistou a capital de ${who.name}!`),COLORS[G.players[pid].color].l,3500)}
    else if(G.players[pid].capital===id&&isHuman(pid))banner(tr('Capital recovered! Full gold again.','Capital recuperada! Ouro por inteiro outra vez.'),'#ffd56a');
    for(const c in CONTS){if(CONT_IDS[c].includes(id)&&contOwner(c)===pid)banner(tr(`${pname(pid)} owns all of ${tn(CONTS[c].n)}! +${CONTS[c].bonus} gold/s`,`${pname(pid)} domina a ${tn(CONTS[c].n)} toda! +${CONTS[c].bonus} ouro/s`),COLORS[G.players[pid].color].l,3500)}
  },
  repelled(id,pid,old){if(isHuman(pid)){SFX.hold();floatText(id,tr('Held!','Resistiu!'),'#ffb0b0')}else if(isHuman(old)){SFX.hold();floatText(id,tr('Defended!','Defendido!'),'#b0ffb8')}},
  upgrade(id,b,pid){if(visible(id))floatText(id,BUILD[b].icon+'+1')},
  out(p){banner(tr(`${p.name} is out of the game!`,`${p.name} foi eliminado!`),COLORS[p.color].l,3500)},
  event(kind,a,b){
    SFX.event();
    if(kind==='rebel'){ping(a,'#fff');banner(tr(`Rebellion in ${tn(TNAMES[a])}! ${pname(b)} stretched too thin.`,`Revolta em ${tn(TNAMES[a])}! O império de ${pname(b)} está demasiado esticado.`),'#ffcf7a',4500)}
    if(kind==='rush'){ping(a,'#ffd56a');banner(tr(`Gold rush in ${tn(TNAMES[a])}! Triple gold for 30 s.`,`Corrida ao ouro em ${tn(TNAMES[a])}! Ouro a triplicar durante 30 s.`),'#ffd56a',4500)}
    if(kind==='volunteers'){ping(a,'#b0ffb8');floatText(a,'+8','#b0ffb8');banner(tr(`Volunteers join ${tn(TNAMES[a])}: +8 troops!`,`Voluntários juntam-se em ${tn(TNAMES[a])}: +8 tropas!`),'#b0ffb8',4000)}
    if(kind==='storm')banner(tr(`⛈ A storm closes the sea route ${tn(TNAMES[a])} – ${tn(TNAMES[b])} for 40 s!`,`⛈ Uma tempestade fecha a rota ${tn(TNAMES[a])} – ${tn(TNAMES[b])} durante 40 s!`),'#9fd3ff',4500);
  },
  truceOver(){SFX.event();banner(tr('The truce is over! Now anyone can attack anyone.','Acabaram as tréguas! Agora todos podem atacar todos.'),'#ffd56a',4000)},
  clash(p,a,b,na,nb,win){
    const vis=visible(a.from)||visible(a.to);if(!vis)return;
    const c=el('circle',{class:'ping',cx:p.x,cy:p.y,r:12},L.fx);c.style.stroke='#fff';setTimeout(()=>c.remove(),900);
    const t=el('text',{class:'float',x:p.x,y:p.y-12},L.fx);t.textContent=`⚔ ${na} vs ${nb}`;setTimeout(()=>t.remove(),1600);
    if(isHuman(a.owner)||isHuman(b.owner)){const mine=isHuman(a.owner)?a:b;(win===mine?SFX.win:SFX.hold)()}
  },
  routeEnd(from){floatText(from,tr('Route ended','Rota terminada'),'#ffb0b0')},
  gameOver(){setTimeout(showOver,1200)},
};
function showOver(){
  clearSave();
  const w=G.winner>=0?G.players[G.winner]:null;
  const humans=G.players.filter(p=>p.human);
  let title;
  if(w&&w.human)title=humans.length>1?tr(`${w.name} rules the world!`,`${w.name} governa o mundo!`):tr('You rule the world!','Governas o mundo!');
  else title=tr('Your empire has fallen…','O teu império caiu…');
  (w&&w.human?SFX.fanfare:SFX.sad)();
  const m=Math.floor(G.t/60),s=Math.floor(G.t%60);
  $('#over').innerHTML=`<div class="card"><h2>${esc(title)}</h2>${w?`<p class="sub">${tr('Winner','Vencedor')}: <b style="color:${COLORS[w.color].l}">${esc(w.name)}</b> · ${m}:${String(s).padStart(2,'0')}</p>`:''}
   <table class="st"><tr><th></th><th>${tr('Captured','Conquistas')}</th><th>${tr('Lost','Perdas')}</th><th>${tr('Biggest','Máximo')}</th></tr>
   ${G.players.map(p=>`<tr><td><i style="background:${COLORS[p.color].c}"></i>${p.human?'🙂':PERSON[p.person].icon} ${esc(p.name)}${p.human?'':` <small>(${tn(PERSON[p.person].n)})</small>`}</td><td>${G.stats[p.id].captured}</td><td>${G.stats[p.id].lost}</td><td>${G.stats[p.id].peak}</td></tr>`).join('')}</table>
   <div class="row"><button class="b alt" id="bLook">${tr('Look at the map','Ver o mapa')}</button><button class="b" id="bAgain">${tr('Play again','Jogar outra vez')}</button></div></div>`;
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
   <button class="b" id="mRes">▶ ${tr('Resume','Continuar')}</button>
   <button class="b alt" id="mHow">${tr('How to play','Como se joga')}</button>
   <div class="row"><button class="b small alt" id="mLang">${LANG==='pt'?'English':'Português'}</button><button class="b small alt" id="mMute">${muted?'🔇':'🔊'}</button></div>
   <button class="b alt" id="mQuit">${tr('Save and leave','Guardar e sair')}</button>
   <button class="b alt danger" id="mNew">${tr('Give up and start again','Desistir e recomeçar')}</button></div>`;
  show('#menu');
  $('#mRes').onclick=()=>{show('#menu',false);G.paused=false};
  $('#mHow').onclick=()=>{renderHow();show('#howto');$('#bBack').onclick=()=>show('#howto',false)};
  $('#mLang').onclick=()=>{LANG=LANG==='pt'?'en':'pt';LS.set('erLang',LANG);relabel();buildHud();openMenu()};
  $('#mMute').onclick=()=>{muted=!muted;LS.set('erMute',muted?'1':'0');openMenu()};
  $('#mQuit').onclick=()=>{G.paused=false;saveGame();G=null;renderTitle();screen('#title')};
  $('#mNew').onclick=()=>{clearSave();G=null;renderSetup();screen('#setup')};
}
