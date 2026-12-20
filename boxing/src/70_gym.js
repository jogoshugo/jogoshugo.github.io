// ===================== THE GYM: machines, mini-games and lessons =====================
const TRAIN_COST=12,LESSON_COST=15;
// how long a machine session lasts: longer trains more, but uses more energy (20 s is the standard session)
const DURS=[{s:10,e:7},{s:20,e:12},{s:30,e:17},{s:45,e:24}];
const durCost=s=>(DURS.find(d=>d.s===s)||DURS[1]).e;
function trainGain(stat,perf){const st=S.stats[stat];let g=perf*3.0*(1-st/112);
  if(S.food<20)g*=.6;if(stat==='speed'&&S.gear.shoes)g*=1.1;if(S.legend)g*=.5;g=Math.max(.1,g);S.stats[stat]=Math.min(100,st+g);
  S.look.build=clamp((S.stats.power+S.stats.stamina-10)/120,0,1);return g}
function todayChallenge(){if(!S.challenge||S.challenge.day!==S.day){const m=pick(MACHINES);const st=S.stats;
  const tg={bench:Math.round(8+st.power/8),situps:Math.round(9+st.stamina/9),bag:Math.round(14+st.power/8),speedbag:Math.round(24+st.speed/4),rope:Math.round(12+st.defense/7),run:Math.round(7+st.stamina/12)}[m.id];
  S.challenge={day:S.day,m:m.id,target:tg,done:false}}return S.challenge}
// Sal's challenge is set for 20 s; a shorter or longer session scales it
function chTarget(ch){return Math.max(1,Math.round(ch.target*((MG&&MG.dur)||20)/20))}
const SCORE_UNIT={bench:'reps',situps:'sit-ups',bag:'points',speedbag:'hits',rope:'jumps',run:'seconds in the zone'};

const GYM={hud:true,t:0,sessions:0,
  enter(back){this.t=0;startMusic('gym');if(!back)this.sessions=0;this.reopen()},
  reopen(){updateHud();const ch=todayChallenge(),cm=MACHINES.find(m=>m.id===ch.m);const can=S.energy>=DURS[0].e;
    const mc=MACHINES.map(m=>`<div class="card ${can?'':'off'}" data-a="${can?'m':''}" data-v="${m.id}"><b>${m.icon} ${m.name}</b>${tl('Trains','Treina')} <span class="c">${STAT_NAMES[m.stat]}</span> (${S.stats[m.stat].toFixed(0)})<br><span class="sub">${tl('Best','Recorde')}: ${S.best[m.id]||0} ${SCORE_UNIT[m.id]}</span></div>`).join('');
    const ls=LESSONS.filter(l=>!S.moves.includes(l.id)).slice(0,2).map(l=>{const okS=Object.keys(l.req).every(k=>S.stats[k]>=l.req[k]),okT=!l.needTour||S.toursWon.includes(l.needTour),ok=okS&&okT&&S.energy>=LESSON_COST;
      const need=Object.keys(l.req).map(k=>`<span class="${S.stats[k]>=l.req[k]?'c':'r'}">${STAT_NAMES[k]} ${l.req[k]}</span>`).join(', ')+(l.needTour?`, <span class="${okT?'c':'r'}">${tl('win the Regional','ganhar o Regional')}</span>`:'');
      return`<div class="card ${ok?'':'off'}" data-a="${ok?'lesson':''}" data-v="${l.id}"><b>🥊 ${l.name}</b>${l.teach}<br>${tl('Needs','Precisa de')}: ${need}</div>`}).join('');
    panel(`<h2>${tl("Sal's Gym",'Ginásio do Sal')}</h2><p class="sub">${tl('Pick a machine, then how long to train: the longer you train, the more you improve and the more energy you use.','Escolhe uma máquina e quanto tempo queres treinar: quanto mais tempo, mais melhoras e mais energia gastas.')} ${this.sessions?tl('Leaving the gym will use up this part of the day.','Sair do ginásio gasta esta parte do dia.'):''}</p>
      <p>📣 <b>${tl("Sal's challenge today:",'Desafio do Sal para hoje:')}</b> ${cm.name}, ${ch.target} ${SCORE_UNIT[ch.m]} ${tl('in 20 s','em 20 s')} ${ch.done?tl('✅ done!','✅ feito!'):tl('→ reward $10 and extra training','→ prémio $10 e treino extra')}</p>
      <div class="grid">${mc}</div>${ls?`<h3>${tl('Lessons with Coach Sal','Aulas com o treinador Sal')} (${LESSON_COST} ${tl('energy','energia')})</h3><div class="grid">${ls}</div>`:`<p class="sub">${tl('You have learned every move Sal knows!','Já aprendeste todos os golpes que o Sal sabe!')}</p>`}
      <div class="foot"><button class="b dark" data-a="out">⬅ ${tl('Leave the gym','Sair do ginásio')}</button></div>`,
    {m:id=>pickDur(id),lesson:id=>startLesson(id),out:()=>{if(this.sessions){spendTime(1)}setScene(TOWN)}},'wide');},
  update(dt){this.t+=dt},
  draw(c){drawGymBg(c,this.t);drawGymProps(c,this.t);drawPerson(c,860,490,1,-1,PEOPLE.sal.look,{t:this.t})}};
