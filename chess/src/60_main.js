// ===================== GAME =====================
const $=id=>document.getElementById(id);
const E=engineFactory();
const LEVELS=[{depth:1,noise:160,randomChance:0.2,name:'Apprentice'},{depth:2,noise:60,randomChance:0.05,name:'Understudy'},{depth:3,noise:20,name:'Performer'},{depth:6,time:700,name:'Star'},{time:2000,name:'Maestro'}];
const MUSIC_SRC=window.MUSIC_SRC||'../pinball/puppet-theatre/music.mp3';
const SAVE_KEY='puppetchess.save',OPT_KEY='puppetchess.opts';
const GAME={mode:null,human:1,level:1,turnBoard:true,moves:[],sans:[],caps:[],busy:false,over:false,sel:-1,targets:[],hint:null,thinkId:0,started:false,gallery:false};
const OPT={fin:true,snd:true,mus:true,help:true,light:false};
// saving is optional: some frames refuse storage altogether
const STORE=(()=>{try{localStorage.getItem('x');return localStorage}catch(e){const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}}})();
try{Object.assign(OPT,JSON.parse(STORE.getItem(OPT_KEY)||'{}'))}catch(e){}
let pieceAt=new Map(),PIECES=[],BENCH={w:[],b:[]};
const homeYaw=P=>P.white?Math.PI:0; // both armies look across the board at each other

// ---------- the computer player (in a worker so animations keep running) ----------
let worker=null;
try{const src=engineFactory.toString()+`
const E=engineFactory();onmessage=e=>{const d=e.data;E.load(d.fen);for(const m of d.moves)E.make(m);postMessage({id:d.id,res:E.think(d.opts)})};`;
  worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){worker=null}
const E2=engineFactory();let pending={};
if(worker){worker.onmessage=e=>{const p=pending[e.data.id];if(p){delete pending[e.data.id];p(e.data.res)}};worker.onerror=()=>{worker=null;for(const k in pending){const p=pending[k];delete pending[k];p(null)}}}
function think(opts){const id=++GAME.thinkId;return new Promise(res=>{const local=()=>setTimeout(()=>{E2.load(START_FEN);for(const m of GAME.moves)E2.make(m);res({id,r:E2.think(opts)})},30);
  if(worker){pending[id]=r=>r?res({id,r}):local();worker.postMessage({id,fen:START_FEN,moves:GAME.moves.slice(),opts})}else local()})}
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// ---------- pieces on the board ----------
function spawnPiece(type,white,sq){const P=makePiece(type,white);P.sq=sq;const p=sqPos(sq);P.root.position.copy(p);P.root.rotation.y=homeYaw(P);resetPose(P);scene.add(P.root);PIECES.push(P);pieceAt.set(sq,P);return P}
function removePiece(P){scene.remove(P.root);PIECES=PIECES.filter(x=>x!==P)}
function rebuildPieces(){phyClear();for(const P of PIECES)scene.remove(P.root);PIECES=[];UP.length=0;landing=null;pieceAt=new Map();BENCH={w:[],b:[]};
  const bd=E.board();for(let sq=0;sq<128;sq++){if(sq&0x88)continue;const p=bd[sq];if(p)spawnPiece(Math.abs(p),p>0,sq)}
  for(const c of GAME.caps)if(c)toBench(makeBenchPiece(Math.abs(c),c>0));layoutBench(true)}
function makeBenchPiece(type,white){const P=makePiece(type,white);resetPose(P);scene.add(P.root);PIECES.push(P);return P}
function toBench(P){P.sq=-1;P.cut=true;P.busy=false;resetPose(P);P.root.visible=true;P.root.scale.setScalar(0.55);setExpr(P,'dizzy');(P.white?BENCH.w:BENCH.b).push(P)}
function layoutBench(snap){for(const [k,list] of Object.entries(BENCH)){const sx=(k==='w'?1:-1);list.forEach((P,i)=>{const col=Math.floor(i/8),row=i%8;const x=sx*(5.25+col*0.62),z=-3.5+row;P.root.position.set(x,0,z*sx);P.root.rotation.y=sx>0?-Math.PI/2:Math.PI/2;P.sway.rotation.set(0.18,0,0.12*sx)})}}

