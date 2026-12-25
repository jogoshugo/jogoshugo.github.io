// The opening film: 8 seconds, once on the first visit and again from the Intro button. The picture is intro.mp4 (silent); the music is played live by game.js in time with it.
import {audioInit,introMusic,setMusic} from './game.js';
const $=id=>document.getElementById(id);let stopMusic=null,open=false,done=null;
const seen=()=>{try{return localStorage.getItem('sandIntro')==='1'}catch(e){return false}};
function close(){if(!open)return;open=false;try{localStorage.setItem('sandIntro','1')}catch(e){}const b=$('intro'),v=$('film');b.classList.add('bye');if(stopMusic)stopMusic();stopMusic=null;setMusic(0);setTimeout(()=>{v.pause();b.hidden=true;b.className='';const d=done;done=null;if(d)d()},700)}
function play(){const b=$('intro'),v=$('film');if(!open||b.classList.contains('on'))return;b.classList.add('on');audioInit();setMusic(-1);v.currentTime=0;
  v.onplaying=()=>{if(!stopMusic&&open)stopMusic=introMusic()};v.ontimeupdate=()=>{if(open&&v.currentTime>5.9)b.classList.add('name')};v.onended=()=>setTimeout(close,900);v.onerror=close;
  const p=v.play();if(p)p.catch(close);
  // a film that can't start (slow connection, unknown format) must never keep anyone from playing
  setTimeout(()=>{if(open&&v.currentTime===0)close()},8000)}
function show(wait){open=true;const b=$('intro'),v=$('film');b.className=wait?'':'go';b.hidden=false;if(!v.getAttribute('src'))v.src='intro.mp4';if(!wait)play()}
// while the film covers everything the game behind it needn't be drawn
export const filming=()=>open&&$('intro').classList.contains('on');
export const replay=()=>{if(!open)show(false)};
// first visit: the still picture waits for a tap, because browsers only allow sound after one
export const firstTime=()=>{if(seen()||window.__manual)return;show(true)};
$('intro').addEventListener('pointerdown',e=>e.stopPropagation());$('intro').addEventListener('click',()=>play());
$('introSkip').addEventListener('click',e=>{e.stopPropagation();audioInit();close()});
addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){audioInit();close()}else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if($('intro').classList.contains('on')){if(e.code==='Enter')close()}else play()}},true);
$('btnIntro').addEventListener('click',e=>{e.currentTarget.blur();replay()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&open&&$('intro').classList.contains('on'))close()});
