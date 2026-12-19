// ===================== THE FIGHT =====================
const ROUND_T=45,PX=398,EX=548,FY=448,FS=1.12;
let F=null;
function playerFighter(){const st=S.stats,gl=1+.08*(S.gear.gloves||0);
  return mkFighter({hp:100+st.stamina+st.defense*.4,sta:100+st.stamina*1.2,regen:9+st.stamina*.11,dmg:(.45+st.power/110)*gl,spd:Math.max(.6,1.15-st.speed/180),def:1-st.defense/220,look:S.look})}
// how strong an opponent is: its own level, plus most of the player's extra training (so fights stay a challenge), plus the difficulty
const DIFFS={easy:{lv:-1.5,dmg:.8,tele:1.2,blk:-.06},normal:{lv:0,dmg:1,tele:1,blk:0},hard:{lv:1.5,dmg:1.05,tele:.85,blk:.06}};
function diffOf(){return DIFFS[S&&S.diff]||DIFFS.normal}
function enemyLevel(o,boost=0){const plv=(overall()-4)/3.9,base=o.lvl+boost;return Math.max(1,base+Math.max(0,plv-base)*.35+diffOf().lv)}
function enemyFighter(id,boost=0){const o=OPP[id],lv=enemyLevel(o,boost),e=4+lv*3.9,D=diffOf();
  const mod={brawler:{p:7,s:-8,d:-6,h:1.05},boxer:{p:0,s:0,d:6,h:1},speed:{p:-6,s:14,d:0,h:.95},counter:{p:-4,s:6,d:8,h:1},tank:{p:2,s:-10,d:8,h:1.25}}[o.style];
  const p=e+mod.p,s=e+mod.s,d=e+mod.d;
  const f=mkFighter({hp:(170+e*2.3)*mod.h*clamp(.7+lv*.02,.7,.9),sta:100+e,regen:9+e*.11,dmg:(.95+p/58)*1.25*clamp(.5+lv*.025,.5,.62)*D.dmg,spd:Math.max(.62,1.15-s/180),def:1-d/240,look:o.look});
  f.ai={lvl:lv,style:o.style,tele:Math.max(.22,clamp(.6-lv*.022,.2,.6)*D.tele),block:clamp(.2+d/260+D.blk,.12,.58)*(o.style==='counter'?.7:1),dodge:o.style==='counter'?.22:o.style==='speed'?.15:.05,aggr:{brawler:1.4,boxer:1.1,speed:1.3,counter:.85,tank:.9}[o.style]*(1+lv*.035),think:1.2,
    moves:{brawler:['jab','cross','hook','hook','upper'],boxer:['jab','jab','cross','body','hook'],speed:['jab','jab','jab','cross','body'],counter:['jab','cross','upper','hook'],tank:['jab','cross','body','body','hook','upper']}[o.style].filter(m=>lv>=3||!['upper','hook'].includes(m))};
  return f}
function mkFighter(o){return{maxHp:o.hp,hp:o.hp,maxSta:o.sta,sta:o.sta,regen:o.regen,dmg:o.dmg,spd:o.spd,def:o.def,look:o.look,
  st:'idle',t:0,mv:null,dur:0,downs:0,pts:0,landed:0,thrown:0,flash:0,inv:false,blockHeld:false,pose:POSES.guard,poseFrom:POSES.guard,poseT:1,bob:Math.random()*6,queued:null}}

function startFight(cfg){closePanel();const o=OPP[cfg.opp];
  F={cfg,O:o,P:playerFighter(),E:enemyFighter(cfg.opp,cfg.boost||0),round:1,clock:ROUND_T,phase:'intro',t:0,fx:[],shake:0,stop:0,comet:0,counterT:0,
    count:0,downWho:null,mash:0,mashNeed:100,recent:[],introT:0,tier:Math.max(0,cfg.arena),crowd:[],kos:0,result:null,nico:S.rel.nico>=60,dodgeCd:0};
  for(let i=0;i<70;i++)F.crowd.push({x:rnd(0,W),r:Math.floor(rnd(0,3)),c:pick(['#3a2a4a','#2a3a4a','#4a2a2a','#2a4a3a','#4a4a2a']),ph:rnd(0,7)});
  setScene(FIGHT)}
