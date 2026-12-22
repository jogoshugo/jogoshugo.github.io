const fs=require('fs');const {chromium}=require('playwright');
eval(fs.readFileSync('map50.js','utf8').replace('const MAPDATA','globalThis.MAPDATA'));
const W=3200,H=1640;const M=MAPDATA.maps.s.t;const ids=Object.keys(M);
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1600 820" shape-rendering="crispEdges"><path d="${MAPDATA.deco}" fill="rgb(250,0,0)"/>`;
ids.forEach((id,i)=>{s+=`<path fill="rgb(${(i+1)*5},0,0)" d="${M[id].p.map(p=>MAPDATA.paths[p]).join('')}"/>`});s+='</svg>';
fs.writeFileSync('ids.json',JSON.stringify(ids));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});await p.setContent('<style>*{margin:0}body{background:#000}svg{display:block}</style>'+s);await p.screenshot({path:'ids.png'});await b.close()})();
