// Starts the game: rules from game.js, picture from view.js (3D), or draw2d.js when the device can't do it.
import * as g from './game.js';
import {draw2d,drawHUD,drawTitle,setProject} from './draw2d.js';
const {G,P,ctx,cv}=g;let V=null;import {firstTime,filming} from './intro.js';
function size(){g.resize();if(V)V.resize3d(g.W*g.scale,g.H*g.scale,g.dpr)}
function draw(now=performance.now()){if(!V){draw2d();return}
  V.draw3d(now);const S=g.scale*g.dpr;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(S,0,0,S,0,0);const p=g.PAL||g.palette();if(G.mode==='title')drawTitle(p);else{V.hints&&V.hints();drawHUD(p)}}
let last=0;
function frame(ts){const dt=Math.min(.033,(ts-last)/1000||.016);last=ts;if(!window.__manual&&!filming()){const n=dt>.02?2:1;for(let i=0;i<n;i++)g.update(dt/n);draw(ts)}requestAnimationFrame(frame)}
try{G.best=+localStorage.getItem('sandBest')||0;G.gm=localStorage.getItem('sandMode')==='battle'?'battle':'race'}catch(e){}
g.boardMode(G.gm);g.resize();g.toTitle();g.updateSoundBtn();g.scoresInit();
window.__sand={...g,get boss(){return G.boss},get ents(){return g.ents},get segs(){return g.segs},get ledges(){return g.ledges},get W(){return g.W},draw,die_:()=>{P.inv=0;g.hurt()},get view(){return V}};
addEventListener('resize',size);
const go=()=>{size();document.getElementById('load').remove();firstTime();window.__ready=true;requestAnimationFrame(frame)};
if(/[?&]flat\b/.test(location.search)){document.getElementById('g').remove();go()}
else setTimeout(()=>import('./view.js').then(v=>{V=v;setProject(v.project);return v.ready.then(go)}).catch(e=>{console.error('3D off:',e);V=null;const c=document.getElementById('g');if(c)c.remove();go()}),30);
