(async()=>{const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '));oe(...a)};
 const which=(window.FIN_LIST||[]);const times={};
 for(const [a,v] of which){const key=a+'x'+v;const t0=performance.now();let done=false;pc.galleryRun([[a,v]]).then(()=>done=true);
  let simt=0;const shotsAt=window.SHOTS_AT||[2.4];let si=0;
  while(!done&&simt<20){await run(0.1);simt+=0.1;if(si<shotsAt.length&&simt>=shotsAt[si]){out[key+'_'+si]=snap();si++}}
  times[key]=Math.round(simt*10)/10+(done?'':' NOT DONE')}
 out.times=times;out.errs=errs;return out})()
