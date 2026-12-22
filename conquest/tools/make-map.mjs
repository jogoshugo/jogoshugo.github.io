// Builds src/05_mapdata.js from Natural Earth (world-atlas 110m): three map sizes.
// Run from a scratch folder that has: npm i world-atlas@2 topojson-client@3 d3-geo@3 polygon-clipping@0.15
//   node /path/to/conquest/tools/make-map.mjs /path/to/conquest/src/05_mapdata.js
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(process.cwd() + '/');
const world = require('world-atlas/countries-110m.json');
const topo = require('topojson-client');
const d3 = require('d3-geo');
const pc = require('polygon-clipping');

// ---- the large map: territory -> [continent, Natural Earth countries] ----
const L = {
  can:['na',['Canada']], alk:['na',['@alaska']], usa:['na',['United States of America']], mex:['na',['Mexico']],
  gtm:['na',['Guatemala','Belize','El Salvador','Honduras']], pan:['na',['Nicaragua','Costa Rica','Panama']],
  cub:['na',['Cuba','Bahamas','Jamaica']], dom:['na',['Haiti','Dominican Rep.','Puerto Rico']], grl:['na',['Greenland']],
  col:['sa',['Colombia']], ven:['sa',['Venezuela','Guyana','Suriname','Trinidad and Tobago']], ecu:['sa',['Ecuador']],
  per:['sa',['Peru']], bol:['sa',['Bolivia']], bra:['sa',['Brazil']], pry:['sa',['Paraguay','Uruguay']],
  arg:['sa',['Argentina','Falkland Is.']], chl:['sa',['Chile']],
  isl:['eu',['Iceland']], gbr:['eu',['United Kingdom']], irl:['eu',['Ireland']],
  fra:['eu',['France','Belgium','Netherlands','Luxembourg','Switzerland']], esp:['eu',['Spain']], prt:['eu',['Portugal']],
  ita:['eu',['Italy']], deu:['eu',['Germany','Denmark']], pol:['eu',['Poland']],
  aut:['eu',['Austria','Czechia','Slovakia','Hungary','Slovenia']], nor:['eu',['Norway']], swe:['eu',['Sweden']], fin:['eu',['Finland']],
  blr:['eu',['Belarus','Lithuania','Latvia','Estonia']], ukr:['eu',['Ukraine','Moldova']], rou:['eu',['Romania']],
  srb:['eu',['Serbia','Montenegro','Kosovo','Bosnia and Herz.','Croatia']], grc:['eu',['Greece','Albania','Macedonia']], bgr:['eu',['Bulgaria']],
  mar:['af',['Morocco','W. Sahara']], dza:['af',['Algeria','Tunisia']], lby:['af',['Libya']], egy:['af',['Egypt']],
  sdn:['af',['Sudan','S. Sudan']], eth:['af',['Ethiopia','Eritrea','Djibouti','Somalia','Somaliland']],
  ken:['af',['Kenya','Uganda']], tza:['af',['Tanzania','Rwanda','Burundi']], mrt:['af',['Mauritania']],
  sen:['af',['Senegal','Gambia','Guinea-Bissau','Guinea','Sierra Leone','Liberia']], mli:['af',['Mali']],
  civ:['af',["Côte d'Ivoire",'Ghana','Burkina Faso','Togo','Benin']], ner:['af',['Niger']], nga:['af',['Nigeria']], tcd:['af',['Chad']],
  cmr:['af',['Cameroon','Central African Rep.','Eq. Guinea','Gabon','Congo']], cod:['af',['Dem. Rep. Congo']], ago:['af',['Angola']],
  zmb:['af',['Zambia','Malawi']], moz:['af',['Mozambique']], nam:['af',['Namibia','Botswana']],
  zaf:['af',['South Africa','Lesotho','eSwatini','Zimbabwe']], mdg:['af',['Madagascar']],
  tur:['as',['Turkey','Cyprus','N. Cyprus']], cau:['as',['Georgia','Armenia','Azerbaijan']],
  lev:['as',['Syria','Lebanon','Israel','Palestine','Jordan']], irq:['as',['Iraq','Kuwait']], sau:['as',['Saudi Arabia','Qatar','United Arab Emirates']],
  yem:['as',['Yemen','Oman']], irn:['as',['Iran']], afg:['as',['Afghanistan']], pak:['as',['Pakistan']],
  ind:['as',['India','Nepal','Bhutan','Bangladesh','Sri Lanka']], kaz:['as',['Kazakhstan']],
  uzb:['as',['Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan']],
  rus:['as',['@russiaW']], sib:['as',['@russiaC']], rfe:['as',['@russiaE']], mng:['as',['Mongolia']], chn:['as',['China','Taiwan']],
  kor:['as',['North Korea','South Korea']], jpn:['as',['Japan']], mmr:['as',['Myanmar']], tha:['as',['Thailand','Laos','Cambodia']],
  vnm:['as',['Vietnam']], mys:['as',['Malaysia','Brunei']], phl:['as',['Philippines']],
  idn:['oc',['Indonesia','Timor-Leste']], png:['oc',['Papua New Guinea','Solomon Is.']], aus:['oc',['Australia']], nzl:['oc',['New Zealand']],
};
// medium and small maps: new territory -> large territories it is made of (anything not listed stays as it is)
const M = {
  usa:['usa','alk'], cam:['gtm','pan'], car:['cub','dom'], col:['col','ecu'], per:['per','bol'], arg:['arg','pry'],
  gbr:['gbr','irl'], ibe:['esp','prt'], deu:['deu','pol'], sca:['nor','swe','isl'], ukr:['ukr','rou'], bal:['srb','grc','bgr'], aut:['aut'], blr:['blr'],
  mar:['mar','dza'], egy:['egy','lby'], sdn:['sdn','tcd'], mli:['mli','mrt','sen'], nga:['nga','ner'], cod:['cod','cmr'], ago:['ago','zmb'], zaf:['zaf','nam','moz'],
  tur:['tur','cau'], lev:['lev','irq'], sau:['sau','yem'], irn:['irn','afg'], ind:['ind','pak'], kaz:['kaz','uzb'], sib:['sib','rfe'],
  tha:['tha','mmr'], idn:['idn','mys','png'],
};
const S = {
  usa:['usa','alk'], cam:['gtm','pan','cub','dom'], col:['col','ven','ecu'], per:['per','bol'], arg:['arg','chl','pry'],
  gbr:['gbr','irl'], ibe:['esp','prt'], deu:['deu','pol','aut'], sca:['nor','swe','fin','isl'], ukr:['ukr','rou','blr'], bal:['srb','grc','bgr'],
  mar:['mar','dza'], egy:['egy','lby','sdn'], ngr:['nga','ner','mli','mrt','sen','civ'], cod:['cod','cmr','ago','tcd'], ken:['ken','eth','tza'], zaf:['zaf','nam','moz','zmb'],
  tur:['tur','cau'], sau:['sau','yem','lev','irq'], irn:['irn','afg'], ind:['ind','pak'], kaz:['kaz','uzb'], rus:['rus','sib','rfe'],
  chn:['chn','mng','kor'], tha:['tha','mmr','vnm'], idn:['idn','mys','phl','png'],
};
// sea routes between large territories
const SEA = [['alk','rfe'],['can','grl'],['grl','isl'],['isl','nor'],['isl','gbr'],['gbr','fra'],['gbr','nor'],['deu','swe'],['esp','mar'],
  ['ita','dza'],['ita','grc'],['ita','srb'],['bra','sen'],['mdg','moz'],['mdg','tza'],['jpn','kor'],['jpn','rfe'],['idn','aus'],['png','aus'],
  ['aus','nzl'],['yem','eth'],['cub','usa'],['cub','mex'],['phl','mys'],['phl','chn'],['egy','sau'],['dom','ven'],['tur','grc']];
