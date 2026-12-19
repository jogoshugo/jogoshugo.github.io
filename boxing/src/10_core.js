// ===================== ROAD TO THE BELT =====================
// An original boxing career game: a poor family, an old coach, gym mini-games, tournaments and a little life simulation.
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const stage=document.getElementById('stage'),uiEl=document.getElementById('ui'),view=document.getElementById('view');
const W=960,H=540;
let scale=1,dpr=1,uiK=1;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.floor(Math.random()*a.length)];
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function resize(){dpr=Math.min(2,window.devicePixelRatio||1);const vw=innerWidth,vh=innerHeight;
  scale=Math.min(vw/W,vh/H);const sw=Math.round(W*scale),sh=Math.round(H*scale);
  stage.style.width=sw+'px';stage.style.height=sh+'px';
  cv.width=Math.round(sw*dpr);cv.height=Math.round(sh*dpr);cv.style.width=sw+'px';cv.style.height=sh+'px';
  // the HTML layer keeps text readable on small phones: it is scaled less than the picture
  uiK=clamp(scale,0.72,1.25);uiEl.style.width=sw/uiK+'px';uiEl.style.height=sh/uiK+'px';uiEl.style.transform=`scale(${uiK})`;uiEl.style.transformOrigin='0 0';
  $('rotate').classList.toggle('open',TOUCH&&vh>vw*1.05&&!rotateDismissed)}
let rotateDismissed=false;$('rotate').onclick=()=>{rotateDismissed=true;resize()};
addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(()=>resize()).observe(document.documentElement);

