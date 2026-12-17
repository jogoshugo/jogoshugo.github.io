// ===================== RULES: A TENNIS MATCH =====================
// You play a match against the Bot. Every ball you launch is a serve. During a rally one or two shots flash: hit one
// before the shot clock runs out and you win the point, otherwise the Bot does. Points run 15, 30, 40, deuce,
// advantage. Three games win the match, start Tie-Break Multiball and move you on to the next tournament.
// Losing a ball only ends your turn: it never costs a point.
const SHOTS={lob:{n:'LOB',w:3},drop:{n:'DROP SHOT',w:3},smash:{n:'SMASH',w:3},back:{n:'BACKHAND',w:3},volley:{n:'VOLLEY',w:2},cross:{n:'CROSS-COURT',w:1}};
const CLOCKS=[30,25,22,18],NLIT=[2,2,1,1],GAMES_TO_WIN=3,CROWD_MAX=25,WILD_SECS=20,SAVE_SECS=10;
const G={gameId:0,mode:'attract',score:0,ball:1,balls:3,extra:0,mult:1,lanes:[0,0,0],shoot:false,saveT:0,tiltW:0,tilted:false,
  pts:[0,0],games:[0,0],tour:0,lap:0,lit:[],clock:0,clockMax:30,rally:'off',gapT:0,serveT:0,skill:1,lastLit:'',
  drops:[0,0,0],dropT:0,cc:[0,0,0],hawk:false,kick:false,crowd:0,wildT:0,spinW:0,spinA:0,spinHalf:0,alleyT:0,
  bonus:{pts:0,aces:0,lobs:0},mbActive:false,toServe:0,msgs:[],high:0,flash:0,flashCol:0xffffff,shake:0,lastNudge:0,ballInLane:true,extraGiven:false,repaint:0};