// land links for the three parts of Russia (cut by longitude)
const RUS = {rus:['nor','fin','blr','ukr','cau','kaz','pol','sib'], sib:['kaz','mng','chn','rus','rfe'], rfe:['mng','chn','kor','sib']};

const geoms = world.objects.countries.geometries;
const byName = n => { const g = geoms.find(x => x.properties.name === n); if (!g) throw new Error('missing ' + n); return g };
const feat = g => topo.feature(world, g);
const polysOf = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
// geometry pieces of each large territory
const pieces = {}; const neName = {};
const russia = feat(byName('Russia'));
// real polygon clipping: a plain bbox clip leaves edges running along the box, which d3 then bends across the Arctic
// Russia's mainland crosses the date line: carry on past 180 instead of jumping to -180, or the ring folds over the whole map
const russiaFlat = polysOf(russia).map(p => p.map(r => r.map(([x, y]) => [x < 0 ? x + 360 : x, y])));
const clipRus = boxes => boxes.flatMap(([x0, y0, x1, y1]) => pc.intersection(russiaFlat, [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]));
for (const [id, [, names]] of Object.entries(L)) {
  let polys = [];
  for (const n of names) {
    if (n === '@alaska') { polys.push(...polysOf(feat(byName('United States of America'))).filter(p => p[0][0][0] < -130 && p[0][0][1] > 50)); continue }
    if (n === '@russiaW') { polys.push(...clipRus([[0, 30, 60, 90]])); continue }
    if (n === '@russiaC') { polys.push(...clipRus([[60, 30, 110, 90]])); continue }
    if (n === '@russiaE') { polys.push(...clipRus([[110, 30, 200, 90]])); continue }
    neName[n] = id;
    let ps = polysOf(feat(byName(n)));
    if (n === 'United States of America') ps = ps.filter(p => !(p[0][0][0] < -130 && p[0][0][1] > 50));
    if (n === 'France') ps = ps.filter(p => p[0][0][0] > -30);
    polys.push(...ps);
  }
  // d3 reads ring direction on the sphere: a ring wound the wrong way means "everything but this", so fix any that is bigger than half the globe
  pieces[id] = polys.map(p => d3.geoArea({ type: 'Polygon', coordinates: p }) > 2 * Math.PI ? p.map(r => r.slice().reverse()) : p);
}
// land neighbours between large territories
const nb = topo.neighbors(geoms);
const ladj = new Set();
const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
geoms.forEach((g, i) => { const a = neName[g.properties.name]; if (!a) return; for (const j of nb[i]) { const b = neName[geoms[j].properties.name]; if (b && b !== a) ladj.add(key(a, b)) } });
for (const [r, ns] of Object.entries(RUS)) for (const n of ns) ladj.add(key(r, n));
ladj.add(key('alk', 'can'));
for (const k of ['bra-fra', 'fra-ven']) ladj.delete(k);
const lsea = new Set(SEA.map(([a, b]) => key(a, b)));
for (const k of lsea) ladj.delete(k);

