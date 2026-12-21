// ---------- game data: territories, continents, buildings, rivals ----------
// Names: [English, Portuguese]
const TNAMES={
  can:['Canada','Canadá'],alk:['Alaska','Alasca'],usa:['USA','EUA'],mex:['Mexico','México'],gtm:['Guatemala','Guatemala'],pan:['Panama','Panamá'],
  cub:['Cuba','Cuba'],dom:['Dominican Rep.','Rep. Dominicana'],cam:['Central America','América Central'],car:['Caribbean','Caraíbas'],grl:['Greenland','Gronelândia'],
  col:['Colombia','Colômbia'],ven:['Venezuela','Venezuela'],ecu:['Ecuador','Equador'],per:['Peru','Peru'],bol:['Bolivia','Bolívia'],bra:['Brazil','Brasil'],
  pry:['Paraguay','Paraguai'],arg:['Argentina','Argentina'],chl:['Chile','Chile'],
  isl:['Iceland','Islândia'],gbr:['United Kingdom','Reino Unido'],irl:['Ireland','Irlanda'],fra:['France','França'],esp:['Spain','Espanha'],prt:['Portugal','Portugal'],
  ibe:['Iberia','Ibéria'],ita:['Italy','Itália'],deu:['Germany','Alemanha'],pol:['Poland','Polónia'],aut:['Austria','Áustria'],nor:['Norway','Noruega'],
  swe:['Sweden','Suécia'],fin:['Finland','Finlândia'],sca:['Scandinavia','Escandinávia'],blr:['Belarus','Bielorrússia'],ukr:['Ukraine','Ucrânia'],
  rou:['Romania','Roménia'],srb:['Serbia','Sérvia'],grc:['Greece','Grécia'],bgr:['Bulgaria','Bulgária'],bal:['Balkans','Balcãs'],
  mar:['Morocco','Marrocos'],dza:['Algeria','Argélia'],lby:['Libya','Líbia'],egy:['Egypt','Egito'],sdn:['Sudan','Sudão'],eth:['Ethiopia','Etiópia'],
  ken:['Kenya','Quénia'],tza:['Tanzania','Tanzânia'],mrt:['Mauritania','Mauritânia'],sen:['Senegal','Senegal'],mli:['Mali','Mali'],
  civ:['Ivory Coast','Costa do Marfim'],ner:['Niger','Níger'],nga:['Nigeria','Nigéria'],ngr:['Nigeria','Nigéria'],tcd:['Chad','Chade'],
  cmr:['Cameroon','Camarões'],cod:['Congo','Congo'],ago:['Angola','Angola'],zmb:['Zambia','Zâmbia'],moz:['Mozambique','Moçambique'],
  nam:['Namibia','Namíbia'],zaf:['South Africa','África do Sul'],mdg:['Madagascar','Madagáscar'],
  tur:['Turkey','Turquia'],cau:['Caucasus','Cáucaso'],lev:['Levant','Levante'],irq:['Iraq','Iraque'],sau:['Arabia','Arábia'],yem:['Yemen','Iémen'],
  irn:['Iran','Irão'],afg:['Afghanistan','Afeganistão'],pak:['Pakistan','Paquistão'],ind:['India','Índia'],kaz:['Kazakhstan','Cazaquistão'],
  uzb:['Uzbekistan','Usbequistão'],rus:['Russia','Rússia'],sib:['Siberia','Sibéria'],rfe:['Far East','Extremo Oriente'],mng:['Mongolia','Mongólia'],
  chn:['China','China'],kor:['Korea','Coreia'],jpn:['Japan','Japão'],mmr:['Myanmar','Mianmar'],tha:['Thailand','Tailândia'],vnm:['Vietnam','Vietname'],
  mys:['Malaysia','Malásia'],phl:['Philippines','Filipinas'],idn:['Indonesia','Indonésia'],png:['Papua N. Guinea','Papua-Nova Guiné'],
  aus:['Australia','Austrália'],nzl:['New Zealand','Nova Zelândia'],
};
// small nudges so the troop badges in crowded places don't overlap
// (small map only)
const LABEL_FIX={gbr:[-8,-4],fra:[-4,2],ibe:[-6,4],deu:[2,-2],ita:[4,4],bal:[0,2],sca:[-6,8],ukr:[0,0],tur:[2,-2],mex:[0,-6],cam:[4,-6],usa:[8,0],sau:[0,4],jpn:[2,-4],nzl:[-6,-14],mdg:[4,0]};
// continents: name and tint. The gold bonus for owning one grows with how many territories it has (see contBonus)
const CONTS={
  na:{n:['North America','América do Norte'],tint:'#7d8f5a'},
  sa:{n:['South America','América do Sul'],tint:'#8a7a4e'},
  eu:{n:['Europe','Europa'],tint:'#6d7f93'},
  af:{n:['Africa','África'],tint:'#9b7b52'},
  as:{n:['Asia','Ásia'],tint:'#7f6f8f'},
  oc:{n:['Oceania','Oceânia'],tint:'#5f8f86'},
};
// Buildings a country can upgrade. Each has levels 0..max. Adding a new building
// (a shipyard, a tank factory, an airfield...) means adding an entry here and using it in the rules.
const BUILD={
  income: {icon:'market',n:['Market','Mercado'],   d:['+0.6 gold/s per level','+0,6 ouro/s por nível'],   cost:[40,70,110,160,230],max:5},
  recruit:{icon:'barracks',n:['Barracks','Quartel'],  d:['+0.12 troops/s per level','+0,12 tropas/s por nível'],cost:[40,70,110,160,230],max:5},
  defense:{icon:'walls',n:['Walls','Muralhas'],    d:['+25% defence per level','+25% defesa por nível'],      cost:[30,55,90,140,200],max:5},
};
// Troop types. Only infantry for now; tanks, planes and ships can join later.
const UNITS={inf:{n:['Soldiers','Soldados'],power:1}};
// Economy (per game second)
const ECON={goldBase:1,goldPerLvl:0.6,capitalGold:2,troopBase:0.18,troopPerLvl:0.12,capitalTroops:0.2,
  defPerLvl:0.25,capitalDef:0.5,lostCapitalFactor:0.5,startTroops:10,startGold:20,armySpeed:70,seaSlow:0.35};