function say(top,bottom,dur=2,pri=1){G.msgs.push({top,bottom,t:dur,pri,age:0});G.msgs.sort((a,b)=>b.pri-a.pri)}
function award(n){if(G.tilted)return;G.score+=n*(G.wildT>0?2:1)}
function setLamp(id,v,blink=0){const L=VIS.inserts[id];if(L){L.target=v;L.blink=blink}}
// tennis score names for both players
function pointNames(){const [a,b]=G.pts;if(a>=3&&b>=3)return a===b?['40','40']:a>b?['AD','40']:['40','AD'];const N=['0','15','30','40'];return [N[Math.min(a,3)],N[Math.min(b,3)]]}
function pointText(){const [a,b]=G.pts;if(a>=3&&b>=3)return a===b?'DEUCE':a>b?'ADVANTAGE YOU':'ADVANTAGE BOT';const N=['LOVE','15','30','40'];return a===b&&a>0?`${N[a]} ALL`:`${N[a]} - ${N[b]}`}
function pointCall(){const [a,b]=G.pts;if(a>=3&&b>=3)return a===b?'Deuce':a>b?'Advantage, you':'Advantage, Bot';const N=['love','fifteen','thirty','forty'];return a===b?(a?`${N[a]} all`:'love all'):`${N[a]}, ${N[b]}`}
function isLit(id){return G.rally==='live'&&G.lit.includes(id)}
function refreshLamps(){
  const live=G.rally==='live',mb=G.mbActive,fast=live&&G.clock<6?2:1;
  for(const id in SHOTS){const on=mb||isLit(id);setLamp(id,on?1:0.0,on?(mb?2:fast):0)}
  setLamp('jackpot',mb?1:0,mb?2:0);
  for(let i=0;i<3;i++){setLamp('ace'+i,G.drops[i]?1:0,G.drops[i]?0:(isLit('smash')?fast:0));setLamp('cc'+i,G.cc[i]?1:0,G.cc[i]?0:(isLit('cross')?fast:0));
    const sk=G.rally==='serve'&&i===G.skill;setLamp('lane'+i,G.lanes[i]||sk?1:0,sk?2:0);
    setLamp('gy'+i,G.games[0]>i?1:0);setLamp('go'+i,G.games[1]>i?1:0)}
  const [a,b]=G.pts,deuce=a>=3&&b>=3;
  for(let i=0;i<3;i++){setLamp('py'+i,(deuce?3:a)>i?1:0);setLamp('po'+i,(deuce?3:b)>i?1:0)}
  setLamp('py3',deuce&&a>b?1:0,2);setLamp('po3',deuce&&b>a?1:0,2);
  for(let i=0;i<4;i++){setLamp('tour'+i,G.lap>0||G.tour>i?1:(G.tour===i?1:0),G.tour===i?1:0);setLamp('mult'+i,G.mult>=i+2?1:0)}
  const cr=Math.floor(G.crowd/(CROWD_MAX/5));for(let i=0;i<5;i++)setLamp('crowd'+i,G.wildT>0?1:(i<cr?1:0),G.wildT>0?2:(i===cr?1:0));
  setLamp('hawk',G.hawk?1:0,G.hawk?1:0);setLamp('kick',G.kick?1:0);setLamp('alley',G.alleyT>0?1:0.25,G.alleyT>0?2:0);
  setLamp('shoot',G.extra>0?1:0);setLamp('save',G.saveT>0?1:0,G.saveT>0&&G.saveT<3?2:0);
  drawBoard();
}
function startGame(){
  G.gameId++;G.mode='play';G.mbActive=false;G.toServe=0;MUS.intensity=0;G.score=0;G.ball=1;G.extra=0;G.extraGiven=false;
  G.pts=[0,0];G.games=[0,0];G.tour=0;G.lap=0;G.crowd=0;G.wildT=0;G.hawk=true;G.kick=true;G.cc=[0,0,0];resetDrops();
  if(PF.tour!==0){paintSurface(0);stageTour(0)}
  newBallSetup();say('CENTRE COURT',TOURS[0].name,2.6,3);say('YOUR SERVE','AIM FOR THE LIT LANE',2.4,2);umpire('Love all. Play.');SFX.chime([62,66,69,74,78]);document.body.classList.add('playing');
}
function newBallSetup(){
  G.spinW=0;G.mult=1;G.lanes=[0,0,0];G.tilted=false;G.tiltW=0;G.bonus={pts:0,aces:0,lobs:0};G.saveT=0;G.saveArmed=true;G.ballInLane=true;
  G.rally='serve';G.lit=[];G.serveT=0;G.skill=Math.floor(RNG()*3);G.alleyT=0;
  for(const f of W.flippers)f.enabled=true;
  W.balls.length=0;serveBall();setBotMode(STG.A,'ready');refreshLamps();
}
function resetDrops(){G.drops=[0,0,0];G.dropT=0;for(const d of L.drops){d.active=true;d.down=0}}
// ---------- rallies ----------
function startRally(){
  if(G.mode!=='play'||G.mbActive||G.tilted)return;
  const n=G.lap>0?1:NLIT[G.tour],pool=Object.keys(SHOTS).filter(k=>k!==G.lastLit);G.lit=[];
  for(let k=0;k<n;k++){const c=pool.filter(id=>!G.lit.includes(id));let tot=c.reduce((s,id)=>s+SHOTS[id].w,0),r=RNG()*tot;for(const id of c){r-=SHOTS[id].w;if(r<=0){G.lit.push(id);break}}}
  G.lastLit=n===1?G.lit[0]:'';G.clockMax=G.clock=Math.max(12,CLOCKS[G.tour]-G.lap*3);G.rally='live';
  say(G.lit.map(id=>SHOTS[id].n).join(' or '),'WINS THE POINT',1.6,2);setBotMode(STG.A,'swing');SFX.pock(0.5);refreshLamps();
}
function hitShot(id,b){
  if(G.mbActive){const v=(id==='lob'?50000:15000)*(G.tour+1+G.lap*4);award(v);say(id==='lob'?'JACKPOT':'TIE-BREAK POINT',v.toLocaleString(),1.6,id==='lob'?5:3);if(id==='lob'){SFX.jackpot();G.flash=1;G.flashCol=0xf0ffc0;STG.cheer=1}else SFX.chime([74,78,81],0.06,0.14);return true}
  if(!isLit(id))return false;
  pointTo(0,SHOTS[id].n+'!');return true;
}
function pointTo(who,why){
  if(G.mode!=='play')return;
  G.pts[who]++;const [a,b]=G.pts;G.rally=G.ballInLane?'serve':'gap';G.gapT=1.9;G.lit=[];
  if(who===0){award(5000*(G.tour+1));G.bonus.pts++;addCrowd(6);setBotMode(STG.A,'slump');SFX.cheer(0.8);STG.cheer=Math.max(STG.cheer,0.8);G.flash=0.5;G.flashCol=0xd8ff60}
  else{setBotMode(STG.A,'cheer');SFX.groan();STG.cheer=Math.max(STG.cheer,0.3)}
  const won=Math.max(a,b)>=4&&Math.abs(a-b)>=2;
  if(!won){say(why,pointText(),2.2,4);umpire(pointCall())}
  else gameTo(who,why);
  refreshLamps();
}
function gameTo(who,why){
  G.pts=[0,0];G.games[who]++;
  if(G.games[who]<GAMES_TO_WIN){
    const [x,y]=G.games;
    if(who===0){award(25000*(G.tour+1));say(why,`GAME TO YOU · ${x}-${y}`,2.8,5);SFX.applause(1.8);SFX.chime([69,74,78,81],0.07,0.18);STG.cheer=1}
    else say(why,`GAME TO THE BOT · ${x}-${y}`,2.8,5);
    umpire(who===0?`Game, you. ${x===y?'Games level':x>y?'You lead':'Bot leads'}, ${Math.max(x,y)} ${Math.max(x,y)===1&&x!==y?'game':'games'} to ${Math.min(x,y)}.`:`Game, Bot. ${x===y?'Games level':x>y?'You lead':'Bot leads'}, ${Math.max(x,y)} to ${Math.min(x,y)}.`);
    return}
  // the match is over
  if(who===1){G.games=[0,0];say('THE BOT TAKES THE MATCH','PLAY IT AGAIN!',3.2,5);umpire('Game, set and match, Bot. Play it again.');return}
  const v=100000*(G.tour+1+G.lap*4);award(v);say('GAME, SET AND MATCH!',`${TOURS[G.tour].short} CHAMPION · ${v.toLocaleString()}`,3.6,6);umpire('Game, set and match! You are the champion.');
  SFX.jackpot();SFX.applause(3);confetti();STG.cheer=1.5;G.flash=1.4;G.flashCol=0xffe680;G.games=[0,0];
  G.tour++;if(G.tour>=TOURS.length){G.tour=0;G.lap++;award(500000);say('GRAND SLAM!','500,000',3.6,6)}
  G.repaint=1.1;say('NEXT: '+TOURS[G.tour].name,'TIE-BREAK MULTIBALL',3,5);
  startMultiball();
}
function addCrowd(n){if(G.wildT>0||G.tilted)return;G.crowd+=n;if(G.crowd>=CROWD_MAX){G.crowd=0;G.wildT=WILD_SECS;say('THE CROWD GOES WILD','ALL SCORES DOUBLE',3,5);SFX.applause(3);SFX.jackpot();confetti();STG.cheer=1.5;G.flash=1.2;G.flashCol=0xfff0c0}}
function startMultiball(){
  G.mbActive=true;G.rally='off';G.lit=[];G.toServe=2;G.toServeT=1.2;G.saveT=14;MUS.intensity=1;refreshLamps();
}
function handleEvents(){
  for(let ei=0;ei<W.events.length;ei++){const e=W.events[ei];
    switch(e.type){
      case 'bumper':{const i=e.a;award(1000*(G.tour+1));SFX.bumper(i);SFX.pock(0.7);VIS.bumpers[i].t=1;spark(e.b,0xd8ff60,14);addCrowd(1);
        if(STG.A.mode==='idle'&&RNG()<0.4)setBotMode(STG.A,'swing');
        if(!hitShot('volley',e.b)&&!G.msgs.length)say('VOLLEY',(1000*(G.tour+1)).toLocaleString(),0.5,1);
        refreshLamps();break}
      case 'standup':{const i=e.a;award(6000*(G.tour+1));SFX.standup();VIS.standups[i].t=1;
        if(!G.cc[i]){G.cc[i]=1;if(G.cc.every(x=>x)){const v=40000*(G.tour+1);award(v);say('CROSS-COURT WINNER',v.toLocaleString(),2,3);SFX.chime([66,69,74,78],0.07,0.16);G.cc=[0,0,0];addCrowd(4)}}
        hitShot('cross',e.b);refreshLamps();break}
      case 'spinner':{G.spinW=Math.max(G.spinW,clamp(e.b*95,15,320));break}
      case 'sling':award(110);SFX.sling();VIS.slings[e.a==='L'?0:1].t=1;break;
      case 'wall':SFX.wall(e.b,e.c);break;
      case 'clack':SFX.clack(e.b);break;
      case 'flipHit':SFX.pock(clamp(e.b/3,0.25,1));break;
      case 'drop':{const i=e.a,d=L.drops[i];if(!d.active)break;d.active=false;G.drops[i]=1;award(3000*(G.tour+1));SFX.drop();
        if(G.drops.every(x=>x)){award(25000*(G.tour+1));G.dropT=1.6;
          if(!G.kick){G.kick=true;say('A · C · E','CHALLENGE IS READY',2.4,3)}else if(!G.hawk){G.hawk=true;say('A · C · E','HAWK-EYE IS LIT',2.4,3)}else say('A · C · E',(25000*(G.tour+1)).toLocaleString(),2,3);
          SFX.chime([69,73,76,81,85],0.06,0.18);G.flash=0.7;G.flashCol=0xff8060}
        hitShot('smash',e.b);refreshLamps();break}
      case 'lane':{const i=e.a;SFX.rollover();VIS.lanes[i].t=1;
        if(G.rally==='serve'&&G.serveT>0){G.serveT=0;
          if(i===G.skill){G.bonus.aces++;award(15000*(G.tour+1));SFX.call();G.ballInLane=false;pointTo(0,'ACE!')}
          else{say('SERVE IS IN','RALLY ON',1.2,2);startRally()}}
        if(!G.lanes[i]){G.lanes[i]=1;award(2500)}else award(500);
        if(G.lanes.every(x=>x)){G.lanes=[0,0,0];if(G.mult<5){G.mult++;say('S · E · T',`BONUS ${G.mult}X`,2,3)}else{award(50000);say('BONUS MAXED','50,000',2,3)}SFX.chime([69,73,76,81])}refreshLamps();break}
      case 'orbit':{award(5000*(G.tour+1));SFX.chime([66,69,74],0.06,0.12);if(!hitShot('back',e.a)&&!G.msgs.length)say('BACKHAND','DOWN THE LINE',1.1,1);refreshLamps();break}
      case 'rampStart':SFX.gate();SFX.whoosh();break;
      case 'rampFail':say('TOO SHORT…','',0.8,1);break;
      case 'rampDone':{G.bonus.lobs++;award(10000);if(!hitShot('lob',e.a)){SFX.chime([74,78,81],0.07,0.16);say('LOB',`${G.bonus.lobs} THIS BALL`,1.4,2)}refreshLamps();break}
      case 'scoop':SFX.scoop();VIS.umpire.t=1.4;{
        if(G.hawk&&!G.mbActive){G.hawk=false;const r=Math.floor(RNG()*6);SFX.call();
          const opts=[()=>{award(25000);say('HAWK-EYE','25,000',2,3)},()=>{G.saveT=Math.max(G.saveT,15);say('HAWK-EYE','LET: 15 SECONDS',2,3)},()=>{if(G.mult<5)G.mult++;say('HAWK-EYE',`BONUS ${G.mult}X`,2,3)},
            ()=>{if(G.rally==='live'||G.rally==='gap'){say('HAWK-EYE','OVERRULED: YOUR POINT',2,3);pointTo(0,'OVERRULED!')}else{award(30000);say('HAWK-EYE','30,000',2,3)}},
            ()=>{if(!G.kick){G.kick=true;say('HAWK-EYE','CHALLENGE IS READY',2,3)}else{award(20000);say('HAWK-EYE','20,000',2,3)}},
            ()=>{if(!G.extraGiven&&RNG()<0.5){G.extraGiven=true;G.extra=1;say('HAWK-EYE','EXTRA BALL',2.5,4);SFX.chime([62,66,69,74,78,81])}else{award(25000);say('HAWK-EYE','25,000',2,3)}}];opts[r]()}
        else award(5000*(G.tour+1));
        if(!hitShot('drop',e.a)&&!G.msgs.length)say('DROP SHOT',(5000*(G.tour+1)).toLocaleString(),1.2,1);
        refreshLamps()}break;
      case 'scoopKick':SFX.kick();break;
      case 'launch':break;
      case 'plungerFire':{SFX.launch(e.a);SFX.pock(1);if(G.rally==='serve'&&!G.mbActive)say('SERVE',`${Math.round(78+e.a*138)} KM/H`,1.3,2);break}
      case 'launched':if(G.ballInLane){G.ballInLane=false;if(G.saveArmed){G.saveT=SAVE_SECS;G.saveArmed=false}if(G.rally==='serve')G.serveT=3.2}SFX.gate();refreshLamps();break;
      case 'alley':G.alleyT=1.6;refreshLamps();break;
      case 'inlane':award(500);break;
      case 'outlane':{award(2000);
        if(e.a===0&&G.kick&&!G.tilted){G.kick=false;e.b.vx=0;e.b.vy=3.4;say('CHALLENGE!','THE BALL WAS IN',2.4,4);SFX.call();SFX.kick();umpire('Challenge. The ball was in.');G.flash=0.6;G.flashCol=0x60ffe8;refreshLamps()}
        else if(G.saveT<=0&&!G.mbActive){say('OUT!','',1.2,3);SFX.out();umpire('Out!');setBotMode(STG.A,'cheer')}
        break}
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
  if(G.saveT>0&&!G.tilted){say('LET','SECOND SERVE',2,4);umpire('Let. Second serve.');SFX.chime([69,74,78]);serveBall();if(!G.mbActive){G.ballInLane=true;G.rally='serve';G.serveT=0;G.lit=[];refreshLamps()}autoLaunchSoon();return}
  if(live>0){if(live===1&&G.mbActive){G.mbActive=false;MUS.intensity=0;say('TIE-BREAK OVER',TOURS[G.tour].name,2,2);G.rally='gap';G.gapT=1.2;refreshLamps()}return}
  // end of ball
  G.mbActive=false;MUS.intensity=0;G.rally='off';G.lit=[];
  const bonus=G.tilted?0:(G.bonus.pts*2000+G.bonus.aces*5000+G.bonus.lobs*1000+1000)*G.mult;
  G.score+=bonus;say('BONUS',`${bonus.toLocaleString()}`,2.5,4);refreshLamps();
  const gid=G.gameId;setTimeout(()=>{
    if(gid!==G.gameId||G.mode!=='play')return;
    if(G.extra>0){G.extra--;say('SHOOT AGAIN','',2,4);newBallSetup();return}
    if(G.ball>=G.balls){gameOver();return}
    G.ball++;say('BALL '+G.ball,'YOUR SERVE',2,3);newBallSetup();
  },2600);
}
function autoLaunchSoon(){const gid=G.gameId;setTimeout(()=>{if(gid!==G.gameId)return;plunger.pull=0.62+RNG()*0.2;plungerRelease()},900)}
function gameOver(){
  G.mode='over';const q=!G.tilted&&qualifies(G.score);SC.lastId=null;if(typeof speechSynthesis!=='undefined')try{speechSynthesis.cancel()}catch(e){}
  say(q?'TOP 10 SCORE!':'MATCH OVER',G.score.toLocaleString(),6,6);setBotMode(STG.A,'cheer');SFX.drain();if(q){SFX.jackpot();SFX.applause(3);confetti()}
  const gid=G.gameId,score=G.score;refreshLamps();
  const toTitle=()=>{if(gid!==G.gameId)return;G.mode='attract';document.body.classList.remove('playing');showStart()};
  setTimeout(()=>{if(gid!==G.gameId)return;if(q)askName(score,toTitle);else setTimeout(toTitle,3500)},2500);
}
function gameTick(dt){
  if(G.mode!=='play')return;
  const inPlay=W.balls.some(b=>(b.state==='play'||b.state==='ramp')&&!(b.x>LANE_X&&b.y<0.75));
  // serve window: a serve that misses every lane still starts the rally
  if(G.rally==='serve'&&G.serveT>0){G.serveT-=dt;if(G.serveT<=0)startRally()}
  if(G.rally==='gap'){G.gapT-=dt;if(G.gapT<=0){if(G.ballInLane){G.rally='serve';refreshLamps()}else startRally()}}
  if(G.rally==='live'&&inPlay){const before=G.clock;G.clock-=dt;
    if(G.clock<=5&&Math.ceil(G.clock)!==Math.ceil(before)&&G.clock>0)SFX.rollover();
    if((before>=6)!==(G.clock>=6))refreshLamps();
    if(G.clock<=0)pointTo(1,'TOO SLOW!')}
  if(G.spinW>0.5){G.spinA+=G.spinW*dt;G.spinW*=Math.exp(-1.15*dt);const half=Math.floor(G.spinA/Math.PI);if(half!==G.spinHalf){G.spinHalf=half;award(100*(G.tour+1));SFX.spinTick()}}else G.spinW=0;
  if(G.wildT>0){G.wildT-=dt;if(G.wildT<=0){G.wildT=0;say('THE CROWD SETTLES','',1.4,2);refreshLamps()}}
  if(G.saveT>0&&!G.ballInLane){G.saveT-=dt;if(G.saveT<=0)refreshLamps()}
  if(G.alleyT>0){G.alleyT-=dt;if(G.alleyT<=0)refreshLamps()}
  if(G.dropT>0){G.dropT-=dt;if(G.dropT<=0){resetDrops();refreshLamps()}}
  if(G.repaint>0){G.repaint-=dt;if(G.repaint<=0){paintSurface(G.tour);stageTour(G.tour);refreshLamps()}}
  if(G.toServe>0){G.toServeT=(G.toServeT||0)-dt;if(G.toServeT<=0){G.toServe--;G.toServeT=1.6;serveBall();const gid=G.gameId;setTimeout(()=>{if(gid!==G.gameId)return;plunger.pull=0.55+RNG()*0.3;plungerRelease()},500)}}
  if(G.lastNudge>0)G.lastNudge-=dt;
}
function doNudge(){
  if(G.mode!=='play'||G.tilted)return;
  nudge(rr(-0.25,0.25),0.35);G.shake=1;SFX.nudge();
  if(G.lastNudge>0){G.tiltW++;if(G.tiltW>=3){G.tilted=true;G.rally='off';G.lit=[];for(const f of W.flippers){f.enabled=false}say('DOUBLE FAULT','TILT',4,9);umpire('Double fault.');SFX.tilt();for(const k in VIS.inserts)VIS.inserts[k].target=0}else{say('FOOT FAULT',`WARNING ${G.tiltW}`,1.4,6);SFX.out()}}
  G.lastNudge=1.2;
}

// ===================== DOT MATRIX DISPLAY =====================
const DMD={c:null,g:null,buf:mkCanvas(128,32),t:0};
function dmdInit(){DMD.c=document.getElementById('dmdc');DMD.g=DMD.c.getContext('2d');DMD.bg=DMD.buf.getContext('2d',{willReadFrequently:true})}
function dmdDraw(dt){
  if(!DMD.g)return;DMD.t+=dt;const b=DMD.bg;b.fillStyle='#000';b.fillRect(0,0,128,32);b.fillStyle='#fff';b.textAlign='center';b.textBaseline='middle';
  let m=G.msgs[0];if(m){m.age+=dt;m.t-=dt;if(m.t<=0)G.msgs.shift()}
  const F=px=>`800 ${px}px ${FONT}`;
  const fit=(txt,y,px,x=64,maxw=124)=>{let f=px;b.font=F(f);while(f>7&&b.measureText(txt).width>maxw){f--;b.font=F(f)}b.fillText(txt,x,y)};
  if(m){const blink=m.pri>=5&&Math.floor(DMD.t*6)%2;if(!blink){fit(m.top,m.bottom?9:16,15);if(m.bottom)fit(m.bottom,24,12)}}
  else if(G.mode==='play'){
    // top: the points. bottom: games, what to hit and the shot clock, or the score
    const P=pointNames(),deuce=G.pts[0]>=3&&G.pts[0]===G.pts[1];
    b.textAlign='left';b.font=F(16);b.fillText(deuce?'DEUCE':`${P[0]}-${P[1]}`,2,9);
    b.textAlign='right';fit(G.score.toLocaleString(),9,14,126,70);b.textAlign='left';
    b.font=F(10);b.fillText(`G ${G.games[0]}-${G.games[1]}`,2,25);b.textAlign='right';
    if(G.rally==='live'){const sec=Math.ceil(G.clock);if(!(sec<=5&&Math.floor(DMD.t*4)%2))b.fillText(String(sec),126,25);b.textAlign='center';fit(G.lit.map(id=>SHOTS[id].n).join(' / '),25,10,70,78)}
    else{b.fillText(G.extra?'EXTRA':`BALL ${G.ball}`,126,25);b.textAlign='center';fit(G.mbActive?'TIE-BREAK!':G.rally==='serve'?'YOUR SERVE':(G.wildT>0?`2X ${Math.ceil(G.wildT)}`:TOURS[G.tour].short),25,10,68,60)}
    b.textAlign='center'}
  else{const slot=Math.floor(DMD.t/2.5),n=SC.list.length;
    if(n&&slot%2){const e=SC.list[Math.floor(slot/2)%n],r=SC.list.indexOf(e)+1;fit(`TOP 10   #${r}  ${e.name.toUpperCase()}`,10,13);fit(e.score.toLocaleString(),24,13)}
    else{fit(Math.floor(DMD.t/5)%2?'GAME · SET · MATCH':'CENTRE COURT',10,14);b.font=F(11);b.fillText(G.score?`LAST ${G.score.toLocaleString()}`:(n?`HIGH ${SC.list[0].score.toLocaleString()}`:'NEW BALLS PLEASE'),64,24)}}
  const d=b.getImageData(0,0,128,32).data,g=DMD.g;g.fillStyle='#050b05';g.fillRect(0,0,512,128);
  for(let y=0;y<32;y++)for(let x=0;x<128;x++){const v=d[(y*128+x)*4];const on=v>110;g.fillStyle=on?(v>200?'#dcff3c':'#9cc21c'):'#14260f';g.beginPath();g.arc(x*4+2,y*4+2,1.55,0,TAU);g.fill()}
}
