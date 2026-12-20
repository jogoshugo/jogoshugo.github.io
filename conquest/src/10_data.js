// ---------- game data: territories, continents, buildings, rivals ----------
// Names: [English, Portuguese]
const TNAMES={
  can:['Canada','Canadá'],usa:['USA','EUA'],mex:['Mexico','México'],cam:['Central America','América Central'],grl:['Greenland','Gronelândia'],
  col:['Colombia','Colômbia'],per:['Peru','Peru'],bra:['Brazil','Brasil'],arg:['Argentina','Argentina'],
  gbr:['United Kingdom','Reino Unido'],fra:['France','França'],ibe:['Iberia','Ibéria'],ita:['Italy','Itália'],deu:['Germany','Alemanha'],
  sca:['Scandinavia','Escandinávia'],ukr:['Ukraine','Ucrânia'],bal:['Balkans','Balcãs'],
  mar:['Morocco','Marrocos'],egy:['Egypt','Egito'],ngr:['Nigeria','Nigéria'],cod:['Congo','Congo'],ken:['Kenya','Quénia'],zaf:['South Africa','África do Sul'],mdg:['Madagascar','Madagáscar'],
  tur:['Turkey','Turquia'],sau:['Arabia','Arábia'],irn:['Iran','Irão'],ind:['India','Índia'],kaz:['Kazakhstan','Cazaquistão'],rus:['Russia','Rússia'],
  chn:['China','China'],jpn:['Japan','Japão'],tha:['Thailand','Tailândia'],
  idn:['Indonesia','Indonésia'],aus:['Australia','Austrália'],nzl:['New Zealand','Nova Zelândia'],
};
// small nudges so the troop badges in crowded places don't overlap
const LABEL_FIX={gbr:[-8,-4],fra:[-4,2],ibe:[-6,4],deu:[2,-2],ita:[4,4],bal:[0,2],sca:[-6,8],ukr:[0,0],tur:[2,-2],mex:[0,-6],cam:[4,-6],usa:[8,0],sau:[0,4],jpn:[2,-4],nzl:[-6,-14],mdg:[4,0]};
// continents: name, gold bonus per second for owning all of it, tint for unowned land
const CONTS={
  na:{n:['North America','América do Norte'],bonus:4,tint:'#7d8f5a'},
  sa:{n:['South America','América do Sul'],bonus:3,tint:'#8a7a4e'},
  eu:{n:['Europe','Europa'],bonus:6,tint:'#6d7f93'},
  af:{n:['Africa','África'],bonus:4,tint:'#9b7b52'},
  as:{n:['Asia','Ásia'],bonus:7,tint:'#7f6f8f'},
  oc:{n:['Oceania','Oceânia'],bonus:2,tint:'#5f8f86'},
};
// Buildings a country can upgrade. Each has levels 0..max. Adding a new building
// (a shipyard, a tank factory, an airfield...) means adding an entry here and using it in the rules.
const BUILD={
  income: {icon:'💰',n:['Market','Mercado'],   d:['+0.6 gold/s per level','+0,6 ouro/s por nível'],   cost:[40,70,110,160,230],max:5},
  recruit:{icon:'⛺',n:['Barracks','Quartel'],  d:['+0.12 troops/s per level','+0,12 tropas/s por nível'],cost:[40,70,110,160,230],max:5},
  defense:{icon:'🏰',n:['Walls','Muralhas'],    d:['+25% defence per level','+25% defesa por nível'],      cost:[30,55,90,140,200],max:5},
};
// Troop types. Only infantry for now; tanks, planes and ships can join later.
const UNITS={inf:{n:['Soldiers','Soldados'],power:1}};
// Economy (per game second)
const ECON={goldBase:1,goldPerLvl:0.6,capitalGold:2,troopBase:0.18,troopPerLvl:0.12,capitalTroops:0.2,
  defPerLvl:0.25,capitalDef:0.5,lostCapitalFactor:0.5,startTroops:10,startGold:20,armySpeed:70,seaSlow:0.35};
// player colours (first one is player 1)
const COLORS=[
  {c:'#3d8bff',l:'#9fc6ff',n:['Blue','Azul']},{c:'#ff4d5e',l:'#ffa7b0',n:['Red','Vermelho']},{c:'#2fc46a',l:'#9be8b8',n:['Green','Verde']},
  {c:'#ffb21f',l:'#ffd98a',n:['Gold','Dourado']},{c:'#b45cff',l:'#dcb2ff',n:['Purple','Roxo']},{c:'#18c9d6',l:'#9becf2',n:['Teal','Turquesa']},
];
// AI personalities, given at random
const PERSON={
  aggro: {icon:'⚔️',n:['Aggressive','Agressivo'],d:['Attacks a lot, even when it is risky.','Ataca muito, mesmo quando é arriscado.'],
          attackRatio:1.25,sendPct:0.8,preferPlayers:1.6,spend:{recruit:3,defense:0.5,income:1}},
  turtle:{icon:'🐢',n:['Turtle','Tartaruga'],d:['Builds walls and only attacks when sure.','Constrói muralhas e só ataca quando tem a certeza.'],
          attackRatio:1.8,sendPct:0.7,preferPlayers:0.7,spend:{recruit:1,defense:3,income:1}},
  greedy:{icon:'🪙',n:['Greedy','Ganancioso'],d:['Grabs empty land and builds markets.','Agarra terras livres e constrói mercados.'],
          attackRatio:1.45,sendPct:0.75,preferPlayers:0.5,spend:{recruit:1,defense:0.7,income:3}},
};
const AI_NAMES=['General Rex','Admiral Oda','Baroness Vex','Marshal Kato','Captain Ivo','Duchess Mira','Lord Brann','Commander Zia','Tsar Bolo','Queen Nala'];
const DIFFS={easy:{n:['Easy','Fácil'],think:6,gold:0.75,troops:0.8,truce:150},normal:{n:['Normal','Normal'],think:4,gold:0.9,troops:0.9,truce:100},hard:{n:['Hard','Difícil'],think:2.4,gold:1.1,troops:1.05,truce:60}};