// player colours (first one is player 1)
const COLORS=[
  {c:'#3fa9ff',n:['Blue','Azul']},{c:'#ff4b5c',n:['Red','Vermelho']},{c:'#38e08c',n:['Green','Verde']},{c:'#ffb02e',n:['Amber','Âmbar']},
  {c:'#c07cff',n:['Violet','Violeta']},{c:'#2fe0e8',n:['Cyan','Ciano']},{c:'#ff7ad1',n:['Pink','Rosa']},{c:'#d8e86a',n:['Lime','Lima']},
];
// AI personalities, given at random
const PERSON={
  aggro: {icon:'swords',n:['Aggressive','Agressivo'],d:['Attacks a lot, even when it is risky.','Ataca muito, mesmo quando é arriscado.'],
          attackRatio:1.25,sendPct:0.8,preferPlayers:1.6,spend:{recruit:3,defense:0.5,income:1}},
  turtle:{icon:'shield',n:['Turtle','Tartaruga'],d:['Builds walls and only attacks when sure.','Constrói muralhas e só ataca quando tem a certeza.'],
          attackRatio:1.8,sendPct:0.7,preferPlayers:0.7,spend:{recruit:1,defense:3,income:1}},
  greedy:{icon:'coins',n:['Greedy','Ganancioso'],d:['Grabs empty land and builds markets.','Agarra terras livres e constrói mercados.'],
          attackRatio:1.45,sendPct:0.75,preferPlayers:0.5,spend:{recruit:1,defense:0.7,income:3}},
};
const AI_NAMES=['General Rex','Admiral Oda','Baroness Vex','Marshal Kato','Captain Ivo','Duchess Mira','Lord Brann','Commander Zia','Tsar Bolo','Queen Nala','Colonel Petra','Warlord Sakai'];
// map size from the number of players: up to 4 = 36 territories, 5-6 = 54, 7-8 = 88
const MAP_FOR=n=>n<=4?'s':n<=6?'m':'l';
const MAX_PLAYERS=8;
const DIFFS={easy:{n:['Easy','Fácil'],think:6,gold:0.75,troops:0.8,truce:150},normal:{n:['Normal','Normal'],think:4,gold:0.9,troops:0.9,truce:100},hard:{n:['Hard','Difícil'],think:2.4,gold:1.1,troops:1.05,truce:60}};
