// ===================== SYNTHESIZED AUDIO =====================
const AU={ctx:null,on:true};
function audioInit(){
  if(AU.ctx)return;let C;try{C=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  AU.ctx=C;const out=C.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(C.destination);
  AU.master=C.createGain();AU.master.gain.value=0.9;AU.master.connect(out);
  AU.sfx=C.createGain();AU.sfx.gain.value=0.9;AU.sfx.connect(AU.master);
  AU.music=C.createGain();AU.music.gain.value=0.2;AU.music.connect(AU.master);
  // generated reverb impulse: open stadium
  const len=C.sampleRate*1.4,ir=C.createBuffer(2,len,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const t=i/C.sampleRate;lp=lp*0.7+(Math.random()*2-1)*0.3;d[i]=lp*Math.pow(1-i/len,2.2)*Math.exp(-t*3.2)*(t<0.012?t/0.012:1)}}
  AU.rev=C.createConvolver();AU.rev.buffer=ir;const rg=C.createGain();rg.gain.value=0.3;AU.rev.connect(rg);rg.connect(AU.master);
  AU.noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate);{const d=AU.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // rolling loop
  const rs=C.createBufferSource();rs.buffer=AU.noise;rs.loop=true;const rf=C.createBiquadFilter();rf.type='lowpass';rf.frequency.value=380;const rf2=C.createBiquadFilter();rf2.type='peaking';rf2.frequency.value=120;rf2.gain.value=10;
  AU.roll=C.createGain();AU.roll.gain.value=0;rs.connect(rf);rf.connect(rf2);rf2.connect(AU.roll);AU.roll.connect(AU.sfx);rs.start();
  // wire ramp rattle loop
  const ws=C.createBufferSource();ws.buffer=AU.noise;ws.loop=true;const wf=C.createBiquadFilter();wf.type='bandpass';wf.frequency.value=2600;wf.Q.value=3;
  // tremolo lives on its own stage (0..1), the wire level stage stays at 0 until a ball rides the ramp
  AU.wire=C.createGain();AU.wire.gain.value=0;const wmod=C.createGain();wmod.gain.value=0.5;const trem=C.createOscillator();trem.frequency.value=38;const tg=C.createGain();tg.gain.value=0.5;trem.connect(tg);tg.connect(wmod.gain);trem.start();
  ws.connect(wf);wf.connect(wmod);wmod.connect(AU.wire);AU.wire.connect(AU.sfx);ws.start();
  // ambience: the murmur of the stand (filtered noise that swells when the crowd reacts)
  {const cs=C.createBufferSource();cs.buffer=AU.noise;cs.loop=true;cs.playbackRate.value=0.6;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=0.5;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
   AU.crowd=C.createGain();AU.crowd.gain.value=0.012;cs.connect(bp);bp.connect(lp);lp.connect(AU.crowd);AU.crowd.connect(AU.master);AU.crowd.connect(AU.rev);cs.start()}
  musicStart();
}
const now=()=>AU.ctx.currentTime;
function env(g,t,a,peak,d,sus=0){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(0.0001,sus),t+a+d)}
function nz(t,dur,type,f,q,peak,dest,a=0.001){const C=AU.ctx,s=C.createBufferSource();s.buffer=AU.noise;s.playbackRate.value=0.8+Math.random()*0.4;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();env(g,t,a,peak,dur);s.connect(fl);fl.connect(g);g.connect(dest||AU.sfx);s.start(t,Math.random()*1.5);s.stop(t+a+dur+0.05);return g}
function tone(t,f,dur,type,peak,dest,a=0.002,fEnd){const C=AU.ctx,o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(fEnd)o.frequency.exponentialRampToValueAtTime(fEnd,t+dur);const g=C.createGain();env(g,t,a,peak,dur);o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+a+dur+0.05);return g}
function sendRev(g,amt){const C=AU.ctx,s=C.createGain();s.gain.value=amt;g.connect(s);s.connect(AU.rev)}
const SFX={
  flip(up){if(!AU.ctx)return;const t=now();if(up){nz(t,0.05,'bandpass',1800,1.2,0.5);tone(t,95,0.07,'sine',0.7,null,0.001,45);nz(t+0.03,0.03,'highpass',4000,1,0.15)}else{nz(t,0.04,'bandpass',900,1,0.18);tone(t,70,0.05,'sine',0.3,null,0.001,40)}},
  bumper(i){if(!AU.ctx)return;const t=now();nz(t,0.06,'bandpass',1200,1,0.7);tone(t,160+i*20,0.12,'sine',0.7,null,0.001,70);const g=tone(t,620+i*90,0.35,'triangle',0.12);sendRev(g,0.6);tone(t,1240+i*180,0.2,'sine',0.05)},
  sling(){if(!AU.ctx)return;const t=now();nz(t,0.05,'bandpass',2200,1.5,0.6);tone(t,120,0.08,'sine',0.6,null,0.001,55)},
  wall(v,m){if(!AU.ctx)return;const t=now(),k=clamp(v/2.5,0.04,1);if(m==='rubber'||m==='pin'){nz(t,0.03,'bandpass',600,1,0.35*k)}else{nz(t,0.02,'bandpass',3200,4,0.35*k);tone(t,2400+Math.random()*900,0.05,'sine',0.06*k)}},
  clack(v){if(!AU.ctx)return;const t=now();tone(t,3800,0.03,'sine',0.3*clamp(v/2,0.1,1));nz(t,0.015,'highpass',5000,1,0.3*clamp(v/2,0.1,1))},
  drop(){if(!AU.ctx)return;const t=now();nz(t,0.08,'lowpass',500,1,0.7);tone(t,180,0.15,'square',0.12,null,0.001,60);const g=nz(t+0.02,0.06,'bandpass',1400,6,0.3);sendRev(g,0.3)},
  rollover(){if(!AU.ctx)return;const t=now();tone(t,1800,0.05,'square',0.06);tone(t+0.05,2400,0.08,'sine',0.08)},
  launch(p){if(!AU.ctx)return;const t=now();nz(t,0.12,'lowpass',700,1,0.5+p*0.4);tone(t,70,0.2,'sine',0.6,null,0.001,40);nz(t,0.25,'bandpass',3000,8,0.08)},
  pull(){if(!AU.ctx)return;const t=now();nz(t,0.35,'bandpass',4200,12,0.05,null,0.2)},
  scoop(){if(!AU.ctx)return;const t=now();nz(t,0.1,'lowpass',300,1,0.8);tone(t,110,0.25,'sine',0.5,null,0.001,60);const g=nz(t+0.04,0.2,'bandpass',500,3,0.25);sendRev(g,0.8)},
  kick(){if(!AU.ctx)return;const t=now();nz(t,0.05,'bandpass',900,1,0.8);tone(t,90,0.1,'sine',0.8,null,0.001,40)},
  spinTick(){if(!AU.ctx)return;const t=now();nz(t,0.012,'bandpass',4200,5,0.16);tone(t,2900,0.02,'square',0.03)},
  standup(){if(!AU.ctx)return;const t=now();nz(t,0.05,'bandpass',1100,2,0.6);tone(t,240,0.09,'triangle',0.25,null,0.001,120)},
  gate(){if(!AU.ctx)return;const t=now();nz(t,0.02,'bandpass',5000,6,0.15)},
  drain(){if(!AU.ctx)return;const t=now();tone(t,90,0.4,'sine',0.4,null,0.005,40);[69,65,62,57].forEach((m,i)=>bell(t+0.15+i*0.22,mtof(m),0.9,0.18))},
  chime(notes,step=0.09,vol=0.2){if(!AU.ctx)return;const t=now();notes.forEach((m,i)=>bell(t+i*step,mtof(m),1.2,vol))},
  jackpot(){if(!AU.ctx)return;const t=now();[57,60,64,69,72,76,81].forEach((m,i)=>bell(t+i*0.07,mtof(m),1.5,0.22));const g=tone(t,55,1.4,'sawtooth',0.12,AU.music,0.01);sendRev(g,0.6)},
  thunder(){if(!AU.ctx)return;const t=now();const g=nz(t,2.2,'lowpass',180,0.7,0.9,null,0.05);sendRev(g,0.8)},
  creak(){if(!AU.ctx)return;const t=now(),C=AU.ctx,o=C.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(42+Math.random()*30,t+0.5);
    const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=9;const g=C.createGain();env(g,t,0.05,0.12,0.5);const am=C.createOscillator();am.frequency.value=31;const ag=C.createGain();ag.gain.value=0.08;am.connect(ag);ag.connect(g.gain);
    o.connect(f);f.connect(g);g.connect(AU.sfx);sendRev(g,0.5);o.start(t);am.start(t);o.stop(t+0.7);am.stop(t+0.7)},
  chatter(){if(!AU.ctx)return;const t=now();for(let i=0;i<9;i++){nz(t+i*0.065,0.025,'bandpass',1500+Math.random()*700,8,0.35);tone(t+i*0.065,420+Math.random()*80,0.03,'square',0.04)}},
  snap(){if(!AU.ctx)return;const t=now();for(let i=0;i<3;i++){nz(t+i*0.05,0.03,'highpass',3500,1,0.5);tone(t+i*0.05,1800,0.08,'sine',0.1,null,0.001,600)}},
  tilt(){if(!AU.ctx)return;const t=now();tone(t,110,0.6,'square',0.15);tone(t,116,0.6,'square',0.15)},
  // racket on ball
  pock(v=1){if(!AU.ctx)return;const t=now();nz(t,0.035,'bandpass',1500,1.4,0.55*v);tone(t,330,0.07,'sine',0.45*v,null,0.001,150);tone(t,880,0.03,'triangle',0.12*v)},
  cheer(v=1){if(!AU.ctx)return;const t=now();const g=nz(t,1.6,'bandpass',1300,0.6,0.42*v,AU.master,0.18);sendRev(g,0.5);nz(t+0.05,1.2,'highpass',3200,0.7,0.1*v,AU.master,0.25);for(let i=0;i<14;i++)nz(t+0.15+Math.random()*1.1,0.02,'bandpass',1800+Math.random()*1400,3,0.12*v,AU.master)},
  applause(d=2.2){if(!AU.ctx)return;const t=now();for(let i=0;i<d*38;i++)nz(t+Math.random()*d,0.018,'bandpass',1500+Math.random()*1800,2.5,0.10+Math.random()*0.08,AU.master);const g=nz(t,d,'bandpass',2200,0.5,0.12,AU.master,0.3);sendRev(g,0.4)},
  groan(){if(!AU.ctx)return;const t=now(),C=AU.ctx,s=C.createBufferSource();s.buffer=AU.noise;const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(260,t+0.9);const g=C.createGain();env(g,t,0.12,0.3,0.9);s.connect(f);f.connect(g);g.connect(AU.master);sendRev(g,0.5);s.start(t);s.stop(t+1.2)},
  call(){if(!AU.ctx)return;const t=now();tone(t,988,0.09,'square',0.05);tone(t+0.11,1319,0.16,'square',0.05)},
  out(){if(!AU.ctx)return;const t=now();tone(t,196,0.22,'square',0.1);tone(t+0.02,185,0.22,'square',0.08)},
  whoosh(){if(!AU.ctx)return;const t=now(),C=AU.ctx,s=C.createBufferSource();s.buffer=AU.noise;const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3200,t+0.5);const g=C.createGain();env(g,t,0.2,0.18,0.5);s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(t);s.stop(t+0.9)},
  nudge(){if(!AU.ctx)return;const t=now();nz(t,0.12,'lowpass',200,1,0.8);tone(t,48,0.15,'sine',0.6)}
};
const mtof=m=>440*Math.pow(2,(m-69)/12);
// music-box tine: two partials + a clicky attack
function bell(t,f,dur,vol,dest){const C=AU.ctx;const g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  const o1=C.createOscillator();o1.frequency.value=f;const o2=C.createOscillator();o2.frequency.value=f*5.42;const g2=C.createGain();g2.gain.setValueAtTime(0.35,t);g2.gain.exponentialRampToValueAtTime(0.001,t+0.25);
  const o3=C.createOscillator();o3.frequency.value=f*2.01;const g3=C.createGain();g3.gain.value=0.18;
  const lfo=C.createOscillator();lfo.frequency.value=4.5;const lg=C.createGain();lg.gain.value=f*0.004;lfo.connect(lg);lg.connect(o1.frequency);
  o1.connect(g);o2.connect(g2);g2.connect(g);o3.connect(g3);g3.connect(g);g.connect(dest||AU.music);sendRev(g,0.7);
  for(const o of [o1,o2,o3,lfo]){o.start(t);o.stop(t+dur+0.05)}}
