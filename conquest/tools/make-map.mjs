// Builds src/05_mapdata.js from Natural Earth (world-atlas 110m).
// Run from a scratch folder that has: npm i world-atlas@2 topojson-client@3 d3-geo@3
//   node /path/to/conquest/tools/make-map.mjs /path/to/conquest/src/05_mapdata.js
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(process.cwd() + '/');
const world = require('world-atlas/countries-110m.json');
const topo = require('topojson-client');
const d3 = require('d3-geo');

// territory id -> [continent, members (Natural Earth names)]
const T = {
  can:['na',['Canada']], usa:['na',['United States of America']], mex:['na',['Mexico']],
  cam:['na',['Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Panama','Cuba','Haiti','Dominican Rep.','Jamaica','Bahamas','Puerto Rico']],
  grl:['na',['Greenland']],
  col:['sa',['Colombia','Ecuador','Venezuela','Guyana','Suriname','Trinidad and Tobago']], per:['sa',['Peru','Bolivia']],
  bra:['sa',['Brazil']], arg:['sa',['Argentina','Chile','Uruguay','Paraguay','Falkland Is.']],
  gbr:['eu',['United Kingdom','Ireland']], fra:['eu',['France','Belgium','Netherlands','Luxembourg','Switzerland']],
  ibe:['eu',['Spain','Portugal']], ita:['eu',['Italy']],
  deu:['eu',['Germany','Austria','Czechia','Slovakia','Hungary','Poland','Slovenia']],
  sca:['eu',['Norway','Sweden','Finland','Denmark','Iceland']],
  ukr:['eu',['Ukraine','Belarus','Lithuania','Latvia','Estonia','Moldova','Romania']],
  bal:['eu',['Croatia','Bosnia and Herz.','Serbia','Montenegro','Kosovo','Albania','Macedonia','Bulgaria','Greece']],
  mar:['af',['Morocco','W. Sahara','Algeria','Tunisia']], egy:['af',['Egypt','Libya','Sudan']],
  ngr:['af',['Nigeria','Niger','Mali','Mauritania','Senegal','Gambia','Guinea','Guinea-Bissau','Sierra Leone','Liberia',"Côte d'Ivoire",'Ghana','Togo','Benin','Burkina Faso']],
  cod:['af',['Dem. Rep. Congo','Congo','Gabon','Eq. Guinea','Cameroon','Central African Rep.','Chad','Angola']],
  ken:['af',['Kenya','Ethiopia','Somalia','Somaliland','Djibouti','Eritrea','Uganda','Rwanda','Burundi','Tanzania','S. Sudan']],
  zaf:['af',['South Africa','Lesotho','eSwatini','Namibia','Botswana','Zimbabwe','Mozambique','Zambia','Malawi']],
  mdg:['af',['Madagascar']],
  tur:['as',['Turkey','Cyprus','N. Cyprus','Georgia','Armenia','Azerbaijan']],
  sau:['as',['Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Kuwait','Iraq','Syria','Jordan','Israel','Palestine','Lebanon']],
  irn:['as',['Iran','Afghanistan']], ind:['as',['India','Pakistan','Nepal','Bhutan','Bangladesh','Sri Lanka']],
  kaz:['as',['Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan']], rus:['as',['Russia']],
  chn:['as',['China','Taiwan','Mongolia','North Korea','South Korea']], jpn:['as',['Japan']],
  tha:['as',['Thailand','Vietnam','Laos','Cambodia','Myanmar']],
  idn:['oc',['Indonesia','Malaysia','Brunei','Philippines','Timor-Leste']], aus:['oc',['Australia']], nzl:['oc',['New Zealand']],
};
// links that cross the sea (and land links we drop)
const SEA = [['usa','rus'],['can','grl'],['grl','sca'],['gbr','fra'],['gbr','sca'],['ibe','mar'],['ita','mar'],['ita','bal'],
  ['bra','ngr'],['mdg','zaf'],['mdg','ken'],['jpn','chn'],['jpn','rus'],['tha','idn'],['idn','aus'],['aus','nzl'],['sau','ken'],['cam','col']];
const DROP = [['tha','idn']];

const geoms = world.objects.countries.geometries;
const owner = new Map();
for (const [id, [, names]] of Object.entries(T)) for (const n of names) {
  const g = geoms.find(x => x.properties.name === n); if (!g) throw new Error('missing ' + n); owner.set(g, id);
}
// land neighbours
const nb = topo.neighbors(geoms);
const adj = new Set();
geoms.forEach((g, i) => { const a = owner.get(g); if (!a) return; for (const j of nb[i]) { const b = owner.get(geoms[j]); if (b && b !== a) adj.add([a, b].sort().join('-')) } });
// France's 110m shape includes French Guiana: no land link with Brazil
adj.delete('bra-fra'); adj.delete('col-fra');
for (const [a, b] of DROP) adj.delete([a, b].sort().join('-'));
const sea = new Set(SEA.map(p => p.slice().sort().join('-')));
for (const k of sea) adj.delete(k);

const W = 1600, H = 820;
const proj = d3.geoNaturalEarth1().rotate([-11, 0]);
const all = topo.feature(world, world.objects.countries);
const noAnt = { type: 'FeatureCollection', features: all.features.filter(f => f.properties.name !== 'Antarctica') };
proj.fitExtent([[10, 10], [W - 10, H + 120]], noAnt);
const path = d3.geoPath(proj).digits(1);

const out = { W, H, t: {}, deco: '', adj: [...adj].map(k => k.split('-')), sea: [...sea].map(k => k.split('-')) };
for (const [id, [cont]] of Object.entries(T)) {
  let polys = [];
  for (const [g, o] of owner) if (o === id) {
    const f = topo.feature(world, g);
    const ps = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const p of ps) {
      if (id === 'fra' && p[0][0][0] < -30) continue; // French Guiana
      polys.push(p);
    }
  }
  const geo = { type: 'MultiPolygon', coordinates: polys };
  // label at the centroid of the biggest piece
  let best = null, ba = -1;
  for (const p of polys) { const a = path.area({ type: 'Polygon', coordinates: p }); if (a > ba) { ba = a; best = p } }
  const c = path.centroid({ type: 'Polygon', coordinates: best });
  out.t[id] = { c: cont, d: path(geo), x: Math.round(c[0]), y: Math.round(c[1]), a: Math.round(path.area(geo)) };
}
const deco = all.features.filter(f => f.properties.name !== 'Antarctica' && !geoms.some(g => g.properties.name === f.properties.name && owner.has(g)));
out.deco = deco.map(f => path(f)).join('');
console.log('unused land:', deco.map(f => f.properties.name).join(', '));
fs.writeFileSync(process.argv[2], '// generated by tools/make-map.mjs from Natural Earth (public domain) - do not edit\nconst MAPDATA=' + JSON.stringify(out) + ';\n');
console.log('adj', out.adj.length, 'sea', out.sea.length, 'bytes', fs.statSync(process.argv[2]).size);