const W = 1600, H = 820;
const proj = d3.geoNaturalEarth1().rotate([-11, 0]);
const all = topo.feature(world, world.objects.countries);
const noAnt = { type: 'FeatureCollection', features: all.features.filter(f => f.properties.name !== 'Antarctica') };
proj.fitExtent([[10, 10], [W - 10, H + 120]], noAnt);
const path = d3.geoPath(proj).digits(1);
const deco = all.features.filter(f => f.properties.name !== 'Antarctica' && !(f.properties.name in neName) && f.properties.name !== 'Russia' && f.properties.name !== 'United States of America').map(f => path(f)).join('');

function build(groups) {
  // groups: new id -> large ids; every large id not used keeps itself
  const of = {};
  for (const [g, ls] of Object.entries(groups)) for (const l of ls) of[l] = g;
  for (const l of Object.keys(L)) if (!of[l]) of[l] = l;
  const t = {};
  for (const id of new Set(Object.values(of))) {
    const ls = Object.keys(L).filter(l => of[l] === id);
    const polys = ls.flatMap(l => pieces[l]);
    const geo = { type: 'MultiPolygon', coordinates: polys };
    let best = null, ba = -1;
    for (const p of polys) { const a = path.area({ type: 'Polygon', coordinates: p }); if (a > ba) { ba = a; best = p } }
    const c = path.centroid({ type: 'Polygon', coordinates: best });
    t[id] = { c: L[ls[0]][0], p: ls, x: Math.round(c[0]), y: Math.round(c[1]), a: Math.round(path.area(geo)) };
  }
  const adj = new Set(), sea = new Set();
  for (const k of ladj) { const [a, b] = k.split('-'); if (of[a] !== of[b]) adj.add(key(of[a], of[b])) }
  for (const k of lsea) { const [a, b] = k.split('-'); if (of[a] !== of[b] && !adj.has(key(of[a], of[b]))) sea.add(key(of[a], of[b])) }
  return { t, adj: [...adj].map(k => k.split('-')), sea: [...sea].map(k => k.split('-')) };
}
const lp = {}; for (const l of Object.keys(L)) lp[l] = path({ type: 'MultiPolygon', coordinates: pieces[l] });
const out = { W, H, deco, paths: lp, maps: { s: build(S), m: build(M), l: build({}) } };
for (const k of ['s', 'm', 'l']) console.log(k, Object.keys(out.maps[k].t).length, 'territories', out.maps[k].adj.length, 'land', out.maps[k].sea.length, 'sea');
fs.writeFileSync(process.argv[2], '// generated by tools/make-map.mjs from Natural Earth (public domain) - do not edit\nconst MAPDATA=' + JSON.stringify(out) + ';\n');
console.log('bytes', fs.statSync(process.argv[2]).size);
