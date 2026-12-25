// small synthesised battle sounds, no samples
let C,out,noise,off=false,last={};
function init(){if(C)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();out=C.createDynamicsCompressor();const g=C.createGain();g.gain.value=.55;out.connect(g).connect(C.destination);noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
addEventListener('pointerdown',()=>{try{init();C&&C.state==='suspended'&&C.resume()}catch{}});
export function mute(v){off=v??!off;return off}
function burst(f0,f1,dur,vol,type='lowpass',q=.7,at=0){const t=C.currentTime+at,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f).connect(g).connect(out);s.start(t,Math.random());s.stop(t+dur)}
function tone(a,b,dur,vol,type='sine',at=0){const t=C.currentTime+at,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur)}
export function sfx(k,d=10){if(off||!C||C.state!=='running')return;const n=C.currentTime;if(n-(last[k]||0)<(k==='rifle'?.07:.05))return;last[k]=n;const v=Math.min(1,9/Math.max(6,d));
  if(k==='rifle'){for(let i=0;i<3;i++)burst(2600,500,.09,.16*v,'bandpass',.8,i*.11)}
  else if(k==='cannon'){burst(1400,70,.75,.75*v);tone(95,34,.5,.6*v)}
  else if(k==='hit'){burst(900,60,.6,.5*v);tone(70,30,.35,.35*v)}
  else if(k==='boom'){burst(700,38,1.7,.95*v);tone(62,24,1.1,.75*v)}
  else if(k==='plane'){for(const f of[82,85,124]){tone(f,f*1.16,1.9,.16*v,'sawtooth');tone(f*1.16,f*.86,1.9,.16*v,'sawtooth',1.8)}burst(420,240,3.4,.20*v)}
  else if(k==='tap'){burst(1800,900,.05,.10)}
  else if(k==='coin'){tone(880,880,.12,.07,'triangle');tone(1320,1320,.2,.07,'triangle',.07)}
  else if(k==='build'){burst(500,200,.12,.3);burst(700,260,.12,.3,'lowpass',.7,.16);tone(330,330,.25,.06,'triangle',.3)}
  else if(k==='tech'){[523,659,784].forEach((f,i)=>tone(f,f,.4,.08,'triangle',i*.1))}
  else if(k==='turn'){tone(294,294,.5,.07,'triangle');tone(440,440,.7,.07,'triangle',.12)}
  else if(k==='lose'){[220,196,147].forEach((f,i)=>tone(f,f*.98,.8,.10,'sawtooth',i*.2))}
  else if(k==='go'){burst(160,90,1.4,.35*v)}
  else if(k==='win'){[196,261.6,329.6,392].forEach((f,i)=>{tone(f,f,.9,.13,'sawtooth',i*.13);tone(f*1.004,f*1.004,.9,.10,'triangle',i*.13)})}}
// music for the opening film, in time with it: a low swell over the fleet, the plane comes in with the new shot at 4 s, drums along the road, full brass when the sun breaks over the city at 5.8 s
export function introMusic(){try{init()}catch{}if(off||!C)return()=>{};C.resume?.();const T=C.currentTime+.04,M=C.createGain(),wet=C.createConvolver(),wg=C.createGain();M.gain.value=.9;M.connect(out);const ir=C.createBuffer(2,C.sampleRate*2.6,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.6)}wet.buffer=ir;wg.gain.value=.34;M.connect(wet).connect(wg).connect(out);
  const hz=m=>440*Math.pow(2,(m-69)/12);
  // several slightly detuned saws through a filter that opens: strings (slow) or brass (fast, bright)
  const chord=(ms,at,len,vol,lo,hi,att)=>{for(const m of ms){const g=C.createGain(),f=C.createBiquadFilter(),t=T+at;f.type='lowpass';f.Q.value=.6;f.frequency.setValueAtTime(lo,t);f.frequency.linearRampToValueAtTime(hi,t+att*1.4);f.frequency.linearRampToValueAtTime(lo*1.5,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(.0001,t+len);f.connect(g).connect(M);for(const d of[-7,0,6]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=d;o.connect(f);o.start(t);o.stop(t+len+.05)}}};
  const hit=(at,v,f=78)=>{const t=T+at,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.35);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(M);o.start(t);o.stop(t+.75);air(at,.12,v*.35,900,200)};
  const air=(at,len,v,a,b,type='lowpass',up=.01)=>{const t=T+at,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=noise;s.loop=true;f.type=type;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+up);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f).connect(g).connect(M);s.start(t);s.stop(t+len+.02)};
  chord([26,38],0,6.2,.085,110,420,1.6);chord([50,57,62],.3,3.0,.018,300,1500,1.5);air(0,3.2,.16,140,500,'lowpass',1.9);
  // the plane: two engines, higher while it comes and lower once it is past
  for(const d of[0,3]){const o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter(),t=T+2.9;f.type='lowpass';f.frequency.value=900;o.type='sawtooth';o.frequency.setValueAtTime(96+d,t);o.frequency.linearRampToValueAtTime(100+d,t+1.0);o.frequency.exponentialRampToValueAtTime(74+d,t+1.9);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+1.05);g.gain.exponentialRampToValueAtTime(.001,t+3.4);o.connect(f).connect(g).connect(M);o.start(t);o.stop(t+3.5)}
  air(3.2,1.7,.18,700,240,'lowpass',.75);
  chord([46,53,58,62],2.9,1.6,.020,350,1700,.5);chord([48,55,60,64],4.35,1.6,.023,400,2100,.4);
  for(let i=0;i<15;i++)hit(2.9+i*.1935,i%4===0?.55:i%2?.16:.28,i%4?92:74);air(4.6,1.2,.20,1200,6000,'highpass',1.1);
  hit(5.8,.95,64);chord([38,50,57,62,66,69],5.8,3.4,.030,700,3400,.07);chord([74,78],5.95,2.9,.012,900,3800,.5);hit(6.75,.5,64);hit(7.15,.5,64);hit(7.55,.8,64);
  return()=>{M.gain.setTargetAtTime(0,C.currentTime+.15,.45);wg.gain.setTargetAtTime(0,C.currentTime+.4,.5);setTimeout(()=>{M.disconnect();wg.disconnect()},4000)}}
