// ===================== TITLE, STORY, NEW FIGHTER =====================
function newChar(){return{id:'f'+Date.now().toString(36)+Math.floor(Math.random()*1e4),name:'???',look:defaultLook(),created:Date.now(),
  day:1,part:0,energy:100,food:70,money:15,stats:{power:5,speed:5,stamina:5,defense:5},moves:['jab','cross'],rank:0,wins:0,losses:0,kos:0,
  rel:{nico:10,sal:10,lena:0,leo:0},partner:null,couple:false,family:{bought:[],time:0,bills:0,nextBill:BILL_DAYS+1,timeToday:false},
  diff:'normal',groceries:2,shakesToday:0,gear:{},tour:null,toursWon:[],flags:{},challenge:null,legend:false,defenses:0,best:{},streetWins:0,workShifts:0,dates:0,ended:false}}

// ---------- shared scenery ----------
function drawHome(c,t,S_,night){const b=S_?S_.family.bought:[];
  // wall & floor
  c.fillStyle=b.includes('house')?'#e9d8b8':'#8a6a50';c.fillRect(0,0,W,H);
  if(!b.includes('house')){c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<14;i++)c.fillRect(i*72,0,3,400);
    if(!b.includes('roof')){c.fillStyle='#5a4030';c.beginPath();c.moveTo(380,0);c.lineTo(420,60);c.lineTo(400,90);c.lineTo(440,140);c.lineTo(430,0);c.fill()}}
  else{c.fillStyle='#d8c098';for(let i=0;i<W;i+=40)c.fillRect(i,0,18,400)}
  c.fillStyle=b.includes('house')?'#b07a4a':'#5a4030';c.fillRect(0,400,W,140);c.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<W;i+=60)c.fillRect(i,400,2,140);
  // window
  c.fillStyle=night?'#1a2240':'#9fd0f0';c.fillRect(90,80,170,130);if(night){c.fillStyle='#fff8c0';c.beginPath();c.arc(210,120,16,0,7);c.fill()}
  else if(b.includes('house')){c.fillStyle='#6ab04a';c.fillRect(90,170,170,40);c.fillStyle='#e05aa0';for(let i=0;i<6;i++){c.beginPath();c.arc(105+i*28,172,6,0,7);c.fill()}}
  c.strokeStyle='#3a2a1a';c.lineWidth=8;c.strokeRect(90,80,170,130);c.beginPath();c.moveTo(175,80);c.lineTo(175,210);c.moveTo(90,145);c.lineTo(260,145);c.stroke();
  // table with bills
  c.fillStyle='#6a4a2a';c.fillRect(560,300,220,16);c.fillRect(575,316,12,84);c.fillRect(755,316,12,84);
  if(!S_||S_.money<40){c.fillStyle='#f4f1ea';for(let i=0;i<5;i++){c.save();c.translate(620+i*22,294-i*3);c.rotate(-.2+i*.1);c.fillRect(-14,-6,28,9);c.restore()}}
  // fridge
  if(b.includes('fridge')){c.fillStyle='#e8eef2';rr(c,830,200,90,200,8);c.fill();c.fillStyle='#b8c0c8';c.fillRect(830,280,90,4);c.fillRect(900,230,6,30);c.fillRect(900,300,6,40)}
  else{c.fillStyle='#8a8a7a';rr(c,840,250,70,150,6);c.fill();c.fillStyle='#5a5a4a';c.fillRect(840,300,70,3)}
  // beds or a mattress
  if(b.includes('beds')){c.fillStyle='#4a6ab0';rr(c,300,330,200,60,8);c.fill();c.fillStyle='#f4f1ea';rr(c,306,322,60,24,8);c.fill();c.fillStyle='#6a4a2a';c.fillRect(296,300,12,100);c.fillRect(492,320,12,80)}
  else{c.fillStyle='#9a8a6a';rr(c,300,370,200,30,6);c.fill();c.fillStyle='#c8b898';rr(c,306,360,50,16,6);c.fill()}
  if(b.includes('sewing')){c.fillStyle='#2a2a2a';rr(c,600,262,70,38,6);c.fill();c.fillStyle='#d1262e';c.fillRect(612,256,50,8)}
  if(b.includes('books')){const cols=['#d1262e','#2a8ad0'];cols.forEach((cl,i)=>{c.fillStyle=cl;rr(c,290+i*44,250,36,46,8);c.fill()})}
  // the trophy shelf: one cup for each tournament won, and the belt once you are world champion
  if(S_&&S_.toursWon&&S_.toursWon.length){c.fillStyle='#5a3a24';c.fillRect(300,200,230,10);const cols={city:'#c8c8c8',regional:'#d89a5a',national:'#ffd56a',continental:'#8fe3ff'};
    let i=0;for(const id of S_.toursWon){if(id==='world')continue;drawCup(c,320+i*40,200,.55,cols[id]||'#ffd56a');i++}
    if(S_.toursWon.includes('world')){c.save();c.translate(490,168);drawBeltBand(c,0,0,64);c.restore()}}
  if(b.includes('bikes')){c.strokeStyle='#d1262e';c.lineWidth=5;c.beginPath();c.arc(40,380,22,0,7);c.arc(110,380,22,0,7);c.stroke();c.beginPath();c.moveTo(40,380);c.lineTo(75,350);c.lineTo(110,380);c.stroke()}
  // lamp
  c.fillStyle='#3a2a1a';c.fillRect(480,0,3,60);c.fillStyle=night?'#ffe8a0':'#d8c080';c.beginPath();c.moveTo(462,60);c.lineTo(500,60);c.lineTo(490,44);c.lineTo(472,44);c.fill();
  if(night){const g=c.createRadialGradient(481,70,10,481,70,300);g.addColorStop(0,'rgba(255,220,140,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(10,15,40,.35)';c.fillRect(0,0,W,H)}}