function drawGymProps(c,t){// heavy bag + speed bag + bench along the back
  c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(120,0);c.lineTo(120,180);c.stroke();c.fillStyle='#8a2a1a';rr(c,92,180,56,150,22);c.fill();c.fillStyle='#6a1a10';c.fillRect(92,210,56,6);c.fillRect(92,290,56,6);
  c.fillStyle='#5a3a2a';c.fillRect(180,240,120,10);c.fillStyle='#d1262e';c.beginPath();c.ellipse(240,262,14,18,0,0,7);c.fill();
  c.fillStyle='#333';c.fillRect(640,330,160,16);c.fillRect(650,346,10,60);c.fillRect(780,346,10,60);c.fillStyle='#888';c.fillRect(640,260,6,80);c.fillRect(794,260,6,80);c.fillStyle='#bbb';c.fillRect(620,268,200,6);
  c.fillStyle='#222';c.beginPath();c.arc(630,271,22,0,7);c.arc(810,271,22,0,7);c.fill()}

// ---------- mini-game engine ----------
let MG=null;
function pickDur(id){const m=MACHINES.find(x=>x.id===id);GYM.lastDur=GYM.lastDur||20;
  panel(`<h2>${m.icon} ${m.name}</h2><p class="sub">${tl('Trains','Treina')} <span class="c">${STAT_NAMES[m.stat]}</span> · ${tl('Energy','Energia')}: <b>${Math.round(S.energy)}</b></p><p>${tl('How long do you want to train?','Quanto tempo queres treinar?')}</p>
    ${DURS.map(d=>`<button class="b ${d.s===GYM.lastDur?'':'dark'}" data-a="go" data-v="${d.s}" ${S.energy>=d.e?'':'disabled'}>⏱ ${d.s} s<br><small>−${d.e} ${tl('energy','energia')}</small></button>`).join('')}
    <p class="sub">${tl('Longer sessions train more, but tire you more.','Treinos mais longos treinam mais, mas cansam mais.')}</p><div class="foot"><button class="b dark" data-a="back">⬅ ${tl('Back','Voltar')}</button></div>`,
  {go:v=>{GYM.lastDur=+v;startMini(id,+v)},back:()=>GYM.reopen()})}
function startMini(id,dur=20){const cost=durCost(dur);if(S.energy<cost)return;useEnergy(cost);GYM.sessions++;MG=Object.assign({id,dur,t:0,count:3,score:0,time:id==='bag'?99:dur,done:false,fx:[],msg:''},MINIS[id].init());
  if(id==='bag')MG.max=Math.max(4,Math.round(12*dur/20));setScene(MINI);
  const m=MACHINES.find(x=>x.id===id);say([{who:'sal',text:m.how}],()=>{MG.ready=true})}
function mgPop(txt,x,y,col='#ffd56a'){MG.fx.push({txt,x,y,col,t:0})}
const MINI={hud:false,
  enter(){closePanel();const id=MG.id;
    if(id==='speedbag')showPad(true,[{k:'left',t:'◀',s:tl('LEFT','ESQ')}],[{k:'right',t:'▶',s:tl('RIGHT','DIR')}]);
    else if(id==='run')showPad(true,[{k:'left',t:'◀',s:tl('LEFT','ESQ')}],[{k:'right',t:'▶',s:tl('RIGHT','DIR')}]);
    else if(id==='situps')showPad(true,[],[{k:'up',t:'▲',s:tl('UP','CIMA')},{k:'down',t:'▼',s:tl('DOWN','BAIXO')}])},
  update(dt){if(!MG.ready||MG.done)return;if(MG.count>0){const b=Math.ceil(MG.count);MG.count-=dt;if(Math.ceil(MG.count)!==b&&MG.count>0)sfx('count');if(MG.count<=0){sfx('bell');MG.msg=''}return}
    MG.t+=dt;if(MG.time<99){MG.time-=dt;if(MG.time<=0){MG.time=0;finishMini();return}}
    MINIS[MG.id].update(dt);for(const f of MG.fx)f.t+=dt;MG.fx=MG.fx.filter(f=>f.t<1)},
  draw(c){drawGymBg(c,0);c.fillStyle='rgba(10,8,16,.35)';c.fillRect(0,0,W,H);c.fillStyle='#16121e';c.fillRect(0,0,W,96);MINIS[MG.id].draw(c);
    // HUD
    const m=MACHINES.find(x=>x.id===MG.id);textC(c,m.name.toUpperCase(),480,36,30,'#ffd56a');
    textC(c,`${MG.score} ${MG.id==='run'?tl('s in zone','s na zona'):SCORE_UNIT[MG.id]}`,24,36,26,'#fff','900','left');if(MG.time<99)textC(c,`⏱ ${Math.ceil(MG.time)}`,760,36,28,MG.time<5?'#ff6a55':'#fff');
    const ch=S.challenge;if(ch&&ch.m===MG.id&&!ch.done){const tg=chTarget(ch);textP(c,`${tl("Sal's challenge",'Desafio do Sal')}: ${tg}`,480,68,15,MG.score>=tg?'#8fe36a':'#c8bda8','center')}
    for(const f of MG.fx){c.globalAlpha=1-f.t;textC(c,T(f.txt),f.x,f.y-f.t*40,26,f.col);c.globalAlpha=1}
    if(MG.ready&&MG.count>0)textC(c,Math.ceil(MG.count),480,270,120,'#ffd56a');
    if(MG.msg)textC(c,MG.msg,480,120,30,'#fff')},
  pointerDown(x,y){if(!this.live())return;const M=MINIS[MG.id];M.tap&&M.tap(x,y)},
  pointerMove(x,y){if(!this.live())return;const M=MINIS[MG.id];M.move&&M.move(x,y)},
  pointerUp(){const M=MINIS[MG.id];M.up&&M.up()},
  key(k){if(!this.live())return;const M=MINIS[MG.id];M.key&&M.key(k)},
  keyUp(k){const M=MINIS[MG.id];M.keyUp&&M.keyUp(k)},
  padDown(k){if(!this.live())return;const M=MINIS[MG.id];M.pad&&M.pad(k,true)},
  padUp(k){const M=MINIS[MG.id];M.pad&&M.pad(k,false)},
  live(){return MG&&MG.ready&&MG.count<=0&&!MG.done&&!dlg.open}};