// ---------- highlights / status ----------
function refreshHL(){clearHL();const n=GAME.moves.length;if(n){const i=GAME.lastInfo;if(i){addHL(i.from,'last');addHL(i.to,'last')}}
  if(!GAME.over&&E.inCheck())addHL(E.kingSq(E.side()),'check');
  if(GAME.sel>=0){addHL(GAME.sel,'sel');if(OPT.help)for(const m of GAME.targets){const t=E.mTo(m);if(!GAME.targets.some(o=>o!==m&&E.mTo(o)===t&&E.mPro(o)>E.mPro(m)))addHL(t,E.piece(t)||E.mFl(m)===2?'cap':'move')}}
  if(GAME.hint){addHL(GAME.hint[0],'hint');addHL(GAME.hint[1],'hint')}}
function sideName(s){return s>0?'White':'Black'}
function setStatus(txt,sub=''){$('status').innerHTML='';const d=document.createElement('div');d.textContent=txt;$('status').append(d);if(sub){const s=document.createElement('small');s.textContent=sub;$('status').append(s)}}
function updateStatus(){if(GAME.over)return;const s=E.side();const chk=E.inCheck()?'Check! ':'';
  if(GAME.mode==='ai'){if(s===GAME.human)setStatus(chk+'Your move',`You are ${sideName(s)} · ${LEVELS[GAME.level].name}`);else setStatus(chk+'The computer is thinking…',LEVELS[GAME.level].name)}
  else setStatus(chk+`${sideName(s)} to move`,'Two players');
  $('undoBtn').disabled=!GAME.moves.length;$('hintBtn').disabled=!humanTurn();
  const parts=[];for(let i=0;i<GAME.sans.length;i+=2)parts.push(`${i/2+1}. ${GAME.sans[i]}${GAME.sans[i+1]?' '+GAME.sans[i+1]:''}`);$('moves').textContent=parts.slice(-5).join('  ')}
let bannerT;function banner(t,ms=1300){const b=$('banner');b.textContent=t;b.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('on'),ms)}
const humanTurn=()=>GAME.started&&!GAME.over&&!GAME.busy&&(GAME.mode==='pvp'||E.side()===GAME.human);

// ---------- moving ----------
async function animateMove(info){
  const A=pieceAt.get(info.from),V=info.captured?pieceAt.get(info.capSq):null;const to=sqPos(info.to);A.busy=true;A.acts=(A.acts||0)+1;WATCH.p=A;WATCH.until=ANIM.t+3;
  // when the board is zoomed in, step back to show a move that happens out of sight
  if(ZOOM.k>1&&!squaresInView([info.from,info.to])){ZOOM.away=true;camToBoard();await wait(0.35)}
  if(V){V.busy=true;V.acts=(V.acts||0)+1;if(OPT.fin&&!GAME.instant)await runFinisher(A,V);else{await walkTo(A,between(A,V,0.6),{step:0.12});sfx.pop();await fateShrinkAway(V,0.25)}
    pieceAt.delete(info.capSq);V.root.visible=true;toBench(V);layoutBench()}
  if(info.rook){const R=pieceAt.get(info.rook.from);R.busy=true;await all(walkTo(A,to),(async()=>{await wait(0.2);await faceTo(R,sqPos(info.rook.to),0.15);sfx.whoosh(0.3);await hop(R,sqPos(info.rook.to),0.5,0.7);await turn(R,homeYaw(R),0.2);R.busy=false})());
    pieceAt.delete(info.rook.from);pieceAt.set(info.rook.to,R);R.sq=info.rook.to}
  else await walkTo(A,to);
  A.root.position.copy(to);pieceAt.delete(info.from);pieceAt.set(info.to,A);A.sq=info.to;
  if(landing){await landing;landing=null}
  if(info.promo){sfx.promote();fxPuff(to.clone().add(V3(0,0.3,0)),{n:16,size:0.6,color:0xfff0d0});fxSpark(to.clone().add(V3(0,0.4,0)),{n:20});removePiece(A);const N=spawnPiece(info.promo,A.white,info.to);N.root.scale.setScalar(0.01);N.busy=true;
    await tw(0.4,e=>N.root.scale.setScalar(Math.max(0.01,e)),ease.back);fxText('TA-DA!',headPos(N,0.3),{size:0.8});N.busy=false;return}
  await turn(A,homeYaw(A),0.22);A.busy=false}
