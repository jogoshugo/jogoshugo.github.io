// ===================== RULES =====================
const MASK_HIT=6000,MASK_PAIR=40000,SAVE_CURTAIN=15;
const BUMP_VAL=[1000,2000,3000,5000],APPLAUSE_MAX=25,SUPER_SECS=20,BUMP_HOLD=10;
const G={bumpT:0,masks:[0,0],spinW:0,spinA:0,spinHalf:0,bumpLit:[0,0,0],bumpLevel:0,applause:0,superT:0,gameId:0,mode:'attract',score:0,ball:1,balls:3,extra:0,mult:1,lanes:[0,0,0],encore:0,act:1,curtain:false,shoot:false,saveT:0,tiltW:0,tilted:false,
  bonus:{bump:0,ramps:0,targets:0},mbActive:false,toServe:0,msgs:[],high:0,flash:0,flashCol:0xff3020,shake:0,lastNudge:0,dropsDown:[0,0,0],restringT:0,laneT:0,ballInLane:true,combo:0,comboT:0};
function say(top,bottom,dur=2,pri=1){G.msgs.push({top,bottom,t:dur,pri,age:0});G.msgs.sort((a,b)=>b.pri-a.pri)}
function award(n){if(G.tilted)return;G.score+=n}
function setLamp(id,v,blink=0){const L=VIS.inserts[id];if(L){L.target=v;L.blink=blink}}
function refreshLamps(){
  for(let i=0;i<2;i++)setLamp('mask'+i,G.masks[i],G.masks[i]?0:1);
  const ap=Math.floor(G.applause/(APPLAUSE_MAX/5));for(let i=0;i<5;i++)setLamp('applause'+i,G.superT>0?1:(i<ap?1:0),G.superT>0?2:(i===ap?1:0));
  for(let i=0;i<6;i++)setLamp('encore'+i,i<G.encore?1:0,i===G.encore&&!G.mbActive?1:0);
  for(let i=0;i<3;i++){setLamp('string'+i,G.dropsDown[i]?1:0,G.dropsDown[i]?0:1);setLamp('lane'+i,G.lanes[i],0);setLamp('act'+i,G.act>i?1:0,G.act===i+1?1:0)}
  for(let i=0;i<4;i++)setLamp('mult'+i,G.mult>=i+2?1:0);
  setLamp('ramp',1,G.mbActive?2:1);setLamp('jackpot',G.mbActive?1:0,G.mbActive?2:0);
  setLamp('curtain',G.curtain?1:0,G.curtain?2:0);setLamp('scoop',1,G.curtain?2:1);setLamp('orbit',1,G.comboT>0?2:1);
  setLamp('shoot',G.extra>0?1:0);setLamp('save',G.saveT>0?1:0,G.saveT>0&&G.saveT<3?2:0);
}
function startGame(){
  G.bumpLevel=0;G.gameId++;G.mode='play';G.mbActive=false;G.toServe=0;MUS.intensity=0;G.score=0;G.ball=1;G.extra=0;newBallSetup();say('THE PUPPET THEATRE','BALL 1',2.5,3);setPuppetMode(STG.A,'wave');STG.curtainTarget=1;SFX.chime([57,64,69,72,76]);document.body.classList.add('playing');
}
function newBallSetup(){
  G.bumpT=0;G.masks=[0,0];G.spinW=0;
  G.bumpLit=[0,0,0];G.applause=0;G.superT=0;G.trioT=0;
  G.mult=1;G.lanes=[0,0,0];G.tilted=false;G.tiltW=0;G.bonus={bump:0,ramps:0,targets:0};G.saveT=0;G.saveArmed=true;G.ballInLane=true;
  for(const f of W.flippers)f.enabled=true;
  W.balls.length=0;serveBall();refreshLamps();
}
function resetDrops(){G.dropsDown=[0,0,0];for(const d of L.drops){d.active=true;d.down=0}}
function startMultiball(){
  G.mbActive=true;G.encore=0;G.toServe=2;G.saveT=12;MUS.intensity=1;say('ENCORE!','MULTIBALL',3,5);SFX.jackpot();setPuppetMode(STG.A,'dance');G.flash=1.2;G.flashCol=0xffb030;refreshLamps();
}
function handleEvents(){
  for(let ei=0;ei<W.events.length;ei++){const e=W.events[ei];
    switch(e.type){
      case 'bumper':{const i=e.a,sup=G.superT>0;if(e.spot){if(!G.bumpLit[i]){G.bumpLit[i]=1;G.bumpT=BUMP_HOLD;VIS.bumpers[i].t=0.6;SFX.chime([76+i*3],0.05,0.12);if(G.bumpLit.every(x=>x)){const t=25000*G.act;award(t);const up=G.bumpLevel<BUMP_VAL.length-1;if(up)G.bumpLevel++;say('BUMPER TRIO',up?`${t.toLocaleString()} · BUMPERS ${BUMP_VAL[G.bumpLevel].toLocaleString()}`:`${t.toLocaleString()} · BUMPERS MAXED`,2.4,4);SFX.chime([69,73,76,81,85],0.06,0.18);G.flash=0.8;G.flashCol=0xffb040;G.trioT=0.9}}refreshLamps();break}const v=BUMP_VAL[G.bumpLevel]*G.act*(sup?5:1);award(v);G.bonus.bump++;SFX.bumper(i);VIS.bumpers[i].t=1;spark(e.b,sup?0xfff0a0:0xffb040,sup?26:14);
        if(STG.A.mode==='idle'&&(sup||RNG()<0.25))setPuppetMode(STG.A,'dance');
        // 1) light all three bumpers: trio award and bumpers level up
        if(!G.bumpLit[i]&&!G.tilted){G.bumpLit[i]=1;G.bumpT=BUMP_HOLD;SFX.chime([76+i*3],0.05,0.12);
          if(G.bumpLit.every(x=>x)){const t=25000*G.act;award(t);const up=G.bumpLevel<BUMP_VAL.length-1;if(up)G.bumpLevel++;
            say('BUMPER TRIO',up?`${t.toLocaleString()} · BUMPERS ${BUMP_VAL[G.bumpLevel].toLocaleString()}`:`${t.toLocaleString()} · BUMPERS MAXED`,2.4,4);
            SFX.chime([69,73,76,81,85],0.06,0.18);G.flash=0.8;G.flashCol=0xffb040;G.trioT=0.9}}
        // 2) applause meter: fill it for a standing ovation (super bumpers)
        if(!sup&&!G.tilted){G.applause++;if(G.applause>=APPLAUSE_MAX){G.applause=0;G.superT=SUPER_SECS;say('STANDING OVATION','SUPER BUMPERS ×5',3,5);SFX.jackpot();confetti();G.flash=1.2;G.flashCol=0xfff0c0;setPuppetMode(STG.A,'bow')}}
        else if(sup)G.msgs.length||say('SUPER BUMPER',v.toLocaleString(),0.5,1);
        refreshLamps();break}
      case 'standup':{const i=e.a;award(MASK_HIT*G.act);SFX.standup();if(VIS.standups)VIS.standups[i].t=1;
        // a mask target lights one unlit bumper and refreshes the bumper timer
        const off=[0,1,2].filter(k=>!G.bumpLit[k]);
        if(off.length&&G.trioT<=0){const k=off[Math.floor(RNG()*off.length)];e.b&&W.events.push({type:'bumper',a:k,b:e.b,spot:true})}else if(G.bumpLit.some(x=>x))G.bumpT=BUMP_HOLD;
        if(!G.masks[i]){G.masks[i]=1;if(G.masks.every(x=>x)){const v=MASK_PAIR*G.act;award(v);say('TWO FACES',v.toLocaleString(),2,3);SFX.chime([64,68,71,76],0.07,0.16);G.masks=[0,0]}else say(i?'TRAGEDY':'COMEDY','LIGHTS A BUMPER',1.2,2)}
        refreshLamps();break}
      case 'spinner':{G.spinW=Math.max(G.spinW,clamp(e.b*95,15,320));break}
      case 'sling':award(110);SFX.sling();VIS.slings[e.a==='L'?0:1].t=1;break;
      case 'wall':SFX.wall(e.b,e.c);break;
      case 'clack':SFX.clack(e.b);break;
      case 'flipHit':break;
      case 'drop':{const i=e.a,d=L.drops[i];if(!d.active)break;d.active=false;G.dropsDown[i]=1;award(3000*G.act);G.bonus.targets++;SFX.drop();SFX.creak();
        if(G.dropsDown.every(x=>x)){award(25000*G.act);G.curtain=true;say('STRINGS CUT!','CURTAIN CALL IS LIT',3,4);SFX.snap();setPuppetMode(STG.A,'collapse');G.flash=1;G.flashCol=0xff2a20;G.restringT=0}
        else say('A STRING SNAPS',`${3-G.dropsDown.reduce((a,b)=>a+b,0)} TO GO`,1.4,2);
        refreshLamps();break}
      case 'lane':{const i=e.a;SFX.rollover();VIS.lanes[i].t=1;if(!G.lanes[i]){G.lanes[i]=1;award(2500)}else award(500);
        if(G.lanes.every(x=>x)){G.lanes=[0,0,0];if(G.mult<5){G.mult++;say('BONUS',`${G.mult}X`,2,3)}else{award(50000);say('BONUS MAXED','50,000',2,3)}SFX.chime([69,73,76,81])}refreshLamps();break}
      case 'orbit':{award(5000);G.combo=G.comboT>0?G.combo+1:1;G.comboT=3;if(G.combo>1){award(10000*G.combo);say('STAGE DOOR',`COMBO X${G.combo}`,1.6,2)}else say('STAGE DOOR','5,000',1.2,1);SFX.chime([64,67,71],0.06,0.12);refreshLamps();break}
      case 'rampStart':SFX.gate();break;
      case 'rampFail':say('WOBBLE…','',0.8,1);break;
      case 'rampDone':{G.bonus.ramps++;award(10000);
        if(G.mbActive){const j=50000*G.act;award(j);say('JACKPOT',j.toLocaleString(),2.4,5);SFX.jackpot();G.flash=1;G.flashCol=0xfff0c0;setPuppetMode(STG.A,'bow')}
        else{G.encore++;SFX.chime([72,76,79],0.07,0.16);if(G.encore>=6)startMultiball();else{say('WIRE WALK','ENCORE '+'ENCORE'.slice(0,G.encore),1.8,3);setPuppetMode(STG.A,'bow')}}
        refreshLamps();break}
      case 'scoop':SFX.scoop();{const b=e.a;
        if(G.curtain){const v=75000*G.act;award(v);say('CURTAIN CALL',v.toLocaleString(),3,5);G.saveT=Math.max(G.saveT,SAVE_CURTAIN);say('BALL SAVE',SAVE_CURTAIN+' SECONDS',2.2,4);SFX.chime([69,72,76],0.08,0.14);SFX.jackpot();G.curtain=false;G.act=Math.min(3,G.act+1);resetDrops();setPuppetMode(STG.A,'rise');STG.curtainTarget=0;setTimeout(()=>STG.curtainTarget=1,1200);G.flash=1.3;G.flashCol=0xffd060}
        else{const r=Math.floor(RNG()*5);const opts=[()=>{award(15000);say("PROMPTER'S BOX",'15,000',2,3)},()=>{G.saveT=Math.max(G.saveT,10);say("PROMPTER'S BOX",'BALL SAVE',2,3)},()=>{if(G.mult<5)G.mult++;say("PROMPTER'S BOX",`BONUS ${G.mult}X`,2,3)},()=>{if(!G.mbActive&&G.encore<5){G.encore++;say("PROMPTER'S BOX",'ENCORE LETTER',2,3)}else{award(20000);say("PROMPTER'S BOX",'20,000',2,3)}},()=>{if(G.extra<1&&RNG()<0.4){G.extra=1;say("PROMPTER'S BOX",'EXTRA BALL',2.5,4);SFX.chime([60,64,67,72,76,79])}else{award(25000);say("PROMPTER'S BOX",'25,000',2,3)}}];opts[r]();setPuppetMode(STG.A,'wave')}
        refreshLamps()}break;
      case 'scoopKick':SFX.kick();break;
      case 'launch':break;
      case 'plungerFire':SFX.launch(e.a);break;
      case 'launched':if(G.ballInLane){G.ballInLane=false;if(G.saveArmed){G.saveT=10;G.saveArmed=false}}SFX.gate();refreshLamps();break;
      case 'inlane':award(500);break;
      case 'outlane':award(2000);if(G.saveT<=0)setPuppetMode(STG.A,'laugh'),SFX.chatter();break;
      case 'drain':SFX.drain();break;
      case 'drained':onDrain(e.a);break;
      case 'unstick':break;
    }
  }
  W.events.length=0;
}
function onDrain(b){
  if(G.mode!=='play')return;
  const live=W.balls.filter(x=>x.state!=='gone'&&x!==b).length+G.toServe;
  if(G.saveT>0&&!G.tilted){say('BALL SAVED','THE SHOW GOES ON',2,4);SFX.chime([69,72,76]);serveBall();G.ballInLane=true;autoLaunchSoon();return}
  if(live>0){if(live===1&&G.mbActive){G.mbActive=false;MUS.intensity=0;say('MULTIBALL OVER','',1.5,2);refreshLamps()}return}
  // end of ball
  G.mbActive=false;MUS.intensity=0;
  const bonus=G.tilted?0:(G.bonus.bump*100+G.bonus.ramps*2000+G.bonus.targets*500+1000)*G.mult;
  G.score+=bonus;say('BONUS',`${bonus.toLocaleString()}`,2.5,4);setPuppetMode(STG.A,'laugh');SFX.chatter();
  const gid=G.gameId;setTimeout(()=>{
    if(gid!==G.gameId||G.mode!=='play')return;
    if(G.extra>0){G.extra--;say('SHOOT AGAIN','',2,4);newBallSetup();return}
    if(G.ball>=G.balls){gameOver();return}
    G.ball++;say('BALL '+G.ball,'',2,3);newBallSetup();
  },2600);
}
function autoLaunchSoon(){const gid=G.gameId;setTimeout(()=>{if(gid!==G.gameId)return;plunger.pull=0.62+RNG()*0.2;plungerRelease()},900)}
function gameOver(){
  G.mode='over';const q=!G.tilted&&qualifies(G.score);SC.lastId=null;
  say(q?'TOP 10 SCORE!':'FINAL CURTAIN',G.score.toLocaleString(),6,6);STG.curtainTarget=0;setPuppetMode(STG.A,'bow');SFX.drain();if(q){SFX.jackpot();confetti()}
  const gid=G.gameId,score=G.score;
  const toTitle=()=>{if(gid!==G.gameId)return;G.mode='attract';document.body.classList.remove('playing');showStart()};
  setTimeout(()=>{if(gid!==G.gameId)return;if(q)askName(score,toTitle);else setTimeout(toTitle,3500)},2500);
}
function gameTick(dt){
  if(G.mode!=='play')return;
  if(G.trioT>0){G.trioT-=dt;if(G.trioT<=0){G.bumpLit=[0,0,0];G.bumpT=0;refreshLamps()}}
  else if(G.bumpT>0&&G.bumpLit.some(x=>x)){G.bumpT-=dt;if(G.bumpT<=0){G.bumpLit=[0,0,0];G.bumpT=0;say('BUMPERS RESET','',1.2,1);SFX.chime([69,64],0.1,0.08);refreshLamps()}}
  if(G.spinW>0.5){G.spinA+=G.spinW*dt;G.spinW*=Math.exp(-1.15*dt);const half=Math.floor(G.spinA/Math.PI);if(half!==G.spinHalf){G.spinHalf=half;award(100*G.act);SFX.spinTick()}}else G.spinW=0;
  if(G.superT>0){G.superT-=dt;if(G.superT<=0){G.superT=0;say('OVATION OVER','',1.4,2);refreshLamps()}}
  if(G.saveT>0&&!G.ballInLane){G.saveT-=dt;if(G.saveT<=0)refreshLamps()}
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)refreshLamps()}
  if(G.toServe>0){G.toServeT=(G.toServeT||0)-dt;if(G.toServeT<=0){G.toServe--;G.toServeT=1.6;serveBall();const gid=G.gameId;setTimeout(()=>{if(gid!==G.gameId)return;plunger.pull=0.55+RNG()*0.3;plungerRelease()},500)}}
  // restring after a cut, if curtain call not collected in time it stays lit; strings come back
  if(G.dropsDown.every(x=>x)){G.restringT+=dt;if(G.restringT>6){resetDrops();setPuppetMode(STG.A,'rise');SFX.creak();refreshLamps()}}
  if(G.lastNudge>0)G.lastNudge-=dt;
}
function doNudge(){
  if(G.mode!=='play'||G.tilted)return;
  nudge(rr(-0.25,0.25),0.35);G.shake=1;SFX.nudge();
  if(G.lastNudge>0){G.tiltW++;if(G.tiltW>=3){G.tilted=true;for(const f of W.flippers){f.enabled=false}say('TILT','',4,9);SFX.tilt();for(const k in VIS.inserts)VIS.inserts[k].target=0}else{say('DANGER',`WARNING ${G.tiltW}`,1.4,6)}}
  G.lastNudge=1.2;
}