function finishMini(){MG.done=true;sfx('bell3');showPad(false);const M=MINIS[MG.id],m=MACHINES.find(x=>x.id===MG.id);
  // performance is judged per 20 s; a longer session gives more training
  const k=(MG.dur||20)/20,perf=clamp(M.perf()/k,0.1,1.3);let gain=trainGain(m.stat,perf*k);if(MG.id==='rope'&&S.gear.rope)gain+=trainGain('defense',perf*k*.15);
  S.rel.sal=Math.min(100,S.rel.sal+1);
  const rec=MG.score>(S.best[MG.id]||0);if(rec)S.best[MG.id]=MG.score;
  const ch=S.challenge;let chMsg='';if(ch&&ch.m===MG.id&&!ch.done&&MG.score>=chTarget(ch)){ch.done=true;S.money+=10;const g2=trainGain(m.stat,.6);gain+=g2;chMsg=`<p>📣 <b>${tl('Challenge complete!','Desafio cumprido!')}</b> ${tl('+$10 and extra training.','+$10 e treino extra.')}</p>`;sfx('fanfare')}
  saveGame();
  const grade=perf>=1.1?tl('AMAZING!','INCRÍVEL!'):perf>=.85?tl('Great job!','Muito bem!'):perf>=.55?tl('Good work.','Bom trabalho.'):tl('Keep practising.','Continua a treinar.');
  setTimeout(()=>{panel(`<h2>${grade}</h2><p style="font-size:22px"><b>${MG.score}</b> ${SCORE_UNIT[MG.id]}${rec?tl(' — 🏅 new best!',' — 🏅 novo recorde!'):''}</p>
    <p>${STAT_NAMES[m.stat]} <span class="c">+${gain.toFixed(1)}</span> → ${S.stats[m.stat].toFixed(1)}</p>${chMsg}
    <p class="sub">${tl('Energy left','Energia que resta')}: ${Math.round(S.energy)}</p>
    <button class="b" data-a="again" ${S.energy>=durCost(MG.dur)?'':'disabled'}>${tl('Again','Outra vez')} (${MG.dur} s, −${durCost(MG.dur)} ${tl('energy','energia')})</button><button class="b dark" data-a="back">${tl('Back to the gym','Voltar ao ginásio')}</button>`,
    {again:()=>{closePanel();startMini(MG.id,MG.dur)},back:()=>{setScene(GYM,true)}})},700)}

// helper: the hero lying down (bench) or doing sit-ups, drawn from simple parts
// the fighter seen from behind (speed bag): back, head, arms up to the gloves
function drawBackView(c,x,L,g1,g2){const skin=L.skin,sd=shade(skin,-.18),b=L.build||0,sw=60+b*14;
  c.fillStyle=skin;c.beginPath();c.moveTo(x-sw,360);c.quadraticCurveTo(x-sw-6,560,x-sw+14,600);c.lineTo(x+sw-14,600);c.quadraticCurveTo(x+sw+6,560,x+sw,360);c.quadraticCurveTo(x,330,x-sw,360);c.fill();
  c.strokeStyle=sd;c.lineWidth=3;c.beginPath();c.moveTo(x,372);c.lineTo(x,520);c.stroke();
  c.fillStyle=L.trunks;rr(c,x-sw+6,500,sw*2-12,60,10);c.fill();c.fillStyle=L.trim||'#fff';c.fillRect(x-sw+6,500,sw*2-12,10);
  for(const[g,sx]of[[g1,x-sw+12],[g2,x+sw-12]]){const e=ik(sx,372,g.x,g.y+14,62,58,sx<x?-1:1);limb(c,sx,372,e.x,e.y,e.tx,e.ty,24+b*6,20+b*5,sd)}
  // back of the head
  c.fillStyle=skin;c.fillRect(x-14,320,28,30);c.beginPath();c.arc(x,300,34,0,7);c.fill();
  if(L.hairStyle!==5){c.fillStyle=L.hairCol;c.beginPath();c.arc(x,296,34,Math.PI*.95,Math.PI*2.05);c.lineTo(x+30,316);c.quadraticCurveTo(x,328,x-30,316);c.fill()}
  c.fillStyle=skin;c.beginPath();c.ellipse(x-34,304,6,9,0,0,7);c.ellipse(x+34,304,6,9,0,0,7);c.fill()}