const lastVariant={};
function pickVariant(key,want){const list=FIN[key];if(want!=null&&list[want])return want;let i;do{i=Math.floor(Math.random()*list.length)}while(list.length>1&&i===lastVariant[key]);lastVariant[key]=i;return i}
// ---------- a clear stage for a capture ----------
// Pieces that stand where the fight happens, on the loser's way out or in front of the camera are pulled up on their strings and let down again afterwards.
const UP=[];
function pullUp(P){if(UP.includes(P))return;UP.push(P);P.busy=true;const y0=P.root.position.y;tw(0.4,e=>{P.root.position.y=y0+4.5*e},ease.in,()=>offStage(P)).then(()=>{if(UP.includes(P))P.root.visible=false})}
const onBoard=P=>P.sq>=0&&P.root.visible&&!P.busy;
function clearPath(from,dir,w=0.75,len=8){for(const P of PIECES)if(onBoard(P)){const x=P.root.position.x-from.x,z=P.root.position.z-from.z,a=x*dir.x+z*dir.z;if(a>0.2&&a<len&&Math.abs(x*dir.z-z*dir.x)<w)pullUp(P)}}
function clearStage(vp,dir,gap){if(GAME.gallery)return;const mx=vp.x-dir.x*gap/2,mz=vp.z-dir.z*gap/2,cx=CAM.pos.x-mx,cz=CAM.pos.z-mz,D=Math.hypot(cx,cz);
  for(const P of PIECES)if(onBoard(P)){const x=P.root.position.x-vp.x,z=P.root.position.z-vp.z,a=x*dir.x+z*dir.z,l=Math.abs(x*dir.z-z*dir.x);
    const qx=P.root.position.x-mx,qz=P.root.position.z-mz,t=(qx*cx+qz*cz)/D,s=Math.abs(qx*cz-qz*cx)/D; // t: towards the camera, s: beside the line of sight
    if((a>-gap-0.85&&a<1.4&&l<1.05)||Math.hypot(a+gap,l)<1.15||(t>0.2&&t<D+0.6&&s<(gap/2+0.75)*(1-t/D)+0.5))pullUp(P)}
  clearPath(vp,dir)}