const FIGHT={hud:false,
  enter(){startMusic('fight');$('corner').classList.add('low');sfx('crowd',1.3);const has=m=>S.moves.includes(m);
    showPad(true,[{k:'block',t:tl('BLOCK','DEFESA'),s:tl('Space','Espaço')},{k:'dodge',t:tl('DUCK','BAIXAR'),s:'A',cls:has('dodge')?'':'lock'}],
      [{k:'jab',t:'JAB',s:'J'},{k:'cross',t:tl('CROSS','DIRETO'),s:'K'},{k:'hook',t:tl('HOOK','GANCHO'),s:'L',cls:has('hook')?'':'lock'},{k:'upper',t:'UPPER',s:'I',cls:has('upper')?'':'lock'},{k:'body',t:tl('BODY','CORPO'),s:'U',cls:has('body')?'':'lock'},{k:'special',t:tl('COMET','COMETA'),s:'O',cls:'sp'+(has('special')?'':' lock')}]);
    const o=F.O,cfg=F.cfg;const title=cfg.kind==='tour'?`${TOURS.find(t=>t.id===cfg.tour).name} · ${roundName(cfg.idx)}`:cfg.kind==='street'?tl('Back alley fight','Luta no beco'):cfg.kind==='defense'?tl('World title defense','Defesa do título mundial'):tl('Exhibition','Exibição');
    F.title=title;
    const lines=[{who:'ann',text:tl(`${title}! In the blue corner... ${o.name}${o.nick?` "${o.nick}"`:''}! And in the red corner... {name}!`,`${title}! No canto azul... ${o.name}${o.nick?` "${o.nick}"`:''}! E no canto vermelho... {name}!`)},{who:'sal',text:`${STYLE_INFO[o.style]}${S.moves.includes('dodge')?'':tl(' Keep your guard up: hold BLOCK when you see the "!"',' Mantém a guarda: carrega em DEFESA quando vires o "!"')}`}];
    if(o.rival&&cfg.idx===2&&cfg.tour==='national')lines.push({who:'dante',text:"This time there's no luck to save you, alley rat."});
    if(o.champ)lines.push({who:'kane',text:'Come then. Show me this famous heart.'});
    say(lines,()=>{F.phase='ready';F.t=0})},
  leave(){showPad(false);$('corner').classList.remove('low')},
  update(dt){if(!F)return;F.t+=dt;F.shake=Math.max(0,F.shake-dt*30);for(const f of F.fx)f.t+=dt;F.fx=F.fx.filter(f=>f.t<(f.life||.9));
    if(F.stop>0){F.stop-=dt;return}
    for(const f of[F.P,F.E]){f.poseT=Math.min(1,f.poseT+dt*14);f.flash=Math.max(0,f.flash-dt*4)}
    if(F.phase==='ready'){if(F.t>1.2){F.phase='fight';sfx('bell');fxText('FIGHT!',480,200,'#ffd56a',60,1.2)}idleAnim(dt);return}
    if(F.phase==='fight'){F.clock-=dt;if(F.clock<=0){F.clock=0;endRound();return}
      F.counterT=Math.max(0,F.counterT-dt);F.dodgeCd=Math.max(0,F.dodgeCd-dt);
      stepFighter(F.P,F.E,dt,true);stepFighter(F.E,F.P,dt,false);enemyAI(dt);idleAnim(dt)}
    else if(F.phase==='down')stepDown(dt);
    else if(F.phase==='between'){F.bt-=dt;if(F.bt<=0)startRound()}},
  draw(c){drawFight(c)},
  key(k){if(!F||F.phase!=='fight'){if(F&&F.phase==='down'&&F.downWho==='P'&&(k===' '||k==='Enter'||k.length===1))mashUp();return}
    const map={j:'jab',k:'cross',l:'hook',i:'upper',u:'body',o:'special'};if(map[k])playerPunch(map[k]);
    if(k===' '||k==='s')setBlock(true);if(k==='a'||k==='ArrowDown')playerDodge()},
  keyUp(k){if(k===' '||k==='s')setBlock(false)},
  padDown(k){if(!F)return;if(F.phase==='down'&&F.downWho==='P'){mashUp();return}if(F.phase!=='fight')return;if(k==='block')setBlock(true);else if(k==='dodge')playerDodge();else playerPunch(k)},
  padUp(k){if(k==='block')setBlock(false)},
  pointerDown(){if(F&&F.phase==='down'&&F.downWho==='P')mashUp()}};

// a big punch (red "!") can't be stopped by punching first: block it or duck it. Early opponents don't have them yet.
function bigPunch(f){return!!(f.mv&&MOVES[f.mv].big&&(!f.ai||f.ai.lvl>=5))}
function setPose(f,p){if(f.pose===p)return;f.poseFrom=blendPose(f.poseFrom,f.pose,f.poseT);f.pose=p;f.poseT=0}
function curPose(f){return f.poseT>=1?f.pose:blendPose(f.poseFrom,f.pose,ease(f.poseT))}
function idleAnim(dt){for(const f of[F.P,F.E])f.bob+=dt*(f.st==='idle'?5:3)}
function fxText(txt,x,y,col='#fff',size=30,life=.9){F.fx.push({txt,x,y,col,size,t:0,life})}
function spark(x,y,big){F.fx.push({spark:1,x,y,t:0,life:.25,big})}

