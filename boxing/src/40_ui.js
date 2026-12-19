// ===================== UI: scenes, panels, dialog, HUD =====================
let scene=null;
function setScene(s,...args){if(scene&&scene.leave)scene.leave();scene=s;closePanel();showPad(false);if(s.enter)s.enter(...args);updateHud()}

// panels: buttons carry data-a="action" and handlers are passed in a map
let panelActs={};
function panel(html,acts,cls=''){if(!cls&&html.includes('class="grid"'))cls='wide';if(typeof TOWN!=='undefined'&&scene===TOWN&&TOWN.place)cls+=' inplace';view.innerHTML=`<div class="panel ${cls}">${html}</div>`;panelActs=acts||{};}
function closePanel(){view.innerHTML='';panelActs={}}
// while a dialog is open the menu behind it can't be pressed (a double tap must not repeat an action)
view.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled||t.classList.contains('off'))return;audioUnlock();if(dlg.open)return;
  const f=panelActs[t.dataset.a];if(f){sfx('click');f(t.dataset.v,t)}});

// ---------- dialog with portraits and a typewriter ----------
const dlg={open:false,lines:[],i:0,shown:0,done:null,full:''};
function fill(s){if(!S)return s;const pr=S.partner?PEOPLE[S.partner].name:'';
  return s.replace(/\{name\}/g,S.name).replace(/\{partner\}/g,pr).replace(/\{they\}/g,S.partner==='leo'?'he':'she').replace(/\{them\}/g,S.partner==='leo'?'him':'her').replace(/\{their\}/g,S.partner==='leo'?'his':'her')}
function say(lines,done){dlg.lines=lines.filter(Boolean);dlg.i=0;dlg.done=done;dlg.open=true;$('dialog').classList.add('open');uiEl.classList.add('talking');dlgShow()}
function dlgShow(){const L=dlg.lines[dlg.i];const who=L.who||'hero';
  $('dlgName').textContent=who==='hero'?S.name:who==='none'?'':(PEOPLE[who]?PEOPLE[who].name:who);
  $('dlgFace').style.display=who==='none'?'none':'block';$('dialog').style.paddingLeft=who==='none'?'16px':'124px';
  if(who!=='none')drawPortrait($('dlgFace'),who);
  dlg.full=fill(T(L.text));dlg.shown=0;$('dlgText').textContent='';$('dlgChoices').innerHTML='';$('dlgNext').style.display='none';}
function dlgTick(dt){if(!dlg.open)return;if(dlg.shown<dlg.full.length){dlg.shown=Math.min(dlg.full.length,dlg.shown+dt*55);$('dlgText').textContent=dlg.full.slice(0,Math.floor(dlg.shown));
    if(dlg.shown>=dlg.full.length)dlgReady()}}
function dlgReady(){const L=dlg.lines[dlg.i];$('dlgText').textContent=dlg.full;
  if(L.choices){$('dlgChoices').innerHTML=L.choices.map((c,i)=>`<button class="b small" data-c="${i}">${esc(fill(T(c.t)))}</button>`).join('');$('dlgNext').style.display='none'}
  else $('dlgNext').style.display='block'}
function dlgAdvance(){const L=dlg.lines[dlg.i];if(dlg.shown<dlg.full.length){dlg.shown=dlg.full.length;dlgReady();return}
  if(L.choices)return;sfx('click');dlg.i++;if(dlg.i>=dlg.lines.length)dlgClose();else dlgShow()}
function dlgClose(){dlg.open=false;$('dialog').classList.remove('open');uiEl.classList.remove('talking');const f=dlg.done;dlg.done=null;if(f)f()}
$('dialog').addEventListener('click',e=>{audioUnlock();const b=e.target.closest('[data-c]');
  if(b){const L=dlg.lines[dlg.i],ch=L.choices[+b.dataset.c];sfx('click');dlg.open=false;$('dialog').classList.remove('open');uiEl.classList.remove('talking');dlg.done=null;ch.f&&ch.f();return}
  dlgAdvance()});

// ---------- HUD ----------
function bar(v,max,cls=''){return`<span class="bar ${cls}"><i style="width:${clamp(v/max*100,0,100)}%"></i></span>`}
function rankText(r){return r?('#'+r):tl('Unranked','Sem ranking')}
function updateHud(){const h=$('hud');if(!S||!scene||!scene.hud){h.hidden=true;return}h.hidden=false;
  h.innerHTML=`<span class="nm">${esc(S.name)}</span><span class="pill">${tl('Day','Dia')} ${S.day} · ${DAY_PARTS[S.part]}</span>
  <span class="pill" title="${tl('Energy','Energia')}">⚡ ${bar(S.energy,maxEnergy(),'g')}</span><span class="pill" title="${tl('Food','Comida')}">🍞 ${bar(S.food,100)}</span>
  <span class="pill">💰 $${S.money}</span><span class="pill" title="${tl('World ranking','Ranking mundial')}">🏆 ${rankText(S.rank)}</span>
  <span class="pill" title="${tl('Family helped','Família ajudada')}">🏠 ${familyPct()}%</span><span class="sp"></span>
  <button class="b dark small" id="hudStats">📋 ${tl('Me','Eu')}</button>`;
  $('hudStats').onclick=()=>{if(dlg.open)return;sfx('click');showStats()}}
