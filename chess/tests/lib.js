const pc=window.__pc;pc.manual=true;const out={};
const snap=()=>{pc.render();return document.getElementById('c').toDataURL('image/jpeg',0.82)};
// advance the game clock; awaits let promise chains (finisher scripts) continue between steps
async function run(sec,dt=1/30){const n=Math.round(sec/dt);for(let i=0;i<n;i++){pc.step(1,dt);if(i%3===0)await new Promise(r=>setTimeout(r,0))}}