// ---------- pointer & keys (logical canvas coordinates) ----------
const IN={x:0,y:0,down:false,keys:new Set(),pressed:new Set(),clicks:0};
function toLogical(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
cv.addEventListener('pointerdown',e=>{const p=toLogical(e);IN.x=p.x;IN.y=p.y;IN.down=true;IN.clicks++;audioUnlock();scene&&scene.pointerDown&&scene.pointerDown(p.x,p.y,e)});
addEventListener('pointermove',e=>{const p=toLogical(e);IN.x=p.x;IN.y=p.y;scene&&scene.pointerMove&&scene.pointerMove(p.x,p.y,e)});
addEventListener('pointerup',e=>{IN.down=false;scene&&scene.pointerUp&&scene.pointerUp()});
addEventListener('pointercancel',()=>{IN.down=false});
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(!IN.keys.has(k))IN.pressed.add(k);IN.keys.add(k);audioUnlock();
  if(k==='m'){toggleMusic();return}if(k==='n'){toggleSound();return}
  if(dlg.open&&(k===' '||k==='Enter')){e.preventDefault();dlgAdvance();return}
  if(scene&&scene.key){if(scene.key(k,e)!==false&&[' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()}});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;IN.keys.delete(k);scene&&scene.keyUp&&scene.keyUp(k)});

// ---------- sound: everything is synthesised (original music, no samples) ----------
let AC=null,master=null,sfxBus=null,musBus=null;
const SET=(()=>{try{return JSON.parse(localStorage.getItem('beltSettings'))||{}}catch(e){return{}}})();
let soundOn=SET.sound!==false,musicOn=SET.music!==false;
function saveSettings(){try{localStorage.setItem('beltSettings',JSON.stringify({sound:soundOn,music:musicOn,lang:SET.lang}))}catch(e){}}
function audioUnlock(){if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.8;master.connect(AC.destination);
    sfxBus=AC.createGain();sfxBus.gain.value=soundOn?1:0;sfxBus.connect(master);musBus=AC.createGain();musBus.gain.value=musicOn?.42:0;musBus.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(wantTrack)startMusic(wantTrack,true)}catch(e){AC=null}}
let noiseBuf=null;
function updateSoundBtns(){$('btnMusic').textContent='♪ '+tl('Music','Música');$('btnMusic').classList.toggle('off',!musicOn);$('btnSound').classList.toggle('off',!soundOn)}
function toggleMusic(){musicOn=!musicOn;saveSettings();updateSoundBtns();if(musBus)musBus.gain.setTargetAtTime(musicOn?.42:0,AC.currentTime,.05)}
function toggleSound(){soundOn=!soundOn;saveSettings();updateSoundBtns();if(sfxBus)sfxBus.gain.setTargetAtTime(soundOn?1:0,AC.currentTime,.05)}
$('btnMusic').onclick=()=>{audioUnlock();toggleMusic()};$('btnSound').onclick=()=>{audioUnlock();toggleSound()};
function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function tone(f,dur,type='sine',vol=.3,when=0,bus,slide){if(!AC)return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);env(g,t,.005,vol,dur);o.connect(g);g.connect(bus||sfxBus);o.start(t);o.stop(t+dur+.05)}
function noise(dur,vol=.3,freq=1200,q=1,when=0,type='bandpass',bus,f2){if(!AC)return;const t=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+dur);f.Q.value=q;env(g,t,.004,vol,dur);
  s.connect(f);f.connect(g);g.connect(bus||sfxBus);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
function sfx(n,p=1){if(!AC||!soundOn)return;
  switch(n){
  case'punch':noise(.09,.5*p,900,.8,0,'lowpass');tone(110,.12,'sine',.5*p,0,null,45);break;
  case'heavy':noise(.14,.6*p,700,.7,0,'lowpass');tone(90,.2,'sine',.7*p,0,null,35);noise(.05,.3,3000,1);break;
  case'block':noise(.07,.35,2200,2);tone(300,.06,'square',.06);break;
  case'whoosh':noise(.16,.18,600,1.5,0,'bandpass',null,2400);break;
  case'bell':[1,2.76,5.4].forEach((m,i)=>tone(880*m,1.4-i*.3,'sine',.22/(i+1)));break;
  case'bell3':for(let i=0;i<3;i++)[1,2.76].forEach((m,j)=>tone(880*m,.5,'sine',.2/(j+1),i*.22));break;
  case'crowd':noise(2.2,.16*p,700,.4,0,'bandpass');noise(1.8,.1*p,1600,.6,.1);break;
  case'coin':tone(1046,.08,'square',.1);tone(1568,.18,'square',.1,.07);break;
  case'click':tone(660,.04,'triangle',.12);break;
  case'good':tone(784,.08,'triangle',.18);tone(1175,.14,'triangle',.16,.06);break;
  case'perfect':tone(988,.08,'triangle',.2);tone(1319,.08,'triangle',.18,.06);tone(1976,.2,'triangle',.14,.12);break;
  case'miss':tone(220,.18,'sawtooth',.08,0,null,140);break;
  case'clank':noise(.08,.4,3400,6);tone(520,.25,'triangle',.08);tone(1240,.2,'sine',.05);break;
  case'rope':noise(.06,.2,3000,1.2,0,'highpass');break;
  case'bag':noise(.12,.55,300,.7,0,'lowpass');tone(70,.16,'sine',.5);break;
  case'speedbag':noise(.04,.4,1800,1.4);tone(200,.05,'sine',.3);break;
  case'up':[523,659,784,1046].forEach((f,i)=>tone(f,.14,'triangle',.16,i*.08));break;
  case'fanfare':[523,523,784,1046,988,1046].forEach((f,i)=>tone(f,i==5?.6:.16,'sawtooth',.09,[0,.12,.24,.42,.6,.72][i]));
    [262,392,523].forEach(f=>tone(f,1.3,'triangle',.07,.72));break;
  case'down':tone(300,.5,'sawtooth',.1,0,null,90);noise(.3,.4,300,.6,0,'lowpass');break;
  case'count':tone(440,.08,'square',.07);break;
  case'heart':tone(392,.12,'sine',.2);tone(523,.2,'sine',.18,.1);break;
  case'sad':tone(392,.25,'triangle',.12);tone(330,.25,'triangle',.12,.22);tone(262,.5,'triangle',.12,.44);break;
  }}

// ---------- music: three short original loops ----------
let wantTrack=null,curTrack=null,musTimer=null,musStep=0,musNext=0;
const N=s=>{const m={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let n=m[s[0]],i=1;if(s[i]==='#'){n++;i++}else if(s[i]==='b'){n--;i++}return 440*Math.pow(2,(n-9+12*(parseInt(s.slice(i))-4))/12)};
const TRACKS={
  town:{bpm:96,bass:['C2','','C2','E2','F2','','F2','A2','G2','','G2','B2','C3','','G2','E2'],chords:[['E4','G4','C5'],['F4','A4','C5'],['G4','B4','D5'],['E4','G4','C5']],
    lead:['G5','','E5','','C5','','D5','E5','F5','','A5','','G5','','','','B5','','G5','','D5','','E5','F5','E5','','C5','','D5','','',''],kick:[1,0,0,0,1,0,1,0],snare:[0,0,1,0,0,0,1,0],hat:1,leadType:'triangle'},
  gym:{bpm:118,bass:['A1','A2','A1','A2','G1','G2','G1','G2','F1','F2','F1','F2','E1','E2','G1','G#1'],chords:[['A3','C4','E4'],['G3','B3','D4'],['F3','A3','C4'],['E3','G#3','B3']],
    lead:['A4','','C5','','E5','','D5','C5','B4','','D5','','G5','','',''],kick:[1,0,0,1,1,0,0,0],snare:[0,0,1,0,0,0,1,1],hat:2,leadType:'square'},
  fight:{bpm:132,bass:['D2','D2','','D2','F2','','D2','C2','D2','D2','','D2','A1','','C2','',],chords:[['D3','F3','A3'],['D3','F3','A3'],['Bb2','D3','F3'],['C3','E3','G3']],
    lead:['','','','','A4','','','G4','F4','','E4','','D4','','',''],kick:[1,0,1,0,1,0,1,0],snare:[0,0,1,0,0,0,1,0],hat:2,leadType:'sawtooth'}};
function startMusic(name,force){wantTrack=name;if(!AC)return;if(curTrack===name&&!force)return;curTrack=name;musStep=0;musNext=AC.currentTime+.08;
  if(!musTimer)musTimer=setInterval(musTick,50)}
function stopMusic(){wantTrack=null;curTrack=null}
function musTick(){if(!AC||!curTrack)return;const T=TRACKS[curTrack],sp=60/T.bpm/2;
  while(musNext<AC.currentTime+.2){const s=musStep,t=musNext-AC.currentTime;
    const b=T.bass[s%T.bass.length];if(b){tone(N(b),sp*.9,'triangle',.3,t,musBus);tone(N(b)*2,sp*.5,'sawtooth',.04,t,musBus)}
    if(s%8===0){const ch=T.chords[Math.floor(s/8)%T.chords.length];ch.forEach(n=>tone(N(n),sp*3.2,'triangle',.045,t,musBus));if(curTrack==='gym'&&s%16===8)ch.forEach(n=>tone(N(n)*2,sp*.4,'square',.02,t+sp*3,musBus))}
    const l=T.lead[s%T.lead.length];if(l&&s>=32)tone(N(l),sp*1.6,T.leadType,curTrack==='fight'?.04:.06,t,musBus);
    if(T.kick[s%8]){tone(120,.14,'sine',.45,t,musBus,40)}
    if(T.snare[s%8])noise(.12,.16,1800,.7,t,'bandpass',musBus);
    if(T.hat&&(T.hat===2||s%2===0))noise(.03,.05,7000,1,t,'highpass',musBus);
    musStep++;musNext+=sp}}

// ---------- saves: many fighters, a new one never erases another ----------
const SAVE_KEY='beltSaves';
let DB={chars:[],cur:null};
function loadDB(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY));if(d&&Array.isArray(d.chars))DB=d}catch(e){}}
function saveDB(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(DB))}catch(e){}}
let S=null; // the fighter being played
function saveGame(){if(!S)return;S.saved=Date.now();const i=DB.chars.findIndex(c=>c.id===S.id);if(i<0)DB.chars.push(S);else DB.chars[i]=S;DB.cur=S.id;saveDB()}

// ---------- toast ----------
function toast(msg){msg=T(msg);const d=document.createElement('div');d.innerHTML=msg;$('toast').appendChild(d);setTimeout(()=>d.remove(),2700)}