function clearAround(p){const cx=CAM.pos.x-p.x,cz=CAM.pos.z-p.z,D=Math.hypot(cx,cz);for(const P of PIECES)if(onBoard(P)){const x=P.root.position.x-p.x,z=P.root.position.z-p.z,t=(x*cx+z*cz)/D;if(Math.hypot(x,z)<1.2||(t>0&&t<D+0.6&&Math.abs(x*cz-z*cx)/D<1.3*(1-t/D)+0.5))pullUp(P)}}
async function letDown(){const l=UP.splice(0);await all(...l.map((P,i)=>{P.root.visible=true;const y0=Math.min(4.5,Math.max(2.5,P.root.position.y));P.root.position.y=y0;return tw(0.45+i%4*0.05,e=>P.root.position.y=y0*(1-e),ease.out).then(()=>{P.root.position.y=0;P.busy=false})}))}
let landing=null;
async function runFinisher(A,V,want){const key=`${A.type}x${V.type}`,vi=pickVariant(key,want),F=FIN[key][vi];
  document.body.classList.add('finisher');$('finName').textContent=`${PNAME[A.type]} takes ${PNAME[V.type]} · ${F.name}`;GAME.inFinisher=true;
  const gap=F.gap||(vi===0&&FIN_GAP[key])||0.95,vp=V.root.position.clone(),top={top:Math.max(A.h,V.h)+0.46},d0=dirAV(A,V);camAction(vp.clone().addScaledVector(d0,-gap),vp,top);clearStage(vp,d0,gap);camAction(A.root.position,vp,top);
  const d=Math.hypot(vp.x-A.root.position.x,vp.z-A.root.position.z);
  if(d>gap+0.05){const t=vp.clone().addScaledVector(dirAV(A,V),-gap);await walkTo(A,t)}else await faceTo(A,vp,0.2);
  camAction(A.root.position,vp,top);await faceTo(V,A.root.position,0.2);setExpr(A,'angry');setExpr(V,'shock');await wait(0.25);
  ACT.A=A;try{await F.run(A,V,{dir:dirAV(A,V)})}catch(e){console.error('finisher',key,e)}
  ANIM.skip=false;await wait(0.15);clearFX();V.root.visible=false;resetPose(A);setExpr(A,'happy');A.sway.visible=true;A.cut=false;A.stringLift=0;
  document.body.classList.remove('finisher');GAME.inFinisher=false;camToBoard();landing=letDown()}
function skipFinisher(){if(GAME.inFinisher)flushTweens()}

async function playMove(m){
  GAME.busy=true;GAME.sel=-1;GAME.targets=[];GAME.hint=null;refreshHL();
  const info=E.moveInfo(m);const san=E.san(m,E.legal());
  await animateMove(info);if(ZOOM.away){ZOOM.away=false;camToBoard()}
  E.make(m);GAME.moves.push(m);GAME.sans.push(san);GAME.caps.push(info.captured||0);GAME.lastInfo=info;save();
  const st=E.status();
  if(st!=='play'){await endGame(st);GAME.busy=false;return}
  if(E.inCheck()){sfx.check();banner('Check!');const K=pieceAt.get(E.kingSq(E.side()));if(K){K.busy=true;setExpr(K,'shock');const n=K.acts=(K.acts||0)+1;shake(K,0.06,0.5).then(()=>{if(K.acts!==n)return;K.busy=false;setTimeout(()=>{if(K.acts===n)setExpr(K,'happy')},900)})}}
  if(GAME.mode==='pvp'&&GAME.turnBoard){await turnAudience(E.side())}
  GAME.busy=false;refreshHL();updateStatus();nextTurn()}
async function turnAudience(side){if(CAM.side===side)return;CAM.side=side;camToBoard();await wait(0.45)}
async function nextTurn(){if(GAME.over||GAME.mode!=='ai'||E.side()===GAME.human)return;
  GAME.busy=true;updateStatus();const t0=performance.now();const ply=GAME.moves.length;const {id,r}=await think(LEVELS[GAME.level]);
  if(id!==GAME.thinkId||ply!==GAME.moves.length||GAME.over||!GAME.started)return; // cancelled by undo or a new game
  const wait_=Math.max(0,600-(performance.now()-t0));await new Promise(res=>setTimeout(res,wait_));if(id!==GAME.thinkId)return;
  if(r&&r.move)await playMove(r.move);else GAME.busy=false}
