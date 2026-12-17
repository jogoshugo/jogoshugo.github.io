(async()=>{const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(a.map(String).join(' '));oe(...a)};
 window.onerror=(m)=>errs.push('onerror '+m);window.addEventListener('unhandledrejection',e=>errs.push('rej '+e.reason));
 const times={};const vs=window.VARIANTS||[1,2];
 for(let a=1;a<=6;a++)for(let v=1;v<=5;v++)for(const vi of vs){if(window.ONLY&&!window.ONLY.includes(a+'x'+v))continue;const key=a+'x'+v+'_'+vi;let done=false;pc.galleryRun([[a,v,vi]]).then(()=>done=true);let t=0,shot=false;
  while(!done&&t<25){await run(0.1);t+=0.1;if(!shot&&t>=(window.SHOT||3)){out[key]=snap();shot=true}}times[key]=Math.round(t*10)/10+(done?'':' NOT DONE')}
 out.times=times;out.errs=errs;return out})()
