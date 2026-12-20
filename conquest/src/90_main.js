// ---------- start-up and main loop ----------
buildMap();
renderTitle();screen('#title');
$('#bMenu').onclick=openMenu;
$('#bSpeed').onclick=()=>{if(!G)return;G.speed=G.speed===2?1:2;$('#bSpeed').textContent=G.speed===2?'⏩ 2x':'▶ 1x'};
$('#bZin').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(0.7,r.left+r.width/2,r.top+r.height/2)};
$('#bZout').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(1.4,r.left+r.width/2,r.top+r.height/2)};
$('#bFit').onclick=fitCam;
document.addEventListener('keydown',e=>{
  if(!G||$('#game').hidden)return;
  if(e.key==='Escape'||e.key==='p'){if($('#menu').hidden)openMenu();else{show('#menu',false);G.paused=false}}
  if(e.key==='+'||e.key==='=')$('#bZin').click();
  if(e.key==='-')$('#bZout').click();
  if(['1','2','3','4'].includes(e.key)){const p=G.players.find(q=>q.human);const b=document.querySelectorAll(`.pc[data-p="${p.id}"] .pct button`)[+e.key-1];if(b)b.click()}
});
let lastT=performance.now(),hudT=0,saveT=0;
function frame(now){
  const real=Math.min(0.1,(now-lastT)/1000);lastT=now;
  if(G&&!$('#game').hidden){
    if(!G.paused&&!G.over){let d=real*G.speed;while(d>0){const s=Math.min(0.05,d);step(s);d-=s}}
    render();
    hudT-=real;if(hudT<=0){hudT=0.2;updateHud()}
    saveT-=real;if(saveT<=0){saveT=5;saveGame()}
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('pagehide',saveGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});
// test hook
window.__er={get G(){return G},step,newGame,sendArmy,upgrade,owned,startPlay,cam:()=>cam,POS,NB};