async function endGame(st){GAME.over=true;STORE.removeItem(SAVE_KEY);refreshHL();const loser=E.side();
  let title,sub;if(st==='checkmate'){const winner=-loser;title='Checkmate!';sub=GAME.mode==='ai'?(winner===GAME.human?'You win. Bravo!':'The computer wins this time.'):`${sideName(winner)} wins!`;
    setStatus('Checkmate!',sub);const K=pieceAt.get(E.kingSq(loser));if(K){K.busy=true;banner('Checkmate!',1600);await wait(0.8);if(!GAME.instant)try{await checkmateShow(K)}catch(e){console.error('checkmate show',e)}}clearFX();
    if(GAME.mode==='ai'&&winner!==GAME.human)sfx.sad();else sfx.applause(3)}
  else{title='A draw';sub={stalemate:'Stalemate: no legal moves, but no check.',fifty:'Fifty moves without a capture or a pawn move.',repetition:'The same position came up three times.',material:'Not enough pieces left to checkmate.'}[st];setStatus('A draw',sub);sfx.applause(1.5)}
  $('endT').textContent=title;$('endSub').textContent=sub;$('endCard').classList.add('open')}

// ---------- input ----------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(V3(0,1,0),0);
function pickSquare(e){ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const meshes=[];for(const P of PIECES)if(P.sq>=0&&P.root.visible)P.root.traverse(o=>{if(o.isMesh)meshes.push(o)});
  const hit=ray.intersectObjects(meshes,false)[0];if(hit){const P=hit.object.userData.piece;if(P&&P.sq>=0)return P.sq}
  const p=V3();if(!ray.ray.intersectPlane(plane,p))return -1;const f=Math.floor(p.x+4),r=Math.floor(4-p.z);if(f<0||f>7||r<0||r>7)return -1;return r*16+f}
function tapBoard(e){auInit();if(GAME.inFinisher){skipFinisher();return}if(!humanTurn())return;
  const sq=pickSquare(e);if(sq<0){GAME.sel=-1;GAME.targets=[];refreshHL();return}
  if(GAME.sel>=0){const ms=GAME.targets.filter(m=>E.mTo(m)===sq);if(ms.length){if(ms.length>1)askPromo(ms);else playMove(ms[0]);return}}
  const p=E.piece(sq);if(p&&(p>0)===(E.side()>0)){GAME.sel=sq;GAME.targets=E.legal().filter(m=>E.mFrom(m)===sq);sfx.select();const P=pieceAt.get(sq);
    if(P){WATCH.p=P;WATCH.until=ANIM.t+2.5;P.gl.t=0}refreshHL()}
  else{if(GAME.sel>=0)sfx.bad();GAME.sel=-1;GAME.targets=[];refreshHL()}}
function askPromo(ms){$('promo').classList.add('open');$('promoRow').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('promo').classList.remove('open');const m=ms.find(x=>E.mPro(x)===+b.dataset.p);playMove(m)}}

// ---------- game setup ----------
function newGame(o){GAME.thinkId++;resetZoom();Object.assign(GAME,{moves:[],sans:[],caps:[],over:false,sel:-1,targets:[],hint:null,busy:false,lastInfo:null,started:true},o);
  E.load(START_FEN);for(const m of (o.replay||[])){const i=E.moveInfo(m);GAME.sans.push(E.san(m,E.legal()));GAME.caps.push(i.captured||0);E.make(m);GAME.moves.push(m);GAME.lastInfo=i}
  CAM.side=GAME.mode==='ai'?GAME.human:(GAME.turnBoard?E.side():1);camToBoard();rebuildPieces();refreshHL();updateStatus();save();
  $('start').classList.add('gone');document.body.classList.add('playing');$('endCard').classList.remove('open');
  if(OPT.mus)musicStart(MUSIC_SRC);setTimeout(nextTurn,500)}
