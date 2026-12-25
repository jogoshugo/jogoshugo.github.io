// The opening film: 8 seconds, once on the first visit and again from the Intro button. The picture is intro.mp4 (silent); the music is played live by game.js in time with it.
import {audioInit,introMusic,setMusic} from './game.js';
const $=id=>document.getElementById(id);let stopMusic=null,open=false,done=null;
const seen=()=>{try{return localStorage.getItem('sandIntro')==='1'}catch(e){return false}};
function close(){if(!open)return;open=false;try{localStorage.setItem('sandIntro','1')}catch(e){}const b=$('intro'),v=$('film');b.classList.add('bye');if(stopMusic)stopMusic();stopMusic=null;setMusic(0);setTimeout(()=>{v.pause();b.hidden=true;b.className='';const d=done;done=null;if(d)d()},700)}
// sound=false: the film rolls by itself, silent, as browsers allow; a tap starts it again from the top with the music.
// The video stays invisible until its first picture is there: some phones draw a grey play sign over a video that waits. Until then the still picture behind it shows.
let loud=false,watch=0;
function play(sound){const b=$('intro'),v=$('film');if(!open||loud||b.classList.contains('bye'))return;if(sound){loud=true;audioInit();setMusic(-1)}
  const stuck=()=>{if(!open)return;if(sound)close();else if(!loud)b.className=''};
  const rolling=()=>{if(!open||v.paused)return;b.classList.add('on','roll');if(loud&&!stopMusic)stopMusic=introMusic()};
  b.classList.remove('name');b.classList.toggle('loud',loud);if(sound)b.classList.add('on');if(v.currentTime>0)v.currentTime=0;
  v.onplaying=rolling;v.ontimeupdate=()=>{if(open&&v.currentTime>5.9)b.classList.add('name')};v.onended=()=>setTimeout(()=>{if(v.ended)close()},900);v.onerror=stuck;
  if(!v.paused&&v.readyState>2)rolling();const p=v.play();if(p)p.catch(e=>{if(e.name!=='AbortError')stuck()});
  // a film that can't start (slow connection, unknown format) must never keep anyone from playing
  clearTimeout(watch);watch=setTimeout(()=>{if(open&&!b.classList.contains('roll'))stuck()},8000)}
function show(sound){open=true;loud=false;const b=$('intro'),v=$('film');b.className=sound?'loud':'';b.hidden=false;if(!v.getAttribute('src'))v.src='intro.mp4';play(sound)}
// while the film covers everything the game behind it needn't be drawn
export const filming=()=>open&&$('intro').classList.contains('on');
export const replay=()=>{if(!open)show(true)};
// first visit: rolls at once without sound; where even that is forbidden, the still picture waits for a tap
export const firstTime=()=>{if(seen()||window.__manual)return;show(false)};
$('intro').addEventListener('pointerdown',e=>e.stopPropagation());$('intro').addEventListener('click',()=>play(true));
$('introSkip').addEventListener('click',e=>{e.stopPropagation();audioInit();close()});
addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){audioInit();close()}else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(loud){if(e.code==='Enter')close()}else play(true)}},true);
$('btnIntro').addEventListener('click',e=>{e.currentTarget.blur();replay()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&open&&$('intro').classList.contains('on'))close()});