function setBlock(on){const P=F.P;P.blockHeld=on;if(on&&P.st==='idle'){P.st='block';setPose(P,POSES.block)}if(!on&&P.st==='block'){P.st='idle';setPose(P,POSES.guard)}}
function playerPunch(m){const P=F.P;if(!S.moves.includes(m)){if(MOVES[m])fxText('Not learned yet',PX,250,'#c8bda8',18);return}
  if(m==='special'&&F.comet<100){fxText('Charge the comet!',PX,250,'#ff9a8a',18);return}
  // out of breath: the arms are too heavy to punch until some stamina comes back
  if(m!=='special'&&P.sta<MOVES[m].sta*.6){if(F.t-(F.tiredMsg||-9)>.8){F.tiredMsg=F.t;fxText('TOO TIRED! Breathe...',PX,240,'#6ad0ff',20)}return}
  if(P.st==='rec'&&P.t>P.dur*.45){P.queued=m;return}
  if(P.st!=='idle'&&P.st!=='block')return;startPunch(P,m,0)}
function startPunch(f,m,tele){const M=MOVES[m];const tired=f.sta<12?1.35:1;if(f===F.P){F.recent.push(F.t);F.recent=F.recent.filter(x=>F.t-x<1.4)}f.st='wind';f.mv=m;f.t=0;f.tele=tele;f.dur=M.wind*f.spd*tired+tele;f.thrown++;
  f.sta=Math.max(0,f.sta-M.sta);setPose(f,POSES[M.wpose]);if(f===F.P&&m==='special')F.comet=0;sfx('whoosh')}
function playerDodge(){const P=F.P;if(!S.moves.includes('dodge')||F.dodgeCd>0)return;if(P.st!=='idle'&&P.st!=='block'&&!(P.st==='rec'&&P.t>P.dur*.5))return;
  P.st='dodge';P.t=0;P.dur=.42*(S.gear.shoes?.9:1);P.blockHeld=false;setPose(P,POSES.dodge);F.dodgeCd=.18;sfx('whoosh')}
function stepFighter(f,o,dt,isP){f.t+=dt;
  if(f.st!=='wind'&&f.st!=='strike')f.sta=Math.min(f.maxSta,f.sta+f.regen*dt*(f.st==='block'?.6:1)*(isP&&F.nico?1.1:1));
  switch(f.st){
    case'wind':if(f.t>=f.dur){f.st='strike';f.t=0;f.dur=.11;setPose(f,POSES[MOVES[f.mv].pose]);resolveHit(f,o,f.mv)}break;
    case'strike':if(f.t>=f.dur){f.st='rec';f.t=0;f.dur=MOVES[f.mv].rec*f.spd*(f.bounced?1.6:1);f.bounced=0}break;
    case'rec':if(f.t>=f.dur*.4&&f.pose!==POSES.guard)setPose(f,POSES.guard);
      if(f.t>=f.dur){f.st='idle';if(f.queued){const q=f.queued;f.queued=null;startPunch(f,q,f.ai?.12:0)}else if(isP&&f.blockHeld){f.st='block';setPose(f,POSES.block)}}break;
    case'dodge':f.inv=f.t>.03&&f.t<f.dur*.85;if(f.t>=f.dur){f.st='idle';f.inv=false;setPose(f,POSES.guard);if(isP&&f.blockHeld){f.st='block';setPose(f,POSES.block)}}break;
    case'hit':if(f.t>=f.dur){f.st='idle';setPose(f,f.sta<20?POSES.tired:POSES.guard);if(isP&&f.blockHeld){f.st='block';setPose(f,POSES.block)}}break;
    case'eblock':if(f.t>=f.dur){f.st='idle';setPose(f,POSES.guard);if(f.punish){f.punish=false;const op=f.ai.moves.filter(m=>m!=='body');startPunch(f,pick(op),f.ai.tele*.75)}}break;
    case'idle':if(f.sta<20&&f.pose===POSES.guard)setPose(f,POSES.tired);if(f.sta>=30&&f.pose===POSES.tired)setPose(f,POSES.guard);break}}