function drawLying(c,x,y,L,torsoAng,armUp,o={}){const skin=L.skin,sd=shade(skin,-.2),b=L.build||0;c.save();c.translate(x,y);
  // legs: bent knees, feet on the floor
  limb(c,0,0,54,-46,92,6,17+b*4,15,sd);limb(c,0,0,50,-40,86,6,17+b*4,15,skin);
  c.fillStyle=L.shoes||'#222';rr(c,80,0,32,12,6);c.fill();
  // shorts over the top of the thighs
  c.strokeStyle=shade(L.trunks,-.12);c.lineWidth=30+b*4;c.lineCap='butt';c.beginPath();c.moveTo(-6,-2);c.lineTo(26,-24);c.stroke();c.lineCap='round';
  c.fillStyle=L.trunks;rr(c,-20,-19,38,38,9);c.fill();
  // torso pivots at the hips
  c.rotate(torsoAng);
  c.fillStyle=skin;rr(c,-110,-20,110,40,18);c.fill();c.fillStyle=L.trunks;c.fillRect(-12,-18,16,36);c.fillStyle=L.trim||'#fff';c.fillRect(-14,-18,5,36);
  // head
  c.save();c.translate(-128,-6);c.rotate(-Math.PI/2);drawHead(c,0,0,L,{eyes:o.eyes||'open',mouth:o.mouth||'grit',headX:0,headY:0},{sweat:o.sweat});c.restore();
  if(armUp!=null){// arms push the bar up (bench): armUp 0 = bar on the chest, 1 = arms straight
    const sx=-88,sy=-12,hx=-90,hy=sy-(26+armUp*50),e=ik(sx,sy,hx,hy,40,38,1);
    limb(c,sx,sy,e.x,e.y,e.tx,e.ty,15+b*6,13+b*4,sd);limb(c,sx+6,sy+2,e.x+6,e.y+2,e.tx,e.ty,16+b*6,14+b*4,skin);c.restore();return{hx:x+e.tx,hy:y+e.ty}}
  else{limb(c,-88,-14,-110,-34,-134,-24,13,12,skin)}// hands behind the head
  c.restore()}

