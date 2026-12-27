// ===================== SOUND: small synthesized effects + the music box =====================
const AU={ctx:null,on:true,master:null,noise:null};
function auInit(){if(AU.ctx)return;try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.master=AU.ctx.createGain();AU.master.gain.value=0.5;AU.master.connect(AU.ctx.destination);
  const n=AU.ctx.createBuffer(1,AU.ctx.sampleRate*1.5,AU.ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=n}catch(e){AU.ctx=null}}
function tone(o){if(!AU.on||!AU.ctx)return;const c=AU.ctx,t=c.currentTime+(o.at||0),d=o.d||0.2;const osc=c.createOscillator(),g=c.createGain();osc.type=o.type||'sine';
  osc.frequency.setValueAtTime(o.f,t);if(o.f2)osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+d);if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=o.vibA||o.f*0.05;l.connect(lg);lg.connect(osc.frequency);l.start(t);l.stop(t+d)}
  const v=o.v??0.3;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.a||0.005));g.gain.exponentialRampToValueAtTime(0.0001,t+d);osc.connect(g);g.connect(AU.master);osc.start(t);osc.stop(t+d+0.05)}
function noise(o){if(!AU.on||!AU.ctx)return;const c=AU.ctx,t=c.currentTime+(o.at||0),d=o.d||0.2;const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q||1;
  const g=c.createGain(),v=o.v??0.3;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.a||0.005));g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(AU.master);s.start(t,Math.random()*0.5);s.stop(t+d+0.05)}