function resolveHit(a,d,m){const M=MOVES[m],isP=a===F.P,dx=isP?EX-40:PX+40;
  if(d.st==='dodge'&&d.inv){fxText('DODGED!',isP?EX:PX,190,'#8fe36a',26);sfx('whoosh');if(!isP&&S.moves.includes('counter')){F.counterT=1.1;fxText('COUNTER NOW!',PX,150,'#ffd56a',22)}
    if(isP){a.st='rec';a.t=0;a.dur=M.rec*a.spd*1.4}return}
  let dmg=M.dmg*a.dmg*(a.sta<12?.5:1)*d.def,blocked=false,tags=[];
  const blocking=d.st==='block'||d.st==='eblock';
  if(blocking){blocked=true;dmg*=M.low?.6:(1-.85*(1-(M.guardBreak||0)*(isP?1:.6)));d.sta=Math.max(0,d.sta-M.dmg*(isP?.8:.4))}
  // a light punch (yellow "!") can be beaten to the punch; a big one (red "!") can only be stopped by an uppercut: block or duck it!
  let armored=false;
  if(d.st==='wind'&&!blocking){if(m==='upper'||isP&&F.counterT>0||!bigPunch(d)&&!(isP&&F.recent.length>=3)){dmg*=m==='upper'?2:1.3;tags.push(m==='upper'?'CLEAN UPPERCUT!':'INTERRUPTED!');d.st='hit';d.t=0;d.dur=.3}
    else{armored=true;dmg*=.6;if(isP)fxText('HE PUNCHES THROUGH!',EX,170,'#ff9a8a',20,.8)}}
  if(isP&&F.counterT>0&&!blocked){dmg*=2;tags.push('COUNTER!');F.counterT=0}
  if(M.staDmg&&!blocked)d.sta=Math.max(0,d.sta-M.staDmg);
  d.hp=Math.max(0,d.hp-dmg);a.pts+=blocked?dmg*.5:dmg;if(!blocked)a.landed++;
  const hx=isP?EX-30:PX+30,hy=M.low?FY-120:FY-205;
  if(blocked){sfx('block');spark(hx,hy-20,false);fxText('BLOCKED',isP?EX:PX,200,'#c8bda8',18,.6);a.bounced=1;
    if(d.st==='eblock'){d.t=Math.max(0,d.dur-.18);if(Math.random()<.25+d.ai.lvl*.015+(F.recent.length>=3?.25:0))d.punish=true}}
  else{const heavy=M.heavy||dmg>12;sfx(heavy?'heavy':'punch');spark(hx,hy,heavy);F.shake=Math.min(14,dmg*.7);F.stop=heavy?.07:.03;d.flash=1;
    if(!armored){if(d.st!=='hit'){d.st='hit';d.t=0;d.dur=.22+dmg*.008}d.queued=null;setPose(d,M.low?POSES.hitBody:POSES.hit)}
    // three quick hits in a row: the opponent covers up, then hits back (button mashing doesn't work for long)
    if(isP){d.chain=F.t-(d.lastHit||-9)<1.1?(d.chain||0)+1:1;d.lastHit=F.t;if(d.chain>=3&&d.hp>0){d.chain=0;d.coverUp=1}}
    fxText(String(Math.round(dmg)),hx,hy-30,isP?'#ffd56a':'#ff6a55',22,.7);
    if(isP&&S.moves.includes('special'))F.comet=Math.min(100,F.comet+dmg*1.4);
    if(dmg>20)sfx('crowd',.7)}
  tags.forEach((t,i)=>fxText(t,480,150+i*34,'#ffd56a',30,1.1));
  if(d.hp<=0)knockdown(d===F.P?'P':'E')}