// the pro rope is lighter: it spins faster from the start
function ropeBase(){return S.gear.rope?6.6:5.4}
const MINIS={
  // ---- BENCH PRESS: click fast to push the bar ----
  bench:{init:()=>({h:.2,low:0}),
    update(dt){MG.h-=dt*(.22+MG.score*.01);if(MG.h<=0){MG.h=0;MG.low+=dt;if(MG.low>1.6){MG.low=0;MG.h=.35;mgPop('Sal helps you!',480,180,'#ff8a7a');sfx('miss')}}else MG.low=0;
      if(MG.h>=1){MG.score++;MG.h=.12;sfx('clank');mgPop('+1',600,170)}},
    tap(){if(MG.t-(MG.lastTap||-1)<.07)return;MG.lastTap=MG.t;MG.h=Math.min(1.02,MG.h+.14*(1+S.stats.power/250))},key(k){if(k===' '||k==='Enter')this.tap()},
    perf:()=>MG.score/11,
    draw(c){const L=S.look;c.fillStyle='#333';c.fillRect(300,380,300,18);c.fillRect(320,398,12,70);c.fillRect(570,398,12,70);
      c.fillStyle='#888';c.fillRect(326,190,8,200);c.fillRect(566,190,8,200);c.fillStyle='#555';c.fillRect(318,282,24,8);c.fillRect(558,282,24,8);
      const hand=drawLying(c,560,372,L,0,MG.h,{sweat:MG.t>10,mouth:MG.h<.15?'ouch':'grit'});
      const by=hand.hy;c.fillStyle='#bbb';c.fillRect(300,by-4,320,8);c.fillStyle='#222';for(const x of[300,620]){rr(c,x-12,by-40,24,80,6);c.fill();rr(c,x-(x<400?26:-2),by-32,14,64,5);c.fill()}
      // power meter
      c.fillStyle='rgba(0,0,0,.5)';rr(c,820,150,40,260,10);c.fill();c.fillStyle=MG.h>.8?'#8fe36a':'#f0a430';rr(c,826,404-MG.h*248,28,MG.h*248,8);c.fill();
      textP(c,TOUCH?tl('TAP TAP TAP!','TOCA TOCA TOCA!'):tl('CLICK FAST! (or Space)','CLICA DEPRESSA! (ou Espaço)'),480,470,22,'#ffd56a','center','900')}},
  // ---- SIT-UPS: drag up and down ----
  situps:{init:()=>({a:0,aim:0,wasDown:true,drag:false,keyUp:false,keyDown:false}),
    update(dt){if(MG.keyUp)MG.aim=1;else if(MG.keyDown)MG.aim=0;const sp=dt*(2.6+S.stats.stamina/60);MG.a+=clamp(MG.aim-MG.a,-sp,sp);
      if(MG.a<.15)MG.wasDown=true;if(MG.a>.85&&MG.wasDown){MG.wasDown=false;MG.score++;sfx('good');mgPop('+1',380,180)}},
    tap(x,y){MG.drag=true;this.move(x,y)},move(x,y){if(!MG.drag&&!IN.down)return;MG.aim=clamp((420-y)/240,0,1)},up(){MG.drag=false},
    key(k){if(k==='ArrowUp'||k==='w')MG.keyUp=true;if(k==='ArrowDown'||k==='s')MG.keyDown=true},keyUp(k){if(k==='ArrowUp'||k==='w')MG.keyUp=false;if(k==='ArrowDown'||k==='s')MG.keyDown=false},
    pad(k,d){if(k==='up')MG.keyUp=d;if(k==='down')MG.keyDown=d},
    perf:()=>MG.score/17,
    draw(c){c.fillStyle='#2a6ad0';rr(c,240,410,460,22,8);c.fill();drawLying(c,520,402,S.look,MG.a*1.2,null,{mouth:MG.a>.5?'grit':'set',sweat:MG.t>8});
      // pointer guide
      c.fillStyle='rgba(0,0,0,.45)';rr(c,800,170,60,260,30);c.fill();c.fillStyle='#ffd56a';c.beginPath();c.arc(830,420-MG.a*240,22,0,7);c.fill();
      const goUp=MG.wasDown;textC(c,goUp?tl('▲ UP!','▲ CIMA!'):tl('▼ DOWN!','▼ BAIXO!'),830,goUp?140:460,26,goUp?'#8fe36a':'#ff9a6a');
      textP(c,TOUCH?tl('Hold your finger and drag up & down','Mantém o dedo e arrasta para cima e para baixo'):tl('Hold the mouse button and drag up & down (or ↑ ↓)','Carrega no rato e arrasta para cima e para baixo (ou ↑ ↓)'),480,500,19,'#ffd56a','center','900')}},
  // ---- HEAVY BAG: timing rings ----
  bag:{init:()=>({n:0,max:12,ring:null,gap:.6,swing:0,pose:0,pt:0,misses:0}),
    update(dt){MG.swing*=Math.pow(.05,dt);MG.pt=Math.max(0,MG.pt-dt);
      if(!MG.ring){MG.gap-=dt;if(MG.gap<=0){if(MG.n>=MG.max){finishMini();return}MG.n++;MG.ring={x:560+rnd(-26,26),y:rnd(200,330),r:90,sp:95+MG.n*9}}}
      else{MG.ring.r-=MG.ring.sp*dt;if(MG.ring.r<4){mgPop('MISS',MG.ring.x,MG.ring.y,'#ff6a55');sfx('miss');MG.ring=null;MG.gap=.45}}},
    tap(){const R=MG.ring;if(!R)return;const d=Math.abs(R.r-18);let p=0,t='MISS',col='#ff6a55';
      if(d<6){p=3;t='PERFECT!';col='#8fe36a';sfx('heavy')}else if(d<16){p=1;t='GOOD';col='#ffd56a';sfx('bag')}else sfx('miss');
      MG.score+=p;mgPop(t,R.x,R.y,col);if(p){MG.swing=p*.06;MG.pose=1-MG.pose;MG.pt=.18}MG.ring=null;MG.gap=.38},
    key(k){if(k===' '||k==='Enter'||k==='j'||k==='k')this.tap()},
    perf:()=>MG.score/30,
    draw(c){c.save();c.translate(560,40);c.rotate(MG.swing*Math.sin(MG.t*8));c.strokeStyle='#222';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(0,120);c.stroke();
      c.fillStyle='#8a2a1a';rr(c,-60,120,120,300,50);c.fill();c.fillStyle='#6a1a10';c.fillRect(-60,170,120,8);c.fillRect(-60,360,120,8);c.restore();
      drawBoxer(c,402,480,1,1,S.look,MG.pt>0?(MG.pose?POSES.cross:POSES.jab):POSES.guard,{});
      const R=MG.ring;if(R){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(R.x,R.y,18,0,7);c.stroke();c.fillStyle='rgba(255,213,106,.35)';c.fill();
        c.strokeStyle=Math.abs(R.r-18)<6?'#8fe36a':'#ffd56a';c.lineWidth=5;c.beginPath();c.arc(R.x,R.y,Math.max(1,R.r),0,7);c.stroke()}
      textP(c,`${tl('Target','Alvo')} ${MG.n}/${MG.max}`,760,470,18,'#c8bda8','center');textP(c,TOUCH?tl('Tap when the ring touches the circle','Toca quando o anel tocar no círculo'):tl('Click or Space when the ring touches the circle','Clica ou Espaço quando o anel tocar no círculo'),480,505,19,'#ffd56a','center','900')}},
  // ---- SPEED BAG: alternate left and right ----
  speedbag:{init:()=>({last:null,rb:0,ang:0,combo:0}),
    update(dt){MG.rb=Math.max(0,MG.rb-dt);MG.ang*=Math.pow(.004,dt)},
    hit(side){if(MG.rb>0){MG.combo=0;sfx('miss');mgPop('Too fast!',480,330,'#ff6a55');MG.rb=.2;return}
      if(side===MG.last){MG.combo=0;sfx('miss');mgPop('Switch hands!',480,330,'#ff6a55');MG.rb=.15;return}
      MG.last=side;MG.combo++;MG.score++;MG.rb=Math.max(.07,.16-MG.combo*.003);MG.ang=(side==='left'?-1:1)*.9;sfx('speedbag');if(MG.combo%10===0)mgPop(`${MG.combo} combo!`,480,140,'#8fe36a')},
    tap(x){this.hit(x<W/2?'left':'right')},key(k){if(['ArrowLeft','a','j'].includes(k))this.hit('left');if(['ArrowRight','d','k','l'].includes(k))this.hit('right')},pad(k,d){if(d)this.hit(k)},
    perf:()=>MG.score/70,
    draw(c){c.fillStyle='#5a3a2a';rr(c,330,150,300,22,6);c.fill();c.save();c.translate(480,172);c.rotate(MG.ang*Math.sin(MG.t*30));c.fillStyle='#d1262e';c.beginPath();c.ellipse(0,46,26,40,0,0,7);c.fill();c.fillStyle='#ff7a6a';c.beginPath();c.ellipse(-8,34,8,12,0,0,7);c.fill();c.restore();
      const L=S.look;const lp=MG.last==='left'&&MG.rb>0,rp=MG.last==='right'&&MG.rb>0;
      const g1={x:420+(lp?30:0),y:260-(lp?30:0)},g2={x:540-(rp?30:0),y:260-(rp?30:0)};drawBackView(c,480,L,g1,g2);
      drawGlove(c,g1.x,g1.y,26,L.gloves,false);drawGlove(c,g2.x,g2.y,26,L.gloves,false);
      textC(c,'◀',300,300,60,MG.last==='right'?'#8fe36a':'rgba(255,255,255,.4)');textC(c,'▶',660,300,60,MG.last!=='right'?'#8fe36a':'rgba(255,255,255,.4)');
      if(MG.combo>2)textC(c,`Combo ${MG.combo}`,480,400,30,'#ffd56a');
      textP(c,TOUCH?tl('Tap left, right, left, right... in rhythm','Toca esquerda, direita, esquerda, direita... com ritmo'):tl('← → ← → (or A / D) in rhythm','← → ← → (ou A / D) com ritmo'),480,490,20,'#ffd56a','center','900')}},
  // ---- JUMP ROPE: jump when the rope reaches your feet ----
  rope:{init:()=>({th:-Math.PI/2,sp:ropeBase(),air:0,trip:0,passed:false}),
    update(dt){if(MG.trip>0){MG.trip-=dt;return}MG.air=Math.max(0,MG.air-dt);const prev=MG.th;MG.th+=MG.sp*dt;
      const bottom=Math.PI/2;const p=((prev-bottom)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),n=((MG.th-bottom)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      if(n<p){// the rope just passed the feet
        if(MG.air>0){MG.score++;sfx('rope');MG.sp=Math.min(S.gear.rope?13:11.5,MG.sp+.18);if(MG.score%5===0)mgPop(`${MG.score}!`,480,150,'#8fe36a')}
        else{MG.trip=.7;sfx('miss');mgPop('Tripped!',480,170,'#ff6a55');MG.sp=Math.max(ropeBase(),MG.sp-1)}}},
    jump(){if(MG.air<=0&&MG.trip<=0){MG.air=Math.max(.28,.5-MG.sp*.02)}},
    tap(){this.jump()},key(k){if(k===' '||k==='ArrowUp'||k==='w')this.jump()},
    perf:()=>MG.score/26,
    draw(c){const jy=MG.air>0?Math.sin(MG.air/(.5-MG.sp*.02)*Math.PI)*34:0;const L=S.look;
      const cx=480,cy=470-jy;// rope as an ellipse around the hero
      const sn=Math.sin(MG.th),rx=Math.cos(MG.th);const front=Math.cos(MG.th)>0;
      // hands at the hips; the rope's middle swings from far above the head down to under the feet
      const hy=cy-97,hx=31,ry=sn>0?sn*(jy+2+97)*2:sn*300,hwob=rx*6;
      const drawRope=()=>{c.strokeStyle=S.gear.rope?'#ff5a4a':'#ffd56a';c.lineWidth=S.gear.rope?3:4;c.beginPath();c.moveTo(cx-hx-hwob,hy);c.quadraticCurveTo(cx,hy+ry,cx+hx+hwob,hy);c.stroke()};
      if(!front)drawRope();drawPerson(c,cx,cy,1.1,1,{skin:L.skin,hairStyle:L.hairStyle,hairCol:L.hairCol,shirt:'#f4f1ea',pants:L.trunks,shorts:true,beard:L.beard,shoes:L.shoes},{t:MG.t,mouth:MG.trip>0?'ouch':'smile'});
      if(front)drawRope();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(cx,474,40,7,0,0,7);c.fill();
      textP(c,TOUCH?tl('Tap to jump when the rope reaches your feet','Toca para saltar quando a corda chega aos pés'):tl('Space to jump when the rope reaches your feet','Espaço para saltar quando a corda chega aos pés'),480,505,20,'#ffd56a','center','900')}},
  // ---- TREADMILL: alternate to run, stay in the green zone ----
  run:{init:()=>({v:0,last:null,zone:4,zt:0,in:0,leg:0}),
    update(dt){MG.v=Math.max(0,MG.v-dt*2.4);MG.zt+=dt;const z=4+Math.sin(MG.zt*.45)*1.6+MG.t*.06;MG.zone=z;MG.leg+=MG.v*dt*2;
      if(MG.v>z-.9&&MG.v<z+.9){MG.in+=dt;MG.score=Math.floor(MG.in)}},
    step(s){if(s===MG.last){MG.v=Math.max(0,MG.v-.4);return}MG.last=s;MG.v=Math.min(10,MG.v+.55)},
    key(k){if(['ArrowLeft','a'].includes(k))this.step('l');if(['ArrowRight','d'].includes(k))this.step('r')},pad(k,d){if(d)this.step(k==='left'?'l':'r')},tap(x){this.step(x<W/2?'l':'r')},
    perf:()=>MG.in/13,
    draw(c){c.fillStyle='#333';rr(c,300,430,360,26,10);c.fill();c.fillStyle='#555';c.fillRect(620,300,14,140);c.fillStyle='#444';rr(c,600,290,60,24,6);c.fill();
      c.strokeStyle='#666';c.lineWidth=2;for(let i=0;i<10;i++){const x=300+((i*40-MG.leg*40)%360+360)%360;c.beginPath();c.moveTo(x,434);c.lineTo(x,452);c.stroke()}
      const L=S.look,ph=Math.sin(MG.leg*3);
      drawPerson(c,470,432-Math.abs(ph)*6,1.05,1,{skin:L.skin,hairStyle:L.hairStyle,hairCol:L.hairCol,shirt:'#f4f1ea',pants:L.trunks,shorts:true,beard:L.beard,shoes:L.shoes},{t:MG.t*3,mouth:'grit',run:MG.leg*3});
      // speed meter with the zone
      const mx=200,mw=560,y=110;c.fillStyle='rgba(0,0,0,.5)';rr(c,mx,y,mw,26,13);c.fill();
      c.fillStyle='rgba(80,200,90,.65)';c.fillRect(mx+(MG.zone-.9)/10*mw,y,1.8/10*mw,26);
      c.fillStyle='#ffd56a';c.beginPath();c.arc(mx+MG.v/10*mw,y+13,14,0,7);c.fill();
      textP(c,MG.v<MG.zone-.9?tl('Faster!','Mais depressa!'):MG.v>MG.zone+.9?tl('Slow down!','Mais devagar!'):tl('Perfect pace!','Ritmo perfeito!'),480,160,22,MG.v<MG.zone-.9||MG.v>MG.zone+.9?'#ff9a6a':'#8fe36a','center','900');
      textP(c,TOUCH?tl('Tap ◀ ▶ one after the other to run','Toca ◀ ▶ alternadamente para correr'):tl('← → one after the other to run (or A / D)','← → alternadamente para correr (ou A / D)'),480,505,20,'#ffd56a','center','900')}}};

// ---------- LESSONS: copy Sal's combo on the pads ----------
const LESSON_SCENE={hud:false,
  enter(){closePanel();const k=lessonKeys();showPad(true,k.includes('dodge')?[{k:'dodge',t:tl('DUCK','BAIXAR'),s:'A'}]:[],k.filter(m=>m!=='dodge').map(m=>({k:m,t:moveLabel(m),s:MOVES[m].key})))},
  update(dt){const L=LS;if(!L||L.done)return;L.t+=dt;L.pt=Math.max(0,L.pt-dt);
    if(L.phase==='show'){L.st+=dt;if(L.st>.55){L.st=0;L.si++;if(L.si<L.combo.length){sfx('whoosh')}else{L.phase='input';L.inT=0;L.pos=0}}}
    else if(L.phase==='input'){L.inT+=dt;if(L.inT>1.6)lessonFail('Too slow!')}
    else if(L.phase==='pause'){L.st+=dt;if(L.st>1)lessonNext()}},
  input(m){const L=LS;if(!L||L.phase!=='input')return;const want=L.combo[L.pos];L.pose=m;L.pt=.22;
    if(m===want){L.pos++;L.inT=0;sfx(m==='dodge'?'whoosh':'punch');if(L.pos>=L.combo.length){L.ok++;sfx('perfect');L.msg='YES!';L.phase='pause';L.st=0}}
    else lessonFail('Wrong punch!')},
  key(k){const map={j:'jab',k:'cross',l:'hook',i:'upper',u:'body',a:'dodge',ArrowDown:'dodge',o:'special'};const m=map[k];if(m&&lessonKeys().includes(m))this.input(m)},
  padDown(k){this.input(k)},
  draw(c){const L=LS;drawGymBg(c,0);c.fillStyle='rgba(10,8,16,.3)';c.fillRect(0,0,W,H);
    const hp=L.pt>0?(L.pose==='dodge'?POSES.dodge:POSES[MOVES[L.pose].pose]):POSES.guard;drawBoxer(c,370,480,1.05,1,S.look,hp,{});
    drawPerson(c,620,480,1.05,-1,Object.assign({},PEOPLE.sal.look),{t:L.t,mouth:'set'});
    // Sal's pads
    const show=L.phase==='show'&&L.si<L.combo.length?L.combo[L.si]:null,py=show==='body'?400:show==='upper'?340:show==='dodge'?250:300,px=show?548:566;
    c.strokeStyle='#3a4a6a';c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(605,330);c.lineTo(px+12,py+6);c.stroke();
    c.fillStyle=show?'#ffd56a':'#f0a430';c.beginPath();c.ellipse(px,py,18,24,0,0,7);c.fill();if(show){c.strokeStyle='#fff';c.lineWidth=3;c.stroke()}
    c.fillStyle='#16121e';c.fillRect(0,0,W,96);
    textC(c,LESSONS.find(x=>x.id===L.id).name.toUpperCase(),480,36,30,'#ffd56a');textP(c,tl(`Combo ${Math.min(L.ok+1,3)} of 3 · mistakes ${L.fails}/2`,`Combinação ${Math.min(L.ok+1,3)} de 3 · erros ${L.fails}/2`),480,66,16,'#c8bda8','center');
    // the combo strip
    const n=L.combo.length,x0=480-(n-1)*45;for(let i=0;i<n;i++){const m=L.combo[i],x=x0+i*90,lit=L.phase==='show'?i<=L.si:i<L.pos;
      c.fillStyle=lit?(L.phase==='show'?'#f0a430':'#4fbf6a'):'rgba(255,255,255,.12)';rr(c,x-40,100,80,54,10);c.fill();
      if(L.phase!=='input'||i<L.pos||L.phase==='show'){textC(c,m==='dodge'?tl('DUCK','BAIXAR'):moveLabel(m),x,120,15,'#fff');textP(c,m==='dodge'?'A':MOVES[m].key,x,141,13,'#1d0f08','center','900')}
      else textC(c,'?',x,127,26,'#fff')}
    if(L.phase==='input'){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(380,170,200,8);c.fillStyle='#ffd56a';c.fillRect(380,170,200*(1-L.inT/1.6),8);textP(c,tl('Your turn! Repeat the combo','A tua vez! Repete a combinação'),480,196,20,'#8fe36a','center','900')}
    else if(L.phase==='show')textP(c,tl('Watch Sal\'s pads...','Vê as manoplas do Sal...'),480,196,20,'#ffd56a','center','900');
    if(L.msg)textC(c,T(L.msg),480,250,40,L.msg==='YES!'?'#8fe36a':'#ff6a55')}};
let LS=null;
// short names that fit on the round buttons and in the combo strip
function moveLabel(m){return{jab:'JAB',cross:tl('CROSS','DIRETO'),hook:tl('HOOK','GANCHO'),upper:'UPPER',body:tl('BODY','CORPO'),special:tl('COMET','COMETA')}[m]||m.toUpperCase()}
function lessonKeys(){const L=LESSONS.find(x=>x.id===LS.id);const set=new Set(['jab','cross',...S.moves.filter(m=>m!=='counter'),...L.combo,L.id]);if(L.id==='counter'||L.id==='dodge')set.add('dodge');return[...set].filter(m=>m==='dodge'||MOVES[m])}
function startLesson(id){closePanel();const L=LESSONS.find(x=>x.id===id);useEnergy(LESSON_COST);GYM.sessions++;LS={id,ok:0,fails:0,t:0,done:false,pt:0,pose:'jab',msg:''};
  say([{who:'sal',text:L.teach},{who:'sal',text:"Watch my pads, then copy the combo. Three clean combos and it's yours. Two mistakes and we try another day."}],()=>{setScene(LESSON_SCENE);lessonNext(true)})}
function lessonNext(first){const L=LS,les=LESSONS.find(x=>x.id===L.id);L.msg='';if(!first&&L.ok>=3){lessonPass();return}
  const pool=lessonKeys();const len=les.len;const combo=les.combo.slice();while(combo.length<len)combo.push(pick(pool));if(L.ok>0)for(let i=0;i<L.ok;i++){const j=Math.floor(Math.random()*combo.length);combo[j]=pick(pool)}
  if(!combo.includes(les.id==='counter'?'dodge':les.id)&&les.id!=='counter')combo[combo.length-1]=les.id;L.combo=combo;L.phase='show';L.si=-1;L.st=.3;L.pos=0}
function lessonFail(msg){const L=LS;L.fails++;L.msg=msg;sfx('miss');if(L.fails>=2){L.done=true;showPad(false);
    setTimeout(()=>say([{who:'sal',text:"Not today, kid. Rest, train, and we'll try again. Even I needed a hundred tries."}],()=>setScene(GYM,true)),700)}else{L.phase='pause';L.st=0;L.ok=Math.max(0,L.ok)}}
function lessonPass(){const L=LS,les=LESSONS.find(x=>x.id===L.id);L.done=true;showPad(false);S.moves.push(les.id);S.rel.sal=Math.min(100,S.rel.sal+6);saveGame();sfx('fanfare');
  const how=(LANG==='pt'?{hook:'Carrega no L (ou no botão GANCHO) numa luta.',dodge:'Carrega no A ou ↓ (ou BAIXAR) mesmo antes de um soco chegar.',body:'Carrega no U (ou CORPO) numa luta.',upper:'Carrega no I (ou UPPERCUT) numa luta.',counter:'Esquiva um soco e responde logo para fazer o dobro do dano.',special:'Acerta socos para encher a barra do cometa e depois carrega no O (ou COMETA).'}:{hook:'Press L (or the HOOK button) in a fight.',dodge:'Press A or ↓ (or DUCK) just before a punch lands.',body:'Press U (or BODY) in a fight.',upper:'Press I (or UPPERCUT) in a fight.',counter:'Dodge a punch, then punch right away for double damage.',special:'Land punches to fill the comet bar, then press O (or COMET).'})[les.id];
  say([{who:'sal',text:"That's it! That's the one. You've earned it."},{who:'none',text:`🥊 ${tl('New skill','Nova técnica')}: ${les.name}! ${how}`}],()=>setScene(GYM,true))}
