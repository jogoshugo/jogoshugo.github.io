(async()=>{const d3=await import('d3-geo');const topo=require('topojson-client'),w=require('world-atlas/countries-50m.json');
const all=topo.feature(w,w.objects.countries);const noAnt={type:'FeatureCollection',features:all.features.filter(f=>f.properties.name!=='Antarctica')};
const p=d3.geoNaturalEarth1().rotate([-11,0]).fitExtent([[10,10],[1590,940]],noAnt);
const W=3200,H=1640,o=new Float32Array(W*H*2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=p.invert([(x+.5)/2,(y+.5)/2])||[999,99];const chk=p(r);const bad=!chk||Math.abs(chk[0]-(x+.5)/2)>1||Math.abs(chk[1]-(y+.5)/2)>1;o[(y*W+x)*2]=bad?999:r[0];o[(y*W+x)*2+1]=r[1]}
require('fs').writeFileSync('/tmp/e3/inv.bin',Buffer.from(o.buffer))})();