function drawAlley(c,t){sky(c,'#0e1020','#2a2038');brickWall(c,0,40,W,380,'#4a2a28','#2a1614');
  c.fillStyle='#1a1418';c.fillRect(0,420,W,120);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(0,420,W,4);
  // a hanging bulb
  c.strokeStyle='#111';c.lineWidth=2;c.beginPath();c.moveTo(480,0);c.lineTo(480,80);c.stroke();c.fillStyle='#ffe8a0';c.beginPath();c.arc(480,88,9,0,7);c.fill();
  const g=c.createRadialGradient(480,100,10,480,300,360);g.addColorStop(0,'rgba(255,220,140,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  // trash cans & boxes
  c.fillStyle='#5a6068';rr(c,60,350,60,72,6);c.fill();c.fillStyle='#6a7078';c.fillRect(54,344,72,10);
  c.fillStyle='#8a6a40';c.fillRect(830,360,90,62);c.fillRect(850,320,60,42);c.strokeStyle='#5a4020';c.strokeRect(830,360,90,62);
  // graffiti
  c.globalAlpha=.5;textC(c,tl('NO PAIN','SEM DOR'),220,200,40,'#3fa6c0','900','center',false);textC(c,'★',760,160,60,'#e05aa0','900','center',false);c.globalAlpha=1}

function drawGymBg(c,t){// old brick gym with machines along the wall
  c.fillStyle='#5a3a30';c.fillRect(0,0,W,H);brickWall(c,0,0,W,380,'#7a4a3a','#5a3228');
  c.fillStyle='#3a2a24';c.fillRect(0,380,W,160);c.fillStyle='#2a1e1a';for(let i=0;i<W;i+=80)c.fillRect(i,380,3,160);
  c.fillStyle='rgba(255,255,255,.06)';c.fillRect(0,380,W,6);
  // banner
  c.fillStyle='#d1262e';c.fillRect(300,30,360,64);c.fillStyle='#f0a430';c.fillRect(300,30,360,6);c.fillRect(300,88,360,6);
  textC(c,tl("SAL'S BOXING GYM",'GINÁSIO DO SAL'),480,62,34,'#fff');
  // posters
  c.fillStyle='#e8d8b0';c.fillRect(70,90,90,120);c.fillStyle='#2a2a2a';c.font='900 14px Impact';c.textAlign='center';c.fillText(tl('FIGHT','NOITE DE'),115,110);c.fillText(tl('NIGHT','LUTA'),115,128);
  c.fillStyle='#c0392b';c.beginPath();c.arc(115,170,24,0,7);c.fill();
  c.fillStyle='#e8d8b0';c.fillRect(800,100,100,110);c.fillStyle='#2a2a2a';c.fillText(tl('NEVER','NUNCA'),850,125);c.fillText(tl('GIVE UP','DESISTAS'),850,145);
  // windows with light
  for(let i=0;i<2;i++){c.fillStyle='#9fc8e0';c.fillRect(190+i*540,110,80,90);c.strokeStyle='#3a2a20';c.lineWidth=6;c.strokeRect(190+i*540,110,80,90)}
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,230,180,.1)');g.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=g;c.fillRect(0,0,W,H)}

function drawRain(c,t){c.strokeStyle='rgba(180,200,255,.35)';c.lineWidth=1.5;c.beginPath();for(let i=0;i<120;i++){const x=(i*97+t*300)%(W+100)-50,y=(i*53+t*900)%H;c.moveTo(x,y);c.lineTo(x-6,y+18)}c.stroke()}

function drawStreetNight(c,t){sky(c,'#0a0c1c','#2a2a48');
  // gym building with a lit sign
  c.fillStyle='#3a2a2a';c.fillRect(420,80,540,380);brickWall(c,420,80,540,380,'#4a3230','#2a1c1a');
  c.fillStyle='#ffd56a';c.globalAlpha=.85+Math.sin(t*9)*.1;c.fillRect(470,120,440,60);c.globalAlpha=1;textC(c,tl("SAL'S BOXING GYM",'GINÁSIO DO SAL'),690,150,34,'#d1262e','900','center',false);
  c.fillStyle='#ffe8a8';c.fillRect(600,240,120,220);c.fillStyle='rgba(255,220,140,.25)';c.beginPath();c.moveTo(600,460);c.lineTo(720,460);c.lineTo(780,540);c.lineTo(540,540);c.fill();
  c.fillStyle='#1a1a26';c.fillRect(0,460,W,80);c.fillStyle='#2a2a3a';c.fillRect(0,456,W,6);
  // street lamp
  c.fillStyle='#222';c.fillRect(150,150,8,310);c.fillRect(150,150,50,6);c.fillStyle='#fff0b0';c.beginPath();c.arc(196,162,10,0,7);c.fill()}

// ---------- the title screen: saved fighters ----------
const TITLE={hud:false,t:0,
  enter(){this.t=0;loadDB();S=null;startMusic('sad');{const a=$('arcadeLink');if(a)a.hidden=false};this.reopen()},
  leave(){{const a=$('arcadeLink');if(a)a.hidden=true}},
  reopen(){const ch=DB.chars.slice().sort((a,b)=>(b.saved||0)-(a.saved||0));
    const cards=ch.map(f=>`<div class="card" data-a="play" data-v="${f.id}"><b>${f.legend?'👑 ':''}${esc(f.name)}</b>${tl('Overall','Geral')} ${overall(f.stats)} · ${rankText(f.rank)}<br>${tl('Day','Dia')} ${f.day} · ${f.wins} ${tl('wins','vitórias')} · ${tl('Family','Família')} ${familyPctOf(f)}%<br><span class="sub">${f.legend?tl('World Champion','Campeão do Mundo'):TOURS.find(x=>!f.toursWon.includes(x.id))?.name||''}</span></div>`).join('');
    panel(`<p class="sub">${tl('From the back alleys to the world title','Dos becos ao título mundial')}</p>
      ${ch.length?`<h3>${tl('Your fighters','Os teus lutadores')}</h3><div class="grid">${cards}</div>`:''}
      <button class="b red" data-a="new">＋ ${tl('New fighter','Novo lutador')}</button>${ch.length?`<button class="b dark small" data-a="del">${tl('Delete a fighter…','Apagar um lutador…')}</button>`:''}<button class="b dark small" data-a="help">${tl('How to play','Como jogar')}</button><br><button class="b small ${LANG==='en'?'':'dark'}" data-a="lang" data-v="en">🇬🇧 English</button><button class="b small ${LANG==='pt'?'':'dark'}" data-a="lang" data-v="pt">🇵🇹 Português</button>`,
    {new:()=>{closePanel();S=newChar();setScene(STORY)},play:id=>{S=DB.chars.find(c=>c.id===id);if(!S)return;migrate(S);DB.cur=S.id;saveDB();setScene(TOWN)},
     lang:v=>setLang(v),del:()=>this.delMenu(),help:()=>helpPanel(()=>this.reopen())},'title');
    },
  delMenu(){panel(`<h2>${tl('Delete a fighter','Apagar um lutador')}</h2><p class="sub">${tl("This can't be undone.",'Isto não se pode desfazer.')}</p><div class="grid">${DB.chars.map(f=>`<button class="b dark small" data-a="d" data-v="${f.id}">🗑 ${esc(f.name)}</button>`).join('')}</div><button class="b" data-a="back">${tl('Back','Voltar')}</button>`,
    {back:()=>this.reopen(),d:id=>{const f=DB.chars.find(c=>c.id===id);panel(`<h2>${tl('Delete','Apagar')} ${esc(f.name)}?</h2><p>${tl(`All of ${esc(f.name)}'s progress will be gone forever.`,`Todo o progresso de ${esc(f.name)} desaparece para sempre.`)}</p><button class="b red" data-a="yes">${tl('Yes, delete','Sim, apagar')}</button><button class="b" data-a="no">${tl('No','Não')}</button>`,
      {yes:()=>{loadDB();DB.chars=DB.chars.filter(c=>c.id!==id);saveDB();this.reopen()},no:()=>this.reopen()})}})},
  update(dt){this.t+=dt},
  draw(c){const t=this.t;sky(c,'#120e1e','#3a1a2a');
    // spotlights
    for(let i=0;i<3;i++){const x=200+i*280+Math.sin(t*.6+i*2)*60;const g=c.createLinearGradient(x,0,480,420);g.addColorStop(0,'rgba(255,240,200,.22)');g.addColorStop(1,'rgba(255,240,200,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(x-20,0);c.lineTo(x+20,0);c.lineTo(560,440);c.lineTo(400,440);c.fill()}
    drawRing(c,t,1,true);
    const L=defaultLook();L.build=.6;drawBoxer(c,250,440,1.05,1,L,POSES.win,{});
    textC(c,tl('ROAD TO THE BELT','A ESTRADA DO CINTURÃO'),480,64,LANG==='pt'?54:64,'#ffd56a');}};
function familyPctOf(f){const s=S;S=f;const p=familyPct();S=s;return p}
function migrate(f){const d=newChar();for(const k in d)if(f[k]==null&&d[k]!=null)f[k]=d[k];
  for(const g of['rel','family','stats','look'])if(f[g]&&typeof f[g]==='object'){for(const k in d[g])if(f[g][k]==null)f[g][k]=d[g][k]}else f[g]=d[g];
  if(!Array.isArray(f.family.bought))f.family.bought=[];if(!Array.isArray(f.moves))f.moves=d.moves;if(!Array.isArray(f.toursWon))f.toursWon=[]}

function helpPanel(back){panel(LANG==='pt'?`<h2>Como jogar</h2>
  <p>📅 Cada dia tem <b>manhã, tarde e noite</b>. Cada sítio que visitas gasta tempo e energia. Dorme em casa para começar um novo dia.</p>
  <p>🏋️ No <b>ginásio</b>, treina nas máquinas para aumentar a Força, Velocidade, Resistência e Defesa. O treinador Sal ensina golpes novos quando estiveres pronto.</p>
  <p>🥊 <b>Lutas:</b> J jab · K direto · L gancho · I uppercut · U corpo · O soco cometa · Espaço/S defender · A/↓ esquivar. Ou usa os botões. Atenção ao <b>!</b> por cima do adversário: um <b style="color:#ffd56a">!</b> amarelo é um soco leve (podes defender ou bater primeiro); um <b style="color:#ff6a55">!</b> vermelho é um soco forte: defende ou esquiva! Carregar nos botões sem parar não resulta: ficas cansado e o adversário protege-se e contra-ataca.</p>
  <p>⬇️ Se caíres, <b>clica/toca/carrega no Espaço depressa</b> para te levantares antes do 10. A família, os amigos e o amor dão-te mais Coração.</p>
  <p>🏆 Ganha os cinco torneios para seres Campeão do Mundo e ajuda a tua família a 100% para acabar a história.</p>
  <button class="b" data-a="ok">OK</button>`:`<h2>How to play</h2>
  <p>📅 Every day has a <b>morning, afternoon and evening</b>. Each place you visit uses up time and energy. Sleep at home to start a new day.</p>
  <p>🏋️ At the <b>gym</b>, train on the machines to grow your Power, Speed, Stamina and Defense. Coach Sal teaches new punches when you are ready.</p>
  <p>🥊 <b>Fights:</b> J jab · K cross · L hook · I uppercut · U body · O comet punch · Space/S block · A/↓ dodge. Or use the buttons. Watch for the <b>!</b> above your opponent: a yellow <b style="color:#ffd56a">!</b> is a light punch (block it or hit first); a red <b style="color:#ff6a55">!</b> is a big punch: block or dodge it! Mashing the buttons doesn't work: you get tired, and your opponent covers up and hits back.</p>
  <p>⬇️ If you get knocked down, <b>click/tap/press Space fast</b> to get up before 10. Family, friends and love give you more Heart.</p>
  <p>🏆 Win the five tournaments to become World Champion, and help your family 100% to finish the story.</p>
  <button class="b" data-a="ok">OK</button>`,{ok:back})}

function drawRing(c,t,tier=0,title){const cols=[['#2a5fd0','#d1262e'],['#1f6a4a','#f0a430'],['#7a1a2a','#f4f1ea'],['#2a2a6a','#c0d8ff'],['#3a2a0a','#ffd56a']][tier%5];
  // canvas floor
  c.fillStyle=title?'#2a2238':'#d8d0c0';c.beginPath();c.moveTo(40,400);c.lineTo(920,400);c.lineTo(960,470);c.lineTo(0,470);c.fill();
  c.fillStyle=cols[0];c.fillRect(0,470,W,30);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,500,W,40);
  // posts and ropes
  c.fillStyle='#ddd';c.fillRect(40,250,14,160);c.fillRect(906,250,14,160);
  for(let i=0;i<3;i++){c.strokeStyle=i===1?cols[1]:'#f4f1ea';c.lineWidth=5;c.beginPath();c.moveTo(47,262+i*44);c.quadraticCurveTo(480,268+i*44+Math.sin(t*2+i)*2,913,262+i*44);c.stroke()}}

// ---------- the story ----------
const STORY_PANELS=[
  {draw:(c,t)=>{drawHome(c,t,null,true);const P=PEOPLE;drawPerson(c,640,440,1,-1,P.mom.look,{t,mouth:'set'});drawPerson(c,350,410,1,1,P.bia.look,{t,eyes:'shut'});drawPerson(c,430,410,1,1,P.tito.look,{t,eyes:'shut',ph:1})},
   text:'At the edge of the big city lived a family with very little money.'},
  {draw:(c,t)=>{drawHome(c,t,null,true);drawPerson(c,470,440,1.2,1,PEOPLE.mom.look,{t,mouth:'set'});c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,W,H);textC(c,tl('BILLS','CONTAS'),700,200,48,'#ff6a55')},
   text:'Mom worked two jobs, day and night, but the bills kept piling up on the table.'},
  {draw:(c,t)=>{drawAlley(c,t);const L=Object.assign(defaultLook(),{});const ph=Math.sin(t*3);
    drawBoxer(c,380,450,.95,1,Object.assign({},L,{gloves:L.skin,trunks:'#4a4a5a',trim:'#4a4a5a'}),ph>0?POSES.jab:POSES.guard,{});
    drawBoxer(c,600,450,.95,-1,OPP.tony.look,ph>0?POSES.hit:POSES.guard,{});
    for(let i=0;i<4;i++)drawPerson(c,120+i*30+(i>1?640:0),450,.75,i>1?-1:1,{skin:SKINS[i+1],hairStyle:i,hairCol:'#222',shirt:['#444','#553','#335','#533'][i],pants:'#222'},{t,ph:i,mouth:'grit'})},
   text:'The eldest son wanted to help. So he fought in the back alleys for a few coins, the best he could.'},
  {draw:(c,t)=>{drawStreetNight(c,t);const L=defaultLook();drawPerson(c,300+Math.min(t,3)*40,470,1,1,{skin:L.skin,hairStyle:0,hairCol:L.hairCol,shirt:'#5a5a6a',pants:'#3a3a4a'},{t,mouth:'set'});drawRain(c,t)},
   text:'One rainy night, bruised and tired, he walked past an old gym with its lights still on...'},
  {draw:(c,t)=>{drawGymBg(c,t);const L=defaultLook();drawPerson(c,330,480,1.15,1,{skin:L.skin,hairStyle:0,hairCol:L.hairCol,shirt:'#5a5a6a',pants:'#3a3a4a'},{t,mouth:'set'});drawPerson(c,640,480,1.15,-1,PEOPLE.sal.look,{t,mouth:'set'})},
   talk:[{who:'hero',text:'Sir... please. Teach me to box. My family needs me.'},
     {who:'sal',text:"Hmph. I've seen you fight in the alleys. Lots of heart. No technique at all."},
     {who:'sal',text:"Heart I can't teach. Technique I can. Be here tomorrow at six. Don't be late."},
     {who:'sal',text:"What's your name, kid?"}]}];
const STORY={hud:false,t:0,i:0,
  enter(){this.i=0;this.t=0;startMusic('sad');this.show();
    view.innerHTML='<button class="b dark small" id="skipStory" style="position:absolute;right:8px;top:46px">'+tl('Skip story ▸▸','Saltar história ▸▸')+'</button>';$('skipStory').onclick=()=>{dlg.open=false;dlg.done=null;$('dialog').classList.remove('open');uiEl.classList.remove('talking');setScene(CREATE)}},
  show(){const P=STORY_PANELS[this.i];this.t=0;const next=()=>{this.i++;if(this.i>=STORY_PANELS.length)setScene(CREATE);else this.show()};
    if(P.talk)say(P.talk,next);else say([{who:'none',text:P.text}],next)},
  update(dt){this.t+=dt},
  draw(c){STORY_PANELS[Math.min(this.i,STORY_PANELS.length-1)].draw(c,this.t);
    // comic frame
    c.strokeStyle='#111';c.lineWidth=14;c.strokeRect(0,0,W,H)}};

// ---------- name & look ----------
function diffButtons(){return['easy','normal','hard'].map(d=>`<button class="b small ${(S.diff||'normal')===d?'':'dark'}" data-a="diff" data-v="${d}">${{easy:tl('Easy','Fácil'),normal:tl('Normal','Normal'),hard:tl('Hard','Difícil')}[d]}</button>`).join('')}
const CREATE={hud:false,t:0,
  enter(){this.t=0;if(!S)S=newChar();if(S.name==='???')S.name='';this.open()},
  open(){const L=S.look;const sw=(arr,key)=>arr.map(v=>`<span class="sw ${L[key]===v?'on':''}" style="background:${v}" data-a="set" data-v="${key}|${v}"></span>`).join('');
    panel(`<h2>${tl('Your fighter','O teu lutador')}</h2>
      <div class="row"><input class="txt" id="nameIn" maxlength="14" placeholder="${tl('NAME','NOME')}" value="${esc(S.name)}" autocomplete="off" spellcheck="false"></div>
      <div class="row"><span class="lb">${tl('Skin','Pele')}</span>${sw(SKINS,'skin')}</div>
      <div class="row"><span class="lb">${tl('Hair','Cabelo')}</span>${HAIR_STYLES.map((h,i)=>`<button class="b small ${L.hairStyle===i?'':'dark'}" data-a="hair" data-v="${i}">${h}</button>`).join('')}</div>
      <div class="row"><span class="lb">${tl('Hair colour','Cor do cabelo')}</span>${sw(HAIRS,'hairCol')}</div>
      <div class="row"><span class="lb">${tl('Shorts','Calções')}</span>${sw(TRUNKS,'trunks')}</div>
      <div class="row"><span class="lb">${tl('Beard','Barba')}</span><button class="b small ${L.beard?'':'dark'}" data-a="beard">${L.beard?tl('Yes','Sim'):tl('No','Não')}</button></div>
      <div class="row"><span class="lb">${tl('Fights','Lutas')}</span>${diffButtons()}</div>
      <button class="b red" data-a="go">${tl('Start the journey ▸','Começar a jornada ▸')}</button>`,
    {set:v=>{const[k,c]=v.split('|');S.look[k]=c;if(k==='trunks')S.look.trim=c==='#f4f1ea'?'#d1262e':'#ffffff';this.keep()},hair:v=>{S.look.hairStyle=+v;this.keep()},beard:()=>{S.look.beard=!S.look.beard;this.keep()},diff:v=>{S.diff=v;this.keep()},
     go:()=>{const n=$('nameIn').value.trim().replace(/\s+/g,' ');if(!n){$('nameIn').focus();$('nameIn').style.borderColor='#ff6a55';return}S.name=n.slice(0,14);startCareer()}});
    const p=view.querySelector('.panel');p.style.left='auto';p.style.right='2%';p.style.transform='translate(0,-50%)';p.style.maxWidth='560px'},
  keep(){S.name=$('nameIn').value;this.open()},
  update(dt){this.t+=dt},
  draw(c){drawGymBg(c,this.t);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,W,H);
    drawBoxer(c,210,470,1.25,1,S.look,blendPose(POSES.guard,POSES.jab,Math.max(0,Math.sin(this.t*2.2))**8*.5),{})}};

function startCareer(){saveGame();setScene(TOWN,true);
  say([{who:'sal',text:'{name}, huh? Good name for a fighter. Listen up.'},
    {who:'sal',text:'Every day you get a morning, an afternoon and an evening. Use them well.'},
    {who:'sal',text:'Train here at the gym, eat well, and sleep at home. A tired, hungry fighter is a losing fighter.'},
    {who:'sal',text:"When you're ready I'll teach you real punches. And when you're strong enough, we enter the City Cup."},
    {who:'mom',text:"{name}, I heard you found a coach! I'm so proud of you. Just promise me you'll be careful."},
    {who:'nico',text:"Hey, champ! If you need money, I can get you shifts at the market where I work. Come by anytime!"}],()=>{S.flags.intro=true;saveGame()})}
