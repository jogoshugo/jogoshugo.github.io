// The opening film: 8 seconds, on the first visit and again from the Intro button. The picture is intro.mp4 (silent); introMusic() in sound.js plays along.
import {L} from './text.js';
import {introMusic} from './sound.js';
const $=id=>document.getElementById(id),KEY='empireIntro';let stop=null,open=false;
const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}};
function close(){if(!open)return;open=false;try{localStorage.setItem(KEY,'1')}catch{}const b=$('intro'),v=$('film');b.classList.add('bye');if(stop)stop();stop=null;setTimeout(()=>{if(open)return;v.pause();b.hidden=true;b.className=''},700)}
function play(){const b=$('intro'),v=$('film');if(!open||b.classList.contains('on'))return;b.classList.add('on');v.currentTime=0;
  v.onplaying=()=>{if(!stop&&open)stop=introMusic()};v.ontimeupdate=()=>{if(open&&v.currentTime>.02)b.classList.add('run');if(open&&v.currentTime>5.8)b.classList.add('name')};v.onended=()=>setTimeout(close,900);v.onerror=close;const p=v.play();if(p)p.catch(close);
  // a film that can't start (slow connection, unknown format) must never keep anyone from playing
  setTimeout(()=>{if(open&&v.currentTime===0)close()},8000)}
function show(tap){open=true;const b=$('intro'),v=$('film');$('introTap').textContent=L('Tap to begin','Toca para começar');$('introSkip').textContent=L('Skip','Saltar');b.className=tap?'':'go';b.hidden=false;// the player itself stays hidden until it runs: Android draws a grey play button on a waiting one
  if(!v.getAttribute('src')){v.preload='auto';v.src='intro.mp4'}if(!tap)play()}
// while the film covers everything the world behind it needn't be drawn
export const filming=()=>open&&$('intro').classList.contains('on');
export const replay=()=>{if(!open)show(false)};
// first visit: the still picture waits for a tap, because browsers only allow sound after one
export const firstTime=()=>{if(!seen())show(true)};
$('intro').addEventListener('click',()=>play());$('introSkip').addEventListener('click',e=>{e.stopPropagation();close()});
addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Escape')close();else if(e.key===' '||e.key==='Enter'){e.preventDefault();if($('intro').classList.contains('on'))close();else play()}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&filming())close()});
