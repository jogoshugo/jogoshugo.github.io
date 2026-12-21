// ---------- small synth sound effects ----------
let AC=null,muted=LS.get('erMute')==='1';
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=0.08,slide=0,delay=0){
  if(muted)return;const a=ac();if(!a)return;const t=a.currentTime+delay;
  const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+0.02);
}
function noise(d,v=0.06,delay=0){
  if(muted)return;const a=ac();if(!a)return;const t=a.currentTime+delay;
  const b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
  const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=900;s.buffer=b;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start(t);
}
const SFX={
  send(){tone(320,0.12,'triangle',0.07,1.8);noise(0.12,0.03)},
  win(){[523,659,784].forEach((f,i)=>tone(f,0.16,'square',0.06,0,i*0.08));noise(0.25,0.05)},
  lose(){tone(300,0.3,'sawtooth',0.06,0.5);noise(0.3,0.06)},
  hold(){tone(200,0.12,'square',0.05,0.7)},
  coin(){tone(988,0.07,'square',0.05);tone(1319,0.14,'square',0.05,0,0.07)},
  no(){tone(160,0.15,'square',0.05)},
  tick(){tone(1200,0.03,'square',0.025)},
  event(){tone(440,0.12,'triangle',0.06);tone(660,0.2,'triangle',0.06,0,0.12)},
  fanfare(){[523,523,523,659,587,659,784].forEach((f,i)=>tone(f,i===6?0.6:0.14,'square',0.06,0,i*0.15))},
  sad(){[392,370,349,330].forEach((f,i)=>tone(f,0.3,'triangle',0.07,0,i*0.28))},
};