// ---------- original court-side tune in D major (plucked lead, bass and a light shaker) ----------
const MEL=[[74,.5],[78,.5],[81,1],[78,.5],[74,.5],[76,1],[79,.5],[76,.5],[73,1],[74,2],
  [74,.5],[78,.5],[81,1],[83,.5],[81,.5],[78,1],[76,.5],[78,.5],[76,.5],[73,.5],[74,2],
  [79,.5],[83,.5],[86,1],[83,.5],[79,.5],[78,1],[81,.5],[78,.5],[74,1],[76,2],
  [78,.5],[76,.5],[74,1],[76,.5],[78,.5],[81,1],[79,.5],[76,.5],[73,.5],[76,.5],[74,2]];
const CHORDS=[[50,[62,66,69]],[45,[61,64,69]],[47,[62,66,71]],[43,[62,67,71]],[50,[62,66,69]],[45,[61,64,69]],[43,[62,67,71]],[45,[61,64,69]]];
const MUS={bpm:112,mi:0,bar:0,intensity:0};
function musicStart(){MUS.melT=MUS.barT=now()+0.3;MUS.mi=0;MUS.bar=0;setInterval(musicTick,50)}
function pluck(t,f,dur,vol){const C=AU.ctx,o=C.createOscillator();o.type='triangle';o.frequency.value=f;const o2=C.createOscillator();o2.type='sine';o2.frequency.value=f*2;const g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  const g2=C.createGain();g2.gain.value=0.3;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(AU.music);sendRev(g,0.25);o.start(t);o2.start(t);o.stop(t+dur+0.05);o2.stop(t+dur+0.05)}
function musicTick(){
  if(!AU.ctx||AU.ctx.state!=='running')return;
  const beat=60/(MUS.bpm+MUS.intensity*24),ahead=now()+0.25;
  while(MUS.barT<ahead){const [bass,ch]=CHORDS[MUS.bar%CHORDS.length];const t=MUS.barT;
    for(const [b,n] of [[0,bass],[1.5,bass],[2,bass+7],[3,bass+12]]){const C=AU.ctx,o=C.createOscillator();o.type='sawtooth';o.frequency.value=mtof(n);const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const g=C.createGain();g.gain.setValueAtTime(0.0001,t+b*beat);g.gain.exponentialRampToValueAtTime(0.2,t+b*beat+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+b*beat+beat*0.8);o.connect(f);f.connect(g);g.connect(AU.music);o.start(t+b*beat);o.stop(t+b*beat+beat)}
    for(const b of [1,3])ch.forEach(n=>pluck(t+b*beat,mtof(n),0.35,0.035));
    for(let b=0;b<8;b++)nz(t+b*beat/2,0.025,'highpass',6000,1,b%2?0.05:0.025,AU.music);
    if(MUS.intensity>0.5)for(const b of [0,2])nz(t+b*beat,0.06,'lowpass',160,1,0.5,AU.music);
    MUS.barT+=beat*4;MUS.bar++}
  while(MUS.melT<ahead){const [n,d]=MEL[MUS.mi%MEL.length];pluck(MUS.melT,mtof(n),d*beat*1.1,0.11);MUS.melT+=d*beat;MUS.mi++}
}
// ---------- the umpire's voice (the browser's own speech, where it has one) ----------
const VOICE={on:true,ok:typeof speechSynthesis!=='undefined'};try{VOICE.on=localStorage.getItem('ccVoice')!=='0'}catch(e){}
function umpire(text){if(!VOICE.ok||!VOICE.on||!AU.on||!AU.ctx||TEST)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=1.02;u.pitch=0.9;u.volume=0.9;speechSynthesis.speak(u)}catch(e){}}
function audioFrame(balls,dt){
  if(!AU.ctx)return;let roll=0,wire=0;for(const b of balls){const s=Math.hypot(b.vx,b.vy);if(b.state==='play')roll+=clamp(s/3,0,1);if(b.state==='ramp')wire+=clamp(s/2,0.3,1)}
  AU.roll.gain.setTargetAtTime(clamp(roll,0,1)*0.3,now(),0.03);if(AU.crowd)AU.crowd.gain.setTargetAtTime(0.012+STG.cheer*0.05,now(),0.2);AU.wire.gain.setTargetAtTime(clamp(wire,0,1)*0.16,now(),0.03);
}
function audioMute(m){AU.on=!m;if(m&&VOICE.ok)try{speechSynthesis.cancel()}catch(e){}if(AU.master)AU.master.gain.setTargetAtTime(m?0:0.9,now(),0.05)}
