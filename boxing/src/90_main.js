// ===================== MAIN LOOP =====================
let lastT=performance.now();
function frame(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(scene){scene.update&&scene.update(dt);ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);scene.draw&&scene.draw(ctx)}
  dlgTick(dt);IN.pressed.clear();requestAnimationFrame(frame)}
LANG=SET.lang||((navigator.language||'').toLowerCase().startsWith('pt')?'pt':'en');applyLang();
resize();updateSoundBtns();loadDB();setScene(TITLE);requestAnimationFrame(frame);
// test hook
window.__belt={get S(){return S},set S(v){S=v},get F(){return F},get MG(){return MG},setScene,TOWN,GYM,HOME,TITLE,startFight,startMini,saveGame,newChar,familyPct,overall};