// ===================== DOT MATRIX DISPLAY =====================
const DMD={c:null,g:null,buf:mkCanvas(128,32),t:0};
function dmdInit(){DMD.c=document.getElementById('dmdc');DMD.g=DMD.c.getContext('2d');DMD.bg=DMD.buf.getContext('2d',{willReadFrequently:true})}
function dmdDraw(dt){
  if(!DMD.g)return;DMD.t+=dt;const b=DMD.bg;b.fillStyle='#000';b.fillRect(0,0,128,32);b.fillStyle='#fff';b.textAlign='center';b.textBaseline='middle';
  let m=G.msgs[0];if(m){m.age+=dt;m.t-=dt;if(m.t<=0)G.msgs.shift()}
  const fit=(txt,y,px)=>{let f=px;b.font=`700 ${f}px Cinzel, serif`;while(f>6&&b.measureText(txt).width>124){f--;b.font=`700 ${f}px Cinzel, serif`}b.fillText(txt,64,y)};
  if(m){const blink=m.pri>=5&&Math.floor(DMD.t*6)%2;if(!blink){fit(m.top,m.bottom?9:16,13);if(m.bottom)fit(m.bottom,24,11)}}
  else if(G.mode==='play'){fit(G.score.toLocaleString(),13,17);b.font='700 8px Cinzel, serif';b.textAlign='left';b.fillText(`BALL ${G.ball}`,2,27);b.textAlign='right';b.fillText(G.extra?'EXTRA':(G.mbActive?'ENCORE!':`ACT ${['I','II','III'][G.act-1]}`),126,27);b.textAlign='center';b.fillText(G.superT>0?`SUPER ${Math.ceil(G.superT)}`:`${G.mult}X`,64,27)}
  else{const slot=Math.floor(DMD.t/2.5),n=SC.list.length;
    if(n&&slot%2){const e=SC.list[Math.floor(slot/2)%n],r=SC.list.indexOf(e)+1;fit(`TOP 10   #${r}  ${e.name.toUpperCase()}`,10,11);fit(e.score.toLocaleString(),24,12)}
    else{fit(Math.floor(DMD.t/5)%2?'TONIGHT ONLY':'THE PUPPET THEATRE',10,12);b.font='700 9px Cinzel, serif';b.fillText(G.score?`LAST ${G.score.toLocaleString()}`:(n?`HIGH ${SC.list[0].score.toLocaleString()}`:'INSERT COURAGE'),64,24)}}
  const d=b.getImageData(0,0,128,32).data,g=DMD.g;g.fillStyle='#0c0302';g.fillRect(0,0,512,128);
  for(let y=0;y<32;y++)for(let x=0;x<128;x++){const v=d[(y*128+x)*4];const on=v>110;g.fillStyle=on?(v>200?'#ff8a1e':'#c25a10'):'#2a0d05';g.beginPath();g.arc(x*4+2,y*4+2,1.55,0,TAU);g.fill()}
}