function save(){if(!GAME.started||GAME.over||GAME.gallery)return;STORE.setItem(SAVE_KEY,JSON.stringify({mode:GAME.mode,human:GAME.human,level:GAME.level,turnBoard:GAME.turnBoard,moves:GAME.moves}))}
function undo(){if(!GAME.moves.length||GAME.inFinisher)return;GAME.thinkId++;
  let n=1;if(GAME.mode==='ai'&&!GAME.busy&&E.side()===GAME.human&&GAME.moves.length>=2)n=2;if(GAME.mode==='ai'&&GAME.over&&E.side()!==GAME.human)n=1;if(GAME.mode==='ai'&&GAME.over&&E.side()===GAME.human&&GAME.moves.length>=2)n=2;
  ANIM.list.length=0;ZOOM.away=false;clearFX();for(let i=0;i<n;i++){E.unmake();GAME.moves.pop();GAME.sans.pop();GAME.caps.pop()}
  GAME.over=false;GAME.busy=false;GAME.sel=-1;GAME.targets=[];GAME.hint=null;$('endCard').classList.remove('open');
  E.load(START_FEN);GAME.lastInfo=null;for(const m of GAME.moves){GAME.lastInfo=E.moveInfo(m);E.make(m)}
  if(GAME.mode==='pvp'&&GAME.turnBoard)CAM.side=E.side();camToBoard();rebuildPieces();refreshHL();updateStatus();save();nextTurn()}
async function hint(){if(!humanTurn())return;$('hintBtn').disabled=true;setStatus('The coach is thinking…');const ply=GAME.moves.length;const {r}=await think({time:900,depth:8});
  if(ply!==GAME.moves.length)return;$('hintBtn').disabled=false;if(!r||!r.move){updateStatus();return}
  GAME.hint=[E.mFrom(r.move),E.mTo(r.move)];refreshHL();updateStatus();setStatus('Coach: try '+E.san(r.move,E.legal()),'The blue squares show the move')}

// ---------- finisher gallery ----------
const GAL_SQ={1:[0x33,0x44],2:[0x33,0x45],3:[0x33,0x55],4:[0x33,0x63],5:[0x33,0x55],6:[0x33,0x43]};
async function galleryRun(list){GAME.gallery=true;document.body.classList.add('gallery');GAME.galStop=false;$('gallery').classList.remove('open');$('start').classList.add('gone');document.body.classList.add('playing');
  const hidden=PIECES.filter(P=>P.root.visible);hidden.forEach(P=>P.root.visible=false);clearHL();const prevSide=CAM.side;CAM.side=1;
  for(const [a,v,vi] of list){if(GAME.galStop)break;const [sa,sv]=GAL_SQ[a];const A=makePiece(a,true),V=makePiece(v,false);
    for(const [P,sq] of [[A,sa],[V,sv]]){P.sq=sq;P.root.position.copy(sqPos(sq));P.root.rotation.y=0;resetPose(P);scene.add(P.root);PIECES.push(P)}
    setStatus(`${PNAME[a]} takes ${PNAME[v]}`,'Finisher gallery');camAction(A.root.position,V.root.position,{top:Math.max(A.h,V.h)+0.46});await wait(0.5);A.busy=V.busy=true;
    await runFinisher(A,V,vi);await walkTo(A,sqPos(sv));await wait(0.5);removePiece(A);removePiece(V)}
  hidden.forEach(P=>P.root.visible=true);CAM.side=prevSide;camToBoard();GAME.gallery=false;document.body.classList.remove('gallery');refreshHL();
  if(GAME.started)updateStatus();else{$('start').classList.remove('gone');document.body.classList.remove('playing')}}