const sfx={
  tap:()=>{tone({f:520+Math.random()*80,f2:300,d:0.05,type:'triangle',v:0.12});noise({f:3000,d:0.03,v:0.05})},
  clack:(k=1)=>{tone({f:300*k,f2:180*k,d:0.09,type:'triangle',v:0.3});noise({f:2500,d:0.05,v:0.15})},
  select:()=>tone({f:880,f2:1320,d:0.08,type:'sine',v:0.12}),
  bad:()=>tone({f:200,f2:150,d:0.15,type:'square',v:0.06}),
  whoosh:(d=0.4)=>noise({f:400,f2:2400,d,v:0.25,q:0.8,a:d*0.4}),
  bonk:(k=1)=>{tone({f:420*k,f2:90,d:0.25,type:'sine',v:0.5});noise({f:800,d:0.08,v:0.2})},
  boing:()=>tone({f:180,f2:620,d:0.45,type:'sine',v:0.35,vib:18,vibA:40}),
  snip:()=>{noise({f:6000,d:0.05,v:0.3,ft:'highpass'});tone({f:2400,f2:1800,d:0.04,type:'square',v:0.05})},
  pop:()=>tone({f:600,f2:1600,d:0.08,type:'sine',v:0.35}),
  splat:(v=1)=>{noise({f:500,f2:150,d:0.3,v:0.5*v,q:0.6});tone({f:140,f2:60,d:0.2,v:0.3*v})},
  zap:()=>{tone({f:1800,f2:300,d:0.35,type:'sawtooth',v:0.12});tone({f:2400,f2:500,d:0.3,type:'square',v:0.05,at:0.03})},
  magic:()=>{for(let i=0;i<6;i++)tone({f:880*Math.pow(1.26,i),d:0.25,type:'sine',v:0.1,at:i*0.05})},
  boom:()=>{noise({f:200,f2:60,d:0.7,v:0.8,ft:'lowpass'});tone({f:90,f2:35,d:0.6,v:0.5})},
  crash:()=>{noise({f:1500,f2:300,d:0.8,v:0.5,q:0.5});for(let i=0;i<6;i++)tone({f:300+Math.random()*600,f2:150,d:0.08,type:'triangle',v:0.15,at:i*0.06})},
  clatter:()=>{for(let i=0;i<7;i++)tone({f:350+Math.random()*500,f2:200,d:0.06,type:'triangle',v:0.18,at:i*0.07+Math.random()*0.03})},
  thud:()=>{tone({f:110,f2:40,d:0.35,v:0.6});noise({f:300,f2:80,d:0.2,v:0.3,ft:'lowpass'})},
  squash:()=>{tone({f:260,f2:50,d:0.3,type:'square',v:0.15});noise({f:600,f2:100,d:0.3,v:0.35})},
  slide:(up)=>tone({f:up?300:1200,f2:up?1200:250,d:0.6,type:'sine',v:0.2,a:0.05}),
  whistle:(d=1)=>tone({f:2000,f2:500,d,type:'sine',v:0.12,a:0.05}),
  twinkle:()=>{tone({f:2600,d:0.3,v:0.1});tone({f:3300,d:0.3,v:0.08,at:0.08})},
  clunk:()=>{tone({f:160,f2:90,d:0.18,type:'square',v:0.15});noise({f:900,d:0.1,v:0.2})},
  creak:()=>tone({f:220,f2:330,d:0.3,type:'sawtooth',v:0.05,vib:30,vibA:20}),
  slip:()=>tone({f:400,f2:1400,d:0.3,type:'sine',v:0.2}),
  flutter:()=>{for(let i=0;i<8;i++)noise({f:1800,d:0.06,v:0.08,at:i*0.12})},
  neigh:()=>tone({f:700,f2:400,d:0.7,type:'sawtooth',v:0.08,vib:14,vibA:90}),
  kick:()=>{tone({f:200,f2:60,d:0.2,v:0.6});noise({f:1200,d:0.1,v:0.3})},
  trumpetCall:()=>{[392,523,659,784].forEach((f,i)=>tone({f,d:0.16,type:'square',v:0.07,at:i*0.12}))},
  fanfare:(k=1)=>{[523,523,523,659,784].forEach((f,i)=>{tone({f,d:0.18,type:'square',v:0.08*k,at:[0,0.12,0.24,0.36,0.56][i]});tone({f:f*1.5,d:0.18,type:'sawtooth',v:0.03*k,at:[0,0.12,0.24,0.36,0.56][i]})})},
  gallop:()=>{for(let i=0;i<6;i++){tone({f:220,f2:120,d:0.06,type:'triangle',v:0.25,at:i*0.13});tone({f:260,f2:140,d:0.06,type:'triangle',v:0.2,at:i*0.13+0.05})}},
  clang:()=>{[520,780,1310,1720].forEach(f=>tone({f,d:0.8,type:'sine',v:0.12}));noise({f:4000,d:0.1,v:0.2})},
  whirl:()=>{for(let i=0;i<4;i++)noise({f:700,f2:1400,d:0.22,v:0.12,at:i*0.22})},
  sniff:()=>noise({f:1500,f2:2500,d:0.25,v:0.12,a:0.15}),
  sneeze:()=>{noise({f:2500,f2:600,d:0.5,v:0.6,q:0.5});tone({f:500,f2:200,d:0.3,type:'sawtooth',v:0.1})},
  drill:()=>tone({f:300,f2:900,d:1.4,type:'sawtooth',v:0.05,vib:40,vibA:30}),
  dong:()=>{[110,220,277,330,440].forEach((f,i)=>tone({f,d:2.2,type:'sine',v:[0.6,0.3,0.15,0.12,0.08][i]}))},
  squeak:()=>{for(let i=0;i<5;i++)tone({f:1800,f2:2400,d:0.06,v:0.1,at:i*0.18})},
  bloop:(k)=>tone({f:300/k,f2:600/k,d:0.18,v:0.25}),
  punch:()=>{tone({f:150,f2:50,d:0.25,v:0.7});noise({f:900,f2:200,d:0.2,v:0.5})},
  rumble:(d)=>noise({f:120,d,v:0.5,ft:'lowpass',a:0.2}),
  poof:()=>noise({f:900,f2:300,d:0.5,v:0.4,q:0.5}),
  quack:(k=1)=>{tone({f:520*k,f2:380*k,d:0.16,type:'sawtooth',v:0.15});tone({f:520*k,f2:380*k,d:0.16,type:'sawtooth',v:0.15,at:0.22})},
  wind:(d)=>noise({f:500,f2:1500,d,v:0.3,q:0.7,a:d*0.3}),
  coins:()=>{for(let i=0;i<5;i++)tone({f:2000+Math.random()*1500,d:0.12,v:0.08,at:i*0.05})},
  slap:()=>{noise({f:3000,d:0.08,v:0.6,q:0.4});tone({f:300,f2:150,d:0.08,v:0.3})},
  jig:()=>{const m=[523,587,659,523,659,784,659,523,587,494,523,392];m.forEach((f,i)=>tone({f,d:0.13,type:'triangle',v:0.1,at:i*0.15}))},
  cheer:()=>{for(let i=0;i<10;i++)noise({f:1000+Math.random()*1500,d:0.25,v:0.08,at:Math.random()*0.6})},
  check:()=>{tone({f:330,d:0.25,type:'square',v:0.08});tone({f:440,d:0.4,type:'square',v:0.08,at:0.12})},
  applause:(d=3)=>{for(let i=0;i<d*30;i++)noise({f:1500+Math.random()*2500,d:0.05,v:0.05+Math.random()*0.06,at:Math.random()*d*(Math.random()<0.7?0.7:1),q:0.8})},
  promote:()=>{[523,659,784,1046].forEach((f,i)=>tone({f,d:0.3,type:'triangle',v:0.15,at:i*0.08}))},
  sad:()=>{[392,370,349,330].forEach((f,i)=>tone({f,d:i===3?0.8:0.35,type:'sawtooth',v:0.06,at:i*0.35,vib:i===3?5:0,vibA:6}))},
};
// the opening film: a music box winds up, the strings pull tight, the puppets wake, the kings stare. Returns a stop function
function introMusic(){if(!AU.on||!AU.ctx)return()=>{};const c=AU.ctx,out=AU.master,M=c.createGain(),wet=c.createConvolver(),wg=c.createGain();M.gain.value=1.9;AU.master=M;M.connect(out); // everything below goes through one volume, with a hall echo
  try{const ir=c.createBuffer(2,c.sampleRate*2.4,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.8)}wet.buffer=ir;wg.gain.value=0.3;M.connect(wet);wet.connect(wg);wg.connect(out);
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const box=(m,at,v=0.16)=>{tone({f:hz(m),d:1.3,v,at,a:0.003});tone({f:hz(m)*3.01,d:0.35,v:v*0.3,at,a:0.002});tone({f:hz(m)*5.4,d:0.12,v:v*0.12,at,a:0.002})};
  const low=(m,at,d,v,a)=>{for(const x of [-0.06,0,0.05]){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+at;o.type='sawtooth';o.frequency.value=hz(m+x);f.type='lowpass';f.frequency.setValueAtTime(160,t);f.frequency.linearRampToValueAtTime(900,t+a*1.3);f.frequency.linearRampToValueAtTime(200,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.linearRampToValueAtTime(0.0001,t+d);o.connect(f);f.connect(g);g.connect(M);o.start(t);o.stop(t+d+0.05)}};
  const twang=(f,at,v)=>{tone({f,f2:f*1.5,d:0.5,type:'triangle',v,at,vib:26,vibA:f*0.03});noise({f:f*5,d:0.06,v:v*0.4,at})},knock=(at,v,k=1)=>{tone({f:330*k,f2:190*k,d:0.07,type:'triangle',v,at});noise({f:1900,d:0.04,v:v*0.5,at})};
  noise({f:180,d:2.2,v:0.12,ft:'lowpass',a:1,at:0});for(let i=0;i<7;i++)noise({f:3400,d:0.025,v:0.2,at:0.1+i*0.13}); // the key turns
  // an old waltz in a minor key, a little faster as everyone wakes
  const tune=[[69,0.95],[72,1.3],[76,1.65],[75,2.0],[76,2.32],[72,2.64],[69,2.96],[68,3.26],[71,3.56],[76,3.86],[74,4.14],[71,4.42],[68,4.7],[69,4.98],[71,5.2],[74,5.42]];for(const [m,at] of tune)box(m,at);for(const [m,at] of [[45,0.95],[45,2.0],[40,2.96],[40,3.86],[45,4.98]])box(m,at,0.12);
  twang(150,1.5,0.24);twang(190,1.62,0.22);noise({f:700,f2:1500,d:1.7,v:0.05,q:0.6,a:0.7,at:3.4});for(let i=0;i<16;i++)knock(1.65+i*0.17+Math.random()*0.07,0.08+Math.random()*0.09,0.8+Math.random()*0.7);
  low(33,1.0,5.2,0.05,2.6);low(40,1.6,4.6,0.035,2.4);low(45,2.8,3.4,0.03,2);low(52,3.8,2.4,0.022,1.6);
  tone({f:90,f2:38,d:0.9,v:0.55,at:5.72});noise({f:240,f2:70,d:0.6,v:0.35,ft:'lowpass',at:5.72});for(const m of [33,45,52,57,60,64])low(m,5.72,3.2,0.028,0.05);knock(5.7,0.4,0.7);box(81,5.76,0.13);box(84,5.96,0.12);box(88,6.16,0.12);box(93,6.46,0.1);
  }finally{AU.master=out}
  return()=>{M.gain.setTargetAtTime(0,c.currentTime+0.1,0.35);wg.gain.setTargetAtTime(0,c.currentTime+0.3,0.4);setTimeout(()=>{M.disconnect();wg.disconnect()},3500)}}
// background music: the music box recording from the Puppet Theatre pinball
const MUSIC={el:null,on:true};
function musicStart(src){if(!MUSIC.on)return;if(!MUSIC.el){MUSIC.el=new Audio(src);MUSIC.el.loop=true;MUSIC.el.volume=0.22}MUSIC.el.play().catch(()=>{})}
function musicStop(){if(MUSIC.el)MUSIC.el.pause()}