function maxEnergy(){return 100+(S.couple?10:0)}

// ---------- the fighter's card ----------
function overall(st=S.stats){return Math.round((st.power+st.speed+st.stamina+st.defense)/4)}
function showStats(back){const st=S.stats;const fam=familyPct();
  const mv=['jab','cross','hook','dodge','body','upper','counter','special'].map(m=>{const has=S.moves.includes(m);const n=MOVES[m]?MOVES[m].name:m==='dodge'?tl('Dodge','Esquiva'):tl('Counter','Contra-ataque');return`<span class="pill" style="opacity:${has?1:.35}">${has?'✅':'🔒'} ${n}</span>`}).join('');
  panel(`<h2>${esc(S.name)}</h2><p class="sub">${tl('Overall','Geral')} <b>${overall()}</b> · ${tl('Rank','Ranking')} ${rankText(S.rank)} · ${S.wins} ${tl('wins','vitórias')}, ${S.losses} ${tl('losses','derrotas')}, ${S.kos} KOs${S.legend?` · 👑 ${tl('Champion','Campeão')}, ${S.defenses} ${tl('title defenses','defesas do título')}`:''}</p>
  <table class="st">${Object.keys(STAT_NAMES).map(k=>`<tr><td>${STAT_NAMES[k]}</td><td>${bar(st[k],100,'bl')}</td><td><b>${st[k].toFixed(1)}</b></td></tr>`).join('')}</table>
  <h3>${tl('Punches & skills','Golpes e técnicas')}</h3><div>${mv}</div>
  <h3>${tl('People','Pessoas')}</h3><div><span class="pill">🏠 ${tl('Family','Família')} ${bar(fam,100,'g')} ${fam}%</span> <span class="pill">🧢 Nico ${bar(S.rel.nico,100,'bl')}</span> <span class="pill">🥊 Sal ${bar(S.rel.sal,100,'bl')}</span>
  ${S.partner?`<span class="pill">❤️ ${PEOPLE[S.partner].name} ${bar(S.rel[S.partner],100,'p')}${S.couple?tl(' (together)',' (namorados)'):''}</span>`:''}</div>
  <p class="sub">${tl('Heart (how fast you get up after a knockdown)','Coração (a rapidez com que te levantas depois de cair)')}: <b>${heart().toFixed(2)}×</b></p>
  <p class="sub">${tl('Fights','Lutas')}: ${diffButtons()}<br>${tl('Opponents get stronger as you train, so every fight stays a challenge.','Os adversários ficam mais fortes à medida que treinas, para cada luta ser um desafio.')}</p>
  <div class="foot"><button class="b" data-a="ok">OK</button><button class="b dark small" data-a="lang">${tl('🇵🇹 Português','🇬🇧 English')}</button><button class="b dark small" data-a="menu">${tl('Save & quit to menu','Guardar e voltar ao menu')}</button></div>`,
  {ok:()=>{closePanel();if(back)back();else if(scene===TOWN&&TOWN.place)reopenPlace();else if(scene.reopen)scene.reopen()},menu:()=>{saveGame();setScene(TITLE)},diff:v=>{S.diff=v;saveGame();showStats(back)},lang:()=>{setLang(LANG==='pt'?'en':'pt');showStats(back)}})}
function heart(){return 1+familyPct()/120+S.rel.nico/300+(S.partner?S.rel[S.partner]/250:0)}
function familyPct(){if(!S)return 0;let p=0;for(const g of FAMILY_GOALS)if(S.family.bought.includes(g.id))p+=g.pct;
  p+=Math.min(10,S.family.time)+Math.min(10,S.family.bills);return Math.min(100,p)}

// ---------- touch/mouse buttons for fights and mini-games ----------
function showPad(on,left=[],right=[]){const p=$('pad');p.classList.toggle('open',!!on);if(!on){$('padL').innerHTML='';$('padR').innerHTML='';return}
  const mk=b=>`<button data-k="${b.k}" class="${b.cls||''}" id="pad_${b.k}">${b.t}${b.s?`<small>${b.s}</small>`:''}</button>`;
  $('padL').innerHTML=left.map(mk).join('');$('padR').innerHTML=right.map(mk).join('')}
function padHandler(e,down){const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();audioUnlock();const k=b.dataset.k;
  if(down){b.classList.add('on');scene&&scene.padDown&&scene.padDown(k)}else{b.classList.remove('on');scene&&scene.padUp&&scene.padUp(k)}}
$('pad').addEventListener('pointerdown',e=>padHandler(e,true));
$('pad').addEventListener('pointerup',e=>padHandler(e,false));
$('pad').addEventListener('pointerleave',e=>{const b=e.target.closest&&e.target.closest('[data-k]');if(b&&b.classList.contains('on')){b.classList.remove('on');scene&&scene.padUp&&scene.padUp(b.dataset.k)}},true);
$('pad').addEventListener('pointercancel',e=>padHandler(e,false));