// ---------- menus ----------
function bindUI(){
  bindZoom(canvas,tapBoard,()=>GAME.started&&!GAME.inFinisher&&!GAME.gallery&&!ZOOM.away&&!$('endCard').classList.contains('open'));
  for(const [id,k] of [['optFin','fin'],['optSnd','snd'],['optMus','mus'],['optHelp','help'],['optLight','light']]){const el=$(id);el.checked=OPT[k];el.onchange=()=>{OPT[k]=el.checked;PHY.light=OPT.light;STORE.setItem(OPT_KEY,JSON.stringify(OPT));AU.on=OPT.snd;MUSIC.on=OPT.mus;if(!OPT.mus)musicStop();refreshHL()}}
  AU.on=OPT.snd;MUSIC.on=OPT.mus;PHY.light=OPT.light;
  const lv=STORE.getItem('puppetchess.level');if(lv)$('lvl').value=lv;
  $('playAI').onclick=()=>{auInit();const c=$('col').value;const human=c==='w'?1:c==='b'?-1:(Math.random()<0.5?1:-1);STORE.setItem('puppetchess.level',$('lvl').value);newGame({mode:'ai',human,level:+$('lvl').value})};
  $('play2').onclick=()=>{auInit();newGame({mode:'pvp',turnBoard:$('turnOpt').value==='1'})};
  let sv=null;try{sv=JSON.parse(STORE.getItem(SAVE_KEY)||'null')}catch(e){}
  if(sv&&sv.moves&&sv.moves.length){$('resumeBtn').style.display='block';$('resumeBtn').onclick=()=>{auInit();newGame({mode:sv.mode,human:sv.human,level:sv.level,turnBoard:sv.turnBoard,replay:sv.moves})}}
  $('menuBtn').onclick=()=>{if(GAME.gallery){GAME.galStop=true;skipFinisher();return}$('pause').classList.add('open')};
  $('pResume').onclick=()=>$('pause').classList.remove('open');
  $('pNew').onclick=()=>{$('pause').classList.remove('open');newGame({mode:GAME.mode,human:GAME.mode==='ai'&&$('col').value==='r'?-GAME.human:GAME.human,level:GAME.level,turnBoard:GAME.turnBoard})};
  $('pQuit').onclick=()=>{$('pause').classList.remove('open');GAME.started=false;GAME.thinkId++;document.body.classList.remove('playing');$('start').classList.remove('gone');save();musicStop()};
  $('pGallery').onclick=()=>{$('pause').classList.remove('open');$('gallery').classList.add('open')};
  $('undoBtn').onclick=undo;$('hintBtn').onclick=hint;$('viewBtn').onclick=()=>{CAM.view=(CAM.view+1)%3;camToBoard()};
  $('eNew').onclick=()=>{$('endCard').classList.remove('open');newGame({mode:GAME.mode,human:GAME.human,level:GAME.level,turnBoard:GAME.turnBoard})};
  $('eLook').onclick=()=>$('endCard').classList.remove('open');
  $('eMenu').onclick=()=>{$('endCard').classList.remove('open');GAME.started=false;document.body.classList.remove('playing');$('start').classList.remove('gone');musicStop()};
  for(const id of ['gA','gV'])$(id).innerHTML=[1,2,3,4,5,6].filter(t=>id==='gA'||t!==6).map(t=>`<option value="${t}">${PNAME[t]}</option>`).join('');
  $('gPlay').onclick=()=>{auInit();const k=$('gN').value;galleryRun([[+$('gA').value,+$('gV').value,k==='r'?null:+k]])};
  $('gAll').onclick=()=>{auInit();const l=[];for(let a=1;a<=6;a++)for(let v=1;v<=5;v++)for(let i=0;i<FIN[a+'x'+v].length;i++)l.push([a,v,i]);galleryRun(l)};
  $('gClose').onclick=()=>$('gallery').classList.remove('open');
  addEventListener('resize',()=>{if(GAME.started&&!GAME.inFinisher)camToBoard()});
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(GAME.inFinisher)skipFinisher();else if(GAME.started)$('pause').classList.toggle('open')}if(e.key===' '&&GAME.inFinisher)skipFinisher()});
}

