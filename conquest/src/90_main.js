// ---------- start-up and main loop ----------
let hudT=0,saveT=0;
function frame(){
  const real=Math.min(0.1,app.ticker.deltaMS/1000);
  if(G&&!$('#game').hidden){
    if(!G.paused&&!G.over){let d=real*G.speed;while(d>0){const s=Math.min(0.05,d);step(s);d-=s}}
    render(real);
    hudT-=real;if(hudT<=0){hudT=0.2;updateHud()}
    saveT-=real;if(saveT<=0){saveT=5;saveGame()}
    if(shakeT>0){shakeT=Math.max(0,shakeT-real*20);world.x+=(Math.random()-.5)*shakeT;world.y+=(Math.random()-.5)*shakeT;if(shakeT===0)applyCam()}
  }else{
    // behind the menus the map drifts slowly
    clock+=real;cam.x+=real*6;if(cam.x>W*.2)cam.x=-W*.05;applyCam();
  }
}
(async()=>{
  try{await initView()}catch(e){$('#boot').textContent=tr('This device could not start the 3D map (WebGL).','Este aparelho não conseguiu iniciar o mapa (WebGL).');console.error(e);return}
  useMap('s');buildMap();cam.w=W*.75;cam.y=H*.12;applyCam();
  $('#boot').remove();
  renderTitle();screen('#title');
  $('#bMenu').onclick=openMenu;
  $('#bSpeed').onclick=()=>{if(!G)return;G.speed=G.speed===2?1:2;$('#bSpeed').textContent=G.speed===2?'2×':'1×'};
  $('#bZin').onclick=()=>zoomAt(0.7,innerWidth/2,innerHeight/2);
  $('#bZout').onclick=()=>zoomAt(1.4,innerWidth/2,innerHeight/2);
  $('#bFit').onclick=fitCam;
  miniInput();
  document.addEventListener('keydown',e=>{
    if(!G||$('#game').hidden)return;
    if(e.key==='Escape'||e.key==='p'){if($('#menu').hidden)openMenu();else{show('#menu',false);G.paused=false}}
    if(e.key==='+'||e.key==='=')$('#bZin').click();
    if(e.key==='-')$('#bZout').click();
    if(['1','2','3','4'].includes(e.key)){const p=G.players.find(q=>q.human);const b=document.querySelectorAll(`.pc[data-p="${p.id}"] .pct button`)[+e.key-1];if(b)b.click()}
  });
  app.ticker.add(frame);
  addEventListener('pagehide',saveGame);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});
  window.__er={get G(){return G},step,newGame,sendArmy,upgrade,owned,startPlay,buildMap,useMap,cam:()=>cam,get POS(){return POS},get NB(){return NB},get IDS(){return IDS},focusOn,fitCam,ready:true};
})();