function enemyAI(dt){const E=F.E,P=F.P,A=E.ai;
  if(E.coverUp&&E.st!=='down'&&E.st!=='wind'&&E.st!=='strike'){E.coverUp=0;E.st='eblock';E.t=0;E.dur=rnd(.5,.8);E.punish=true;setPose(E,POSES.block);fxText('COVERS UP!',EX,170,'#c8bda8',20,.8);return}
  if(E.st==='hit'||E.st==='wind'||E.st==='strike')return;
  // react to the player's punch
  if(P.st==='wind'&&!P.react){P.react=true;if(E.st==='idle'){const r=Math.random();
    const spam=F.recent.length>=3?.35:F.recent.length>=2?.12:0,dg=A.dodge+(spam&&A.style!=='tank'&&A.style!=='brawler'?spam*.4:0);
    if(r<dg*(E.sta>20?1:.5)){E.st='dodge';E.t=0;E.dur=.4;setPose(E,Math.random()<.5?POSES.dodge:POSES.slip);E.counter=true;return}
    if(r<dg+Math.min(.85,A.block*(P.mv==='jab'?.7:1)+spam)){E.st='eblock';E.t=0;E.dur=.45+Math.random()*.3;setPose(E,POSES.block);return}}}
  if(P.st!=='wind')P.react=false;
  if(E.st!=='idle')return;
  if(E.counter){E.counter=false;if(Math.random()<.3)return;{const op=['cross','hook'].filter(m=>A.moves.includes(m));startPunch(E,pick(op.length?op:['jab']),A.tele*.5)};return}
  A.think-=dt*A.aggr*(E.sta<25?.5:1)*(E.hp<E.maxHp*.3?.8:1);
  if(A.think<=0){A.think=rnd(.5,1.25);
    if(Math.random()<.18&&E.hp<E.maxHp*.5){E.st='eblock';E.t=0;E.dur=rnd(.5,1);setPose(E,POSES.block);return}
    const m=pick(A.moves);startPunch(E,m,A.tele*rnd(.85,1.2));
    // fast fighters throw double jabs
    if(A.style==='speed'&&m==='jab')E.queued=Math.random()<.5?'jab':null}}

// ---------- knockdowns ----------
function knockdown(who){const f=who==='P'?F.P:F.E;f.downs++;F.phase='down';F.downWho=who;F.count=0;F.countT=-.8;F.mash=0;F.mashNeed=70+f.downs*25;F.downT=0;
  f.st='down';setPose(f,POSES.down);sfx('down');sfx('crowd',1.5);F.shake=16;fxText('DOWN!',480,180,'#ff6a55',56,1.4);
  const o=F.E.ai;if(who==='E'){F.P.pts+=15;// will the opponent get up?
    const champ=F.O.champ,stay=f.downs>=3?true:f.downs===2?Math.random()<(champ?.25:.55):false;F.eGetUp=stay?99:Math.floor(rnd(3,7))}
  else F.E.pts+=15}
function stepDown(dt){F.downT+=dt;F.countT+=dt;const f=F.downWho==='P'?F.P:F.E;
  if(F.countT>=.85){F.countT=0;F.count++;sfx('count');fxText(String(F.count),480,250,'#fff',70,.8);
    if(F.downWho==='E'&&F.count>=F.eGetUp&&f.downs<3){getUp(f);return}
    if(F.count>=10||(f.downs>=3&&F.count>=3)){fightOver(F.downWho==='E','KO');return}}
  if(F.downWho==='P'){F.mash=Math.max(0,F.mash-dt*20);if(F.mash>=F.mashNeed){getUp(f)}}}
function mashUp(){F.mash+=9*heart();sfx('click');if(F.P.downs>=3)F.mash=0}
function getUp(f){f.st='idle';f.hp=f.maxHp*(f===F.P?.4:Math.max(.25,.45-.1*f.downs));f.sta=Math.max(f.sta,f.maxSta*.5);setPose(f,POSES.guard);F.phase='fight';
  fxText(f===F.P?'BACK UP!':'HE GETS UP!',480,180,'#ffd56a',40,1.1);sfx('crowd',1)}
function endRound(){sfx('bell3');if(F.round>=F.cfg.rounds){fightOver(F.P.pts>=F.E.pts,'Decision');return}
  F.phase='between';F.bt=4;for(const f of[F.P,F.E]){f.hp=Math.min(f.maxHp,f.hp+(f.maxHp-f.hp)*.25);f.sta=f.maxSta;f.st='idle';f.blockHeld=false;setPose(f,POSES.guard)}
  F.tip=pick(["Watch for the \"!\" — block or duck!","Body shots slow him down. Then go upstairs!","Don't punch when you're tired. Breathe!","Hit him while he winds up: that's when he's open!","A red \"!\" is a big punch. You can't beat it to the punch: block or duck!","Don't just mash the buttons. Wait for him to miss, then hit back!","Jab, jab, then the big one. Mix it up!"])}
function startRound(){F.round++;F.clock=ROUND_T;F.phase='fight';sfx('bell');fxText(`${tl('ROUND','ASSALTO')} ${F.round}`,480,200,'#ffd56a',50,1.2)}