// ---------- main loop ----------
let last=performance.now(),titleT=0;
let simT=0;
// a phone that can't keep up during a capture gets the lighter effects by itself (until the page is opened again)
function tooSlow(dt){if(PHY.light||!GAME.inFinisher||!(PHY.rags.length||PHY.bits.length))return;PHY.slow=PHY.slow*0.97+dt*0.03;if(PHY.slow>1/26)PHY.light=true}
function frame(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(!window.__pc.manual&&!filming()){update(dt);tooSlow(dt);renderer.render(scene,camera)}requestAnimationFrame(frame)}
function update(dt){simT+=dt;stepTweens(dt);stepFX(dt);const t=simT;
  for(const P of PIECES){if(!P.root.visible)continue;const bench=P.sq<0&&!P.busy&&!GAME.inFinisher;if(!P.busy&&P.sq>=0)idle(P,t,dt);if(!bench&&!P.rag&&!P.limp){stepPuppet(P,dt);if(P.busy)groundPuppet(P);else P.lag.position.y=0}stepFace(P,dt)}
  stepPhysics(dt);
  if(!GAME.started&&!GAME.gallery){titleT+=dt;const a=titleT*0.12;CAM.pos.set(Math.sin(a)*12,6.5,Math.cos(a)*12);CAM.look.set(0,0.4,0);CAM.k=1.5}
  updateStrings(PIECES);stepCam(dt)}

// at rest the strings are never quite still; the chosen puppet is lifted off its square, ready to go
function idle(P,t,dt){const ph=P.phase,sel=GAME.sel===P.sq&&GAME.sel>=0;P.lift+=((sel?1:0)-P.lift)*(1-Math.exp(-dt*10));const L=P.lift;
  P.sway.rotation.z=Math.sin(t*1.3+ph)*0.028+Math.sin(t*3.1)*0.06*L;P.sway.rotation.x=Math.sin(t*0.9+ph*1.7)*0.02;P.root.position.y=Math.abs(Math.sin(t*1.1+ph))*0.01+L*(0.2+Math.sin(t*3.6)*0.03);
  P.armR.rotation.x=Math.sin(t*1.2+ph)*0.12-L*0.5+Math.sin(t*4)*0.25*L;P.armL.rotation.x=-Math.sin(t*1.2+ph)*0.12-L*0.5-Math.sin(t*4)*0.25*L;P.armR.rotation.z=-P.armRest-L*0.45;P.armL.rotation.z=P.armRest+L*0.45}

// cut the splinters and measure the parts in quiet moments, so the first capture doesn't stutter
function warmUp(){const jobs=[];for(const k in PUP){const g=PUP[k].geo;for(const n in g)jobs.push(()=>hullPts(g[n]));jobs.push(()=>ballsOf(g.body,3),()=>ballsOf(g.head,1),()=>shardsOf(g.body,PHY.light?9:15))}const next=()=>{const j=jobs.shift();if(j){j();setTimeout(next,60)}};setTimeout(next,1500)}
async function boot(){const lt=$('loadt');try{
  buildMaterials();await loadPuppets();buildStage();resize();E.load(START_FEN);rebuildPieces();CAM.cur.set(0,6.5,12);camera.position.copy(CAM.cur);
  bindUI();renderer.compile(scene,camera);requestAnimationFrame(frame);
  lt.textContent='';$('playAI').disabled=false;$('play2').disabled=false;window.__pc.ready=true;warmUp()}catch(e){lt.textContent='Something went wrong: '+e.message;console.error(e)}}
window.__pc={PUP,PHY,CANNON,ragStart,breakUp,reelIn,toss,settle,FX,THREE,lowest,ZOOM,zoomTo,boardPoint,WATCH,setExpr,E,GAME,FIN,fitDist,camera,V3,PIECES:()=>PIECES,playMove,newGame,galleryRun,flushTweens,CAM,camToBoard,ANIM,pieceAt:()=>pieceAt,render:()=>renderer.render(scene,camera),step:(n,dt=1/30)=>{for(let i=0;i<n;i++)update(dt)},manual:false,renderer,undo,hint,setInstant:v=>GAME.instant=v};
