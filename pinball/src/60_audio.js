// ===================== SYNTHESIZED AUDIO =====================
const AU={ctx:null,on:true};
// background music: the table's own recording (music.mp3, published beside this page); falls back to the generated waltz
const MUSIC_FILE=fetch('music.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
async function startFileMusic(){
  const ab=await MUSIC_FILE;if(!ab||!AU.ctx)return false;
  let buf;try{buf=await AU.ctx.decodeAudioData(ab.slice(0))}catch(e){return false}
  // loop points: skip near-silent edges (encoder padding) so the repeat has no gap
  const d=buf.getChannelData(0),thr=0.002;let a=0,b=d.length-1;while(a<d.length&&Math.abs(d[a])<thr)a++;while(b>a&&Math.abs(d[b])<thr)b--;
  const src=AU.ctx.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=a/buf.sampleRate;src.loopEnd=(b+1)/buf.sampleRate;
  const g=AU.ctx.createGain();g.gain.setValueAtTime(0.0001,AU.ctx.currentTime);g.gain.exponentialRampToValueAtTime(2.4,AU.ctx.currentTime+1.5);
  src.connect(g);g.connect(AU.music);src.start(AU.ctx.currentTime,src.loopStart);AU.fileMusic={src,g,dur:buf.duration};
  if(AU.drone)AU.drone.gain.value=0;   // the recording replaces the ambient hum too
  return true;
}
function audioInit(){
  if(AU.ctx)return;let C;try{C=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  AU.ctx=C;const out=C.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(C.destination);
  AU.master=C.createGain();AU.master.gain.value=0.9;AU.master.connect(out);
  AU.sfx=C.createGain();AU.sfx.gain.value=0.9;AU.sfx.connect(AU.master);
  AU.music=C.createGain();AU.music.gain.value=0.33;AU.music.connect(AU.master);
  // generated reverb impulse: dark hall
  const len=C.sampleRate*3.2,ir=C.createBuffer(2,len,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const t=i/C.sampleRate;lp=lp*0.7+(Math.random()*2-1)*0.3;d[i]=lp*Math.pow(1-i/len,2.2)*Math.exp(-t*1.4)*(t<0.012?t/0.012:1)}}
  AU.rev=C.createConvolver();AU.rev.buffer=ir;const rg=C.createGain();rg.gain.value=0.55;AU.rev.connect(rg);rg.connect(AU.master);
  AU.noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate);{const d=AU.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // rolling loop
  const rs=C.createBufferSource();rs.buffer=AU.noise;rs.loop=true;const rf=C.createBiquadFilter();rf.type='lowpass';rf.frequency.value=380;const rf2=C.createBiquadFilter();rf2.type='peaking';rf2.frequency.value=120;rf2.gain.value=10;
  AU.roll=C.createGain();AU.roll.gain.value=0;rs.connect(rf);rf.connect(rf2);rf2.connect(AU.roll);AU.roll.connect(AU.sfx);rs.start();
  // wire ramp rattle loop
  const ws=C.createBufferSource();ws.buffer=AU.noise;ws.loop=true;const wf=C.createBiquadFilter();wf.type='bandpass';wf.frequency.value=2600;wf.Q.value=3;
  // tremolo lives on its own stage (0..1), the wire level stage stays at 0 until a ball rides the ramp
  AU.wire=C.createGain();AU.wire.gain.value=0;const wmod=C.createGain();wmod.gain.value=0.5;const trem=C.createOscillator();trem.frequency.value=38;const tg=C.createGain();tg.gain.value=0.5;trem.connect(tg);tg.connect(wmod.gain);trem.start();
  ws.connect(wf);wf.connect(wmod);wmod.connect(AU.wire);AU.wire.connect(AU.sfx);ws.start();
  // ambience: low drone + distant creaks
  const dr=C.createOscillator();dr.type='sine';dr.frequency.value=55;const dr2=C.createOscillator();dr2.type='triangle';dr2.frequency.value=82.4;
  const dl=C.createBiquadFilter();dl.type='lowpass';dl.frequency.value=220;AU.drone=C.createGain();AU.drone.gain.value=0.02;dr.connect(dl);dr2.connect(dl);dl.connect(AU.drone);AU.drone.connect(AU.music);AU.drone.connect(AU.rev);dr.start();dr2.start();
  AU.musicReady=startFileMusic().then(ok=>{if(!ok)musicStart();return ok});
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
// ---------- original waltz in A minor (music box + cello) ----------
const MEL=[[69,1.5],[72,.5],[76,1],[74,1],[72,1],[71,1],[72,1.5],[69,.5],[64,1],[65,2],[64,1],[69,1.5],[72,.5],[76,1],[79,1],[77,1],[76,1],[74,1],[76,.5],[74,.5],[72,1],[71,3],
  [76,1.5],[77,.5],[76,1],[74,1],[72,1],[69,1],[71,1.5],[72,.5],[74,1],[68,2],[71,1],[69,1],[72,1],[76,1],[81,1.5],[79,.5],[77,1],[76,1],[74,1],[68,1],[69,3]];
const CHORDS=[[45,[57,60,64]],[43,[55,59,62]],[45,[57,60,64]],[38,[57,62,65]],[45,[57,60,64]],[48,[55,60,64]],[43,[55,59,62]],[40,[56,59,64]],
  [45,[57,60,64]],[38,[57,62,65]],[43,[55,59,62]],[40,[56,59,64]],[45,[57,60,64]],[41,[57,60,65]],[40,[56,59,64]],[45,[57,60,64]]];
const MUS={bpm:84,next:0,mi:0,beatPos:0,bar:0,beatInBar:0,intensity:0};
function musicStart(){MUS.next=now()+0.2;MUS.melT=MUS.next;MUS.mi=0;MUS.barT=MUS.next;MUS.bar=0;setInterval(musicTick,50)}
function musicTick(){
  if(!AU.ctx||AU.ctx.state!=='running')return;
  const beat=60/(MUS.bpm+MUS.intensity*22),ahead=now()+0.25;
  while(MUS.barT<ahead){const [bass,ch]=CHORDS[MUS.bar%16];const t=MUS.barT;
    // cello-ish bass on 1
    {const C=AU.ctx,o=C.createOscillator();o.type='sawtooth';o.frequency.value=mtof(bass);const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=420;const g=C.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.06);g.gain.exponentialRampToValueAtTime(0.0001,t+beat*2.6);o.connect(f);f.connect(g);g.connect(AU.music);sendRev(g,0.4);o.start(t);o.stop(t+beat*3)}
    for(const b of [1,2])ch.forEach(n=>bell(t+b*beat,mtof(n-12),0.6,0.045));
    if(MUS.intensity>0.5){for(let b=0;b<3;b++){nz(t+b*beat,0.03,'bandpass',b?2400:900,6,b?0.12:0.22,AU.music)}}
    MUS.barT+=beat*3;MUS.bar++}
  while(MUS.melT<ahead){const [n,d]=MEL[MUS.mi%MEL.length];bell(MUS.melT,mtof(n)*(1+(Math.random()-0.5)*0.004),d*beat*1.6,0.13);MUS.melT+=d*beat;MUS.mi++}
}
function audioFrame(balls,dt){
  if(!AU.ctx)return;let roll=0,wire=0;for(const b of balls){const s=Math.hypot(b.vx,b.vy);if(b.state==='play')roll+=clamp(s/3,0,1);if(b.state==='ramp')wire+=clamp(s/2,0.3,1)}
  AU.roll.gain.setTargetAtTime(clamp(roll,0,1)*0.55,now(),0.03);AU.wire.gain.setTargetAtTime(clamp(wire,0,1)*0.16,now(),0.03);
}
function audioMute(m){AU.on=!m;if(AU.master)AU.master.gain.setTargetAtTime(m?0:0.9,now(),0.05)}
