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