// ---------- after the fight ----------
function fightOver(win,how){if(F.phase==='over')return;F.phase='over';F.result={win,how};sfx(win?'fanfare':'sad');sfx('crowd',2);
  const P=F.P;if(win)setPose(P,POSES.win);if(!win&&how!=='KO')setPose(F.E,POSES.win);
  const cfg=F.cfg;S.energy=Math.max(0,S.energy-35);S.food=Math.max(0,S.food-10);
  for(const k in S.stats)S.stats[k]=Math.min(100,S.stats[k]+(win?.5:.3));
  let money=0,lines=[],after=null;
  if(win){S.wins++;if(how==='KO')S.kos++;money=cfg.prize}else{S.losses++;money=cfg.kind==='exh'?5:0}
  if(cfg.kind==='street'){if(win)S.streetWins++;if(S.toursWon.length&&win){S.rel.sal=Math.max(0,S.rel.sal-4);lines.push({who:'sal',text:"Street fights? Again? You're better than that, kid."})}}
  if(cfg.kind==='exh'&&win){const floor=lastTourRank();S.rank=S.rank?Math.min(S.rank,Math.max(Math.ceil(floor*.5)+1,Math.floor(S.rank*.9))):Math.min(999,floor);}// a win never makes the rank worse
  if(cfg.kind==='defense'&&win)S.defenses++;
  if(cfg.kind==='tour'){const t=TOURS.find(x=>x.id===cfg.tour);
    if(win){S.tour.idx++;if(S.tour.idx>=3){S.toursWon.push(t.id);S.tour=null;S.rank=t.rank;after=()=>trophy(t)}}
    else{S.tour=null;lines.push({who:'sal',text:tl(`You're out of the ${t.name}. It happens to everyone. Train, then sign up again.`,`Estás fora ${ptA(t,'do')} ${t.name}. Acontece a todos. Treina e inscreve-te outra vez.`)})}}
  S.money+=money;spendTime(1);saveGame();
  setTimeout(()=>{F.panelShown=true;showPad(false);panel(`<h2>${win?tl('YOU WIN!','GANHASTE!'):tl('You lost...','Perdeste...')}</h2><p style="font-size:18px">${how==='KO'?(win?tl('Knockout! 💥','KO! 💥'):tl('Knocked out.','Foste ao tapete.')):tl('Decision of the judges','Decisão dos juízes')} · ${tl('Round','Assalto')} ${F.round}</p>
    <p>${tl('Punches landed','Socos certeiros')}: <b>${P.landed}</b> ${tl('of','de')} ${P.thrown} · ${tl('Damage','Dano')} ${Math.round(P.pts)} vs ${Math.round(F.E.pts)}</p>
    ${money?`<p>💰 ${tl('Prize','Prémio')}: <b>$${money}</b></p>`:''}${S.rank?`<p>🏆 ${tl('World rank','Ranking mundial')}: <b>#${S.rank}</b></p>`:''}
    <p class="sub">${tl('−35 energy. Every fight makes you a little better at everything.','−35 de energia. Cada luta torna-te um pouco melhor em tudo.')}</p><button class="b" data-a="ok">${tl('Continue','Continuar')}</button>`,
    {ok:()=>{closePanel();const go=()=>{if(after)after();else setScene(TOWN)};if(lines.length)say(lines,go);else go()}})},2200)}
function lastTourRank(){let r=1000;for(const t of TOURS)if(S.toursWon.includes(t.id))r=t.rank;return r}
function trophy(t){setScene(TOWN,'quiet');TOWN.ceremony=t.id;enterPlace('arena');closePanel();sfx('fanfare');
  const lines=[{who:'ann',text:tl(`Ladies and gentlemen... the winner of the ${t.name}... {name}!`,`Senhoras e senhores... o vencedor ${ptA(t,'do')} ${t.name}... {name}!`)},{who:'none',text:tl(`🏆 You won the ${t.name}! You are now ranked #${t.rank} in the world.`,`🏆 Ganhaste ${ptA(t,'o')} ${t.name}! Agora és o nº ${t.rank} do mundo.`)}];
  const extra={city:[{who:'sal',text:"Not bad for an alley kid. Now the real work starts."},{who:'mom',text:'Bia and Tito made a poster with your name! It is on the fridge... well, on the wall.'}],
    regional:[{who:'dante',text:"This isn't over. We'll meet again at the Nationals."},{who:'sal',text:"I think you're ready for the Comet Punch. Come see me at the gym."}],
    national:[{who:'dante',text:'...Good fight. You earned it. Next time I win.'},{who:'nico',text:"NATIONAL CHAMPION! I'm going to cry. I'm already crying!"}],
    continental:[{who:'sal',text:"One more, kid. The world title. Viktor Kane has been champion for twelve years."},{who:'none',text:'The World Championship has no entry fee: they invited you!'}],
    world:[{who:'kane',text:'...Twelve years. And a kid from the alleys takes my belt. You fought with something I forgot I had. Heart.'},{who:'sal',text:'WORLD CHAMPION! Kid... you did it. We did it!'}]}[t.id]||[];
  say(lines.concat(extra),()=>{TOWN.ceremony=null;TOWN.reopen();checkStoryEvents()})}

// ---------- drawing the fight ----------
function drawArena(c,t){const tier=F.tier,tops=[['#1a1a24','#3a2a30'],['#101830','#2a3050'],['#200a14','#4a1a2a'],['#0a0a20','#1a2a50'],['#140c00','#3a2a10']][tier];
  if(F.cfg.kind==='street'){drawAlley(c,t);return}
  sky(c,tops[0],tops[1]);
  // crowd rows
  for(const p of F.crowd){const y=250+p.r*45+Math.sin(t*4+p.ph)*(F.phase==='down'||F.phase==='over'?6:2);c.fillStyle=p.c;c.beginPath();c.arc(p.x,y,14,0,7);c.fill();c.fillRect(p.x-16,y+10,32,40)}
  if(tier>=1)for(let i=0;i<8;i++){if(Math.sin(t*7+i*3.1)>.96){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc((i*131+t*50)%W,260+(i%3)*45,4,0,7);c.fill()}}
  // lights
  for(let i=0;i<4;i++){const x=120+i*240;const g=c.createLinearGradient(x,0,480,400);g.addColorStop(0,'rgba(255,250,220,.18)');g.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-15,0);c.lineTo(x+15,0);c.lineTo(640,420);c.lineTo(320,420);c.fill()}
  textC(c,ARENAS[tier].toUpperCase(),480,150,18,'rgba(255,255,255,.3)','900','center',false);
  drawRing(c,t,tier)}
function drawFight(c){if(!F)return;const t=F.t;c.save();if(F.shake>0)c.translate(rnd(-F.shake,F.shake)*.5,rnd(-F.shake,F.shake)*.5);
  drawArena(c,t);
  // corner people between rounds
  if(F.phase==='between'){drawPerson(c,150,FY,.95,1,PEOPLE.sal.look,{t,mouth:'grit'})}
  if(F.nico&&F.cfg.kind!=='street'){drawPerson(c,60,530,.7,1,PEOPLE.nico.look,{t:t*3,wave:true})}
  if(S.couple&&F.cfg.kind==='tour'&&F.cfg.idx===2){drawPerson(c,900,530,.7,-1,PEOPLE[S.partner].look,{t:t*3,wave:true})}
  // the fighters (the one who punches is drawn in front)
  const P=F.P,E=F.E;const pp=curPose(P),ep=curPose(E);pp.bob=Math.sin(P.bob)*3;ep.bob=Math.sin(E.bob)*3;
  const draws=[()=>drawBoxer(c,PX+(P.st==='wind'?4:0),FY,FS,1,S.look,pp,{belt:F.phase==='over'&&F.result.win&&isChamp(),flash:P.flash,downT:P.st==='down'?F.downT:null,sweat:P.sta<30,bruise:P.hp<P.maxHp*.35}),
    ()=>drawBoxer(c,EX,FY,FS,-1,E.look,ep,{flash:E.flash,downT:E.st==='down'?F.downT:null,sweat:E.sta<30,bruise:E.hp<E.maxHp*.35})];
  if(E.st==='wind'||E.st==='strike'){draws[0]();draws[1]()}else{draws[1]();draws[0]()}
  // the warning "!" while the opponent winds up
  if(F.phase==='fight'&&E.st==='wind'&&E.t<E.dur-.02){const big=bigPunch(E);const pulse=1+Math.sin(t*30)*.12;textC(c,'!',EX-10,FY-300,52*pulse,big?'#ff6a55':'#ffd56a');
    if(MOVES[E.mv].low)textP(c,tl('body','corpo'),EX-10,FY-262,14,'#ffd56a','center','900')}
  if(F.counterT>0)textC(c,tl('COUNTER!','CONTRA!'),PX,FY-300,22,'#8fe36a');
  // effects
  for(const f of F.fx){const k=f.t/(f.life||.9);if(f.spark){c.strokeStyle='#fff8c0';c.lineWidth=4;const r=(f.big?50:30)*(.4+k);c.globalAlpha=1-k;
      for(let i=0;i<8;i++){const a=i*Math.PI/4+.3;c.beginPath();c.moveTo(f.x+Math.cos(a)*r*.4,f.y+Math.sin(a)*r*.4);c.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);c.stroke()}c.globalAlpha=1;continue}
    c.globalAlpha=k>.7?(1-k)/.3:1;textC(c,T(f.txt),f.x,f.y-k*30,f.size,f.col);c.globalAlpha=1}
  c.restore();
  // HUD
  drawFightBars(c,30,20,P,S.name,false);drawFightBars(c,W-30,20,E,F.O.name,true);
  c.fillStyle='rgba(10,8,16,.85)';rr(c,420,14,120,62,12);c.fill();c.strokeStyle='#f0a430';c.lineWidth=2;c.stroke();
  textC(c,`${tl('ROUND','ASSALTO')} ${F.round}/${F.cfg.rounds}`,480,32,15,'#ffd56a','900','center',false);
  const s=Math.ceil(F.clock);textC(c,`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,480,58,26,s<=10?'#ff6a55':'#fff','900','center',false);
  if(S.moves.includes('special')){c.fillStyle='rgba(0,0,0,.6)';rr(c,30,92,180,12,6);c.fill();c.fillStyle=F.comet>=100?'#ff6a3a':'#ff9a6a';rr(c,30,92,180*F.comet/100,12,6);c.fill();
    textP(c,F.comet>=100?tl('COMET READY! (O)','COMETA PRONTO! (O)'):tl('comet','cometa'),36,112,12,F.comet>=100?'#ffd56a':'#c8bda8');
    const b=$('pad_special');if(b)b.classList.toggle('ready',F.comet>=100)}
  textP(c,F.title||'',480,96,13,'#c8bda8','center');
  if(F.phase==='down'){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,H);textC(c,`${F.count||''}`,480,320,110,'#fff');
    if(F.downWho==='P'){const f=F.P;textC(c,f.downs>=3?tl('Three knockdowns...','Três quedas...'):TOUCH?tl('TAP TAP TAP TO GET UP!','TOCA TOCA TOCA PARA TE LEVANTARES!'):tl('CLICK or PRESS SPACE FAST TO GET UP!','CLICA OU CARREGA NO ESPAÇO DEPRESSA PARA TE LEVANTARES!'),480,170,LANG==='pt'?24:30,'#ffd56a');
      c.fillStyle='rgba(0,0,0,.6)';rr(c,300,196,360,24,12);c.fill();c.fillStyle='#ff6a55';rr(c,300,196,360*clamp(F.mash/F.mashNeed,0,1),24,12);c.fill();
      textP(c,tl(`Heart ${heart().toFixed(2)}× — your family and friends are cheering!`,`Coração ${heart().toFixed(2)}× — a tua família e os teus amigos estão a apoiar-te!`),480,240,15,'#ffd56a','center')}}
  if(F.phase==='between'){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,W,H);textC(c,tl(`END OF ROUND ${F.round}`,`FIM DO ${F.round}º ASSALTO`),480,200,46,'#ffd56a');textP(c,`Sal: "${T(F.tip)}"`,480,260,20,'#fff','center');
    textP(c,`${tl('Score so far: you','Pontos até agora: tu')} ${Math.round(F.P.pts)} · ${F.O.name} ${Math.round(F.E.pts)}`,480,300,16,'#c8bda8','center')}
  if(F.phase==='over'&&!F.panelShown){const w=F.result.win;textC(c,w?(F.result.how==='KO'?tl('KNOCKOUT!','KO!'):tl('YOU WIN!','GANHASTE!')):(F.result.how==='KO'?tl('KNOCKED OUT','AO TAPETE'):tl('DEFEAT','DERROTA')),480,220,70,w?'#ffd56a':'#ff6a55')}
  if(F.phase==='ready')textC(c,tl('GET READY','PREPARA-TE'),480,220,50,'#fff')}
function drawFightBars(c,x,y,f,name,right){const w=330,d=right?-1:1,x0=right?x-w:x;
  textC(c,name.toUpperCase(),right?x:x,y+8,18,'#fff','900',right?'right':'left');
  c.fillStyle='rgba(0,0,0,.6)';rr(c,x0,y+22,w,20,8);c.fill();const hp=f.hp/f.maxHp;c.fillStyle=hp>.5?'#4fbf6a':hp>.25?'#f0a430':'#e0442a';
  rr(c,right?x-w*hp:x,y+22,w*hp,20,8);c.fill();
  c.fillStyle='rgba(0,0,0,.6)';rr(c,x0,y+46,w*.7,9,4);c.fill();c.fillStyle='#6ad0ff';rr(c,right?x-w*.7*f.sta/f.maxSta:x,y+46,w*.7*f.sta/f.maxSta,9,4);c.fill();
  for(let i=0;i<f.downs;i++){c.fillStyle='#ff6a55';c.beginPath();c.arc((right?x-w*.7-14:x+w*.7+14)-d*i*14*(right?1:-1),y+50,5,0,7);c.fill()}}
