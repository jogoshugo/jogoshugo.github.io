// ===================== THE OPENING FILM =====================
// 7 seconds, on the first visit and again from the button on the title. The picture is intro.mp4 (silent); introMusic() plays along.
const FILM={open:false,stop:null,key:'puppetchess.intro',name:5.75};
const filming=()=>FILM.open&&$('intro').classList.contains('on');
function filmClose(){if(!FILM.open)return;FILM.open=false;STORE.setItem(FILM.key,'1');const b=$('intro'),v=$('film');b.classList.add('bye');if(FILM.stop)FILM.stop();FILM.stop=null;
  setTimeout(()=>{if(FILM.open)return;v.pause();b.hidden=true;b.className=''},700)}
function filmPlay(){const b=$('intro'),v=$('film');if(!FILM.open||b.classList.contains('on'))return;b.classList.add('on');auInit();if(AU.ctx&&AU.ctx.resume)AU.ctx.resume();v.currentTime=0;
  v.onplaying=()=>{if(!FILM.stop&&FILM.open)FILM.stop=introMusic()};v.ontimeupdate=()=>{if(!FILM.open)return;if(v.currentTime>0.02)b.classList.add('run');if(v.currentTime>FILM.name)b.classList.add('name')};
  v.onended=()=>setTimeout(filmClose,1500);v.onerror=filmClose;const p=v.play();if(p)p.catch(filmClose);
  setTimeout(()=>{if(FILM.open&&v.currentTime===0)filmClose()},8000)} // a film that can't start must never keep anyone from playing
function filmShow(tap){FILM.open=true;const b=$('intro'),v=$('film');b.className=tap?'':'go';b.hidden=false; // the player stays invisible until it runs: Android draws a grey play button on a waiting one
  if(!v.getAttribute('src')){v.preload='auto';v.src='intro.mp4'}if(!tap)filmPlay()}
$('intro').addEventListener('click',filmPlay);$('introSkip').addEventListener('click',e=>{e.stopPropagation();filmClose()});$('filmBtn').addEventListener('click',()=>{if(!FILM.open)filmShow(false)});
addEventListener('keydown',e=>{if(!FILM.open)return;e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Escape')filmClose();else if(e.key===' '||e.key==='Enter'){e.preventDefault();if($('intro').classList.contains('on'))filmClose();else filmPlay()}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&filming())filmClose()});
// first visit: the still picture waits for a tap, because browsers only allow sound after one
if(!STORE.getItem(FILM.key))filmShow(true);

boot();
