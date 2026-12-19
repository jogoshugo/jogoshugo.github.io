// ===================== GAME DATA =====================
const SKINS=['#f6d2b4','#e8b48e','#c98b5e','#9a5f3a','#6b3f26','#4a2a1a'];
const HAIRS=['#1a120c','#4a2c18','#8a5a2a','#d8b058','#b8401c','#e8e2d8'];
const HAIR_STYLES=['Short','Buzz','Curly','Mohawk','Long','Bald','Bun'];
const TRUNKS=['#d1262e','#2a5fd0','#1f9a4a','#f0a430','#7a3ac0','#222222','#f4f1ea','#e05aa0'];
function defaultLook(){return{skin:SKINS[2],hairStyle:0,hairCol:HAIRS[0],trunks:TRUNKS[0],trim:'#ffffff',gloves:'#d1262e',shoes:'#222222',beard:false,build:0}}

// the people in the hero's life
const PEOPLE={
  sal:{name:'Coach Sal',bg:'#5a3a2a',look:{skin:'#c98b5e',hairStyle:5,hairCol:'#d8d2c8',beard:true,shirt:'#3a4a6a',pants:'#2a2a33',old:true,towel:'#e8e2d8',whistle:true,belly:true}},
  mom:{name:'Mom',bg:'#6a3a4a',look:{skin:'#c98b5e',hairStyle:6,hairCol:'#2a1a10',shirt:'#b0507a',dress:true}},
  bia:{name:'Bia',bg:'#5a4a7a',look:{skin:'#c98b5e',hairStyle:4,hairCol:'#2a1a10',shirt:'#f0a430',dress:true,kid:true}},
  tito:{name:'Tito',bg:'#3a5a7a',look:{skin:'#c98b5e',hairStyle:2,hairCol:'#2a1a10',shirt:'#2a8ad0',pants:'#3a3f5a',kid:true}},
  nico:{name:'Nico',bg:'#2a5a4a',look:{skin:'#e8b48e',hairStyle:0,hairCol:'#b8401c',shirt:'#3fa65a',pants:'#3a3f5a',cap:'#d1262e',apron:'#f4f1ea'}},
  lena:{name:'Lena',bg:'#7a3a5a',look:{skin:'#9a5f3a',hairStyle:4,hairCol:'#1a120c',shirt:'#e05aa0',pants:'#2a2a50',glasses:true}},
  leo:{name:'Leo',bg:'#3a4a7a',look:{skin:'#f6d2b4',hairStyle:2,hairCol:'#8a5a2a',shirt:'#2a8ad0',pants:'#2a2a33'}},
  dante:{name:'Dante Cruz',bg:'#4a1a1a',mouth:'set',look:{skin:'#e8b48e',hairStyle:3,hairCol:'#1a120c',shirt:'#222',pants:'#222'}},
  kane:{name:'Viktor Kane',bg:'#2a2a2a',mouth:'set',look:{skin:'#f6d2b4',hairStyle:1,hairCol:'#d8b058',beard:true,shirt:'#111',pants:'#111'}},
  ann:{name:'Announcer',bg:'#2a2a4a',look:{skin:'#9a5f3a',hairStyle:5,hairCol:'#111',shirt:'#111',pants:'#111',glasses:false}},
  hero:{name:'',bg:'#3b3550',look:{}}};

// punches: wind = time before it lands, rec = time to recover after
const MOVES={
  jab:{name:'Jab',key:'J',dmg:5,wind:.10,rec:.18,sta:7,pose:'jab',wpose:'windJab'},
  cross:{name:'Cross',key:'K',dmg:9,wind:.17,rec:.26,sta:10,pose:'cross',wpose:'windCross',heavy:true},
  hook:{name:'Hook',key:'L',dmg:13,wind:.22,rec:.3,sta:13,pose:'hook',wpose:'windHook',guardBreak:.45,heavy:true,big:true},
  upper:{name:'Uppercut',key:'I',dmg:16,wind:.26,rec:.34,sta:15,pose:'upper',wpose:'windUpper',heavy:true,big:true},
  body:{name:'Body',key:'U',dmg:8,wind:.18,rec:.26,sta:10,pose:'body',wpose:'windBody',staDmg:18,low:true},
  special:{name:'Comet',key:'O',dmg:30,wind:.38,rec:.42,sta:0,pose:'special',wpose:'windSpecial',guardBreak:.8,heavy:true,big:true}};
// lessons with Coach Sal: repeat his combo on the pads to learn a move
const LESSONS=[
  {id:'hook',name:'The Hook',teach:'A short swinging punch around the guard. Blocks only stop half of it.',req:{power:12},combo:['jab','cross','hook'],len:3},
  {id:'dodge',name:'Duck & Dodge',teach:'Duck under a punch (A or ↓). Watch for the "!" before they swing.',req:{speed:12},combo:['jab','dodge','cross'],len:3},
  {id:'body',name:'Body Shot',teach:'Punch to the belly. It hurts less, but it drains their stamina so they get slow.',req:{stamina:16},combo:['jab','body','cross'],len:4},
  {id:'upper',name:'The Uppercut',teach:'A rising punch up the middle. Huge damage, and double if it lands while they wind up.',req:{power:24},combo:['body','upper','hook'],len:4},
  {id:'counter',name:'Counter Punch',teach:'Dodge a punch, then hit back right away: your next punch does double damage.',req:{speed:28,defense:24},combo:['dodge','cross','hook','upper'],len:5},
  {id:'special',name:'The Comet Punch',teach:'Land punches to charge the comet, then press O for a punch that crashes through the guard.',req:{power:42,stamina:38},needTour:'regional',combo:['jab','cross','body','upper','hook'],len:6}];

// gym machines
const MACHINES=[
  {id:'bench',name:'Bench Press',stat:'power',how:'Click (or tap / Space) fast to push the bar up. Don\'t let it fall on your chest!',icon:'🏋️'},
  {id:'situps',name:'Sit-ups',stat:'stamina',how:'Hold the mouse button (or finger) and drag UP and DOWN to do sit-ups. ↑/↓ keys work too.',icon:'🧘'},
  {id:'bag',name:'Heavy Bag',stat:'power',how:'Click (or Space) when the shrinking ring touches the target. Perfect hits hit hardest.',icon:'🥊'},
  {id:'speedbag',name:'Speed Bag',stat:'speed',how:'Alternate LEFT and RIGHT: ← → keys, or tap the left and right side. Keep the rhythm!',icon:'⚡'},
  {id:'rope',name:'Jump Rope',stat:'defense',how:'Press Space (or tap) to jump when the rope reaches your feet. Quick feet make a hard target.',icon:'🪢'},
  {id:'run',name:'Treadmill',stat:'stamina',how:'Alternate ← and → (or tap the two buttons) to run. Stay in the green zone!',icon:'🏃'}];
const STAT_NAMES={power:'Power',speed:'Speed',stamina:'Stamina',defense:'Defense'};

// opponents: lvl 1..20; style changes how they fight
// brawler: hits hard, slow, attacks a lot. boxer: balanced, blocks. speed: quick jabs. counter: dodges and hits back. tank: lots of HP
const OPP={
  tony:{name:'Big Tony',nick:'The Fridge',lvl:1,style:'brawler',look:{skin:'#e8b48e',hairStyle:1,hairCol:'#4a2c18',trunks:'#3a3f5a',trim:'#888',gloves:'#5a4030',shoes:'#333',beard:true,build:.4}},
  ricky:{name:'Ricky Rat',nick:'Quick Hands',lvl:2,style:'speed',look:{skin:'#f6d2b4',hairStyle:0,hairCol:'#8a5a2a',trunks:'#6a6a6a',trim:'#222',gloves:'#6a6a6a',shoes:'#333',build:.1}},
  moe:{name:'Mad Moe',nick:'Street King',lvl:3,style:'brawler',look:{skin:'#9a5f3a',hairStyle:3,hairCol:'#1a120c',trunks:'#7a3020',trim:'#000',gloves:'#222',shoes:'#222',build:.5}},
  carlos:{name:'Kid Carlos',nick:'',lvl:3,style:'boxer',look:{skin:'#c98b5e',hairStyle:0,hairCol:'#1a120c',trunks:'#2a5fd0',trim:'#fff',gloves:'#2a5fd0',shoes:'#fff',build:.2}},
  bricks:{name:'Benny Ruiz',nick:'Bricks',lvl:4,style:'tank',look:{skin:'#e8b48e',hairStyle:1,hairCol:'#1a120c',trunks:'#8a5a2a',trim:'#f0a430',gloves:'#8a5a2a',shoes:'#333',build:.6}},
  flash:{name:'Jimmy Flash',nick:'',lvl:5,style:'speed',look:{skin:'#f6d2b4',hairStyle:4,hairCol:'#d8b058',trunks:'#f0a430',trim:'#d1262e',gloves:'#f0a430',shoes:'#fff',build:.2}},
  dante:{name:'Dante Cruz',nick:'Diamond',lvl:6,style:'boxer',rival:true,look:{skin:'#e8b48e',hairStyle:3,hairCol:'#1a120c',trunks:'#111111',trim:'#c0d8ff',gloves:'#c0d8ff',shoes:'#111',build:.4}},
  hammer:{name:'Marco Silva',nick:'The Hammer',lvl:7,style:'brawler',look:{skin:'#c98b5e',hairStyle:5,hairCol:'#111',trunks:'#1f9a4a',trim:'#f0a430',gloves:'#1f9a4a',shoes:'#222',build:.7}},
  tyrell:{name:'Tyrell Banks',nick:'Smooth',lvl:8,style:'counter',look:{skin:'#6b3f26',hairStyle:1,hairCol:'#111',trunks:'#7a3ac0',trim:'#fff',gloves:'#7a3ac0',shoes:'#fff',build:.5}},
  snake:{name:'Sam Okoro',nick:'The Snake',lvl:9,style:'counter',look:{skin:'#4a2a1a',hairStyle:2,hairCol:'#111',trunks:'#1f9a4a',trim:'#111',gloves:'#111',shoes:'#1f9a4a',build:.5}},
  kenji:{name:'Kenji Mori',nick:'Lightning',lvl:10,style:'speed',look:{skin:'#f6d2b4',hairStyle:4,hairCol:'#111',trunks:'#f4f1ea',trim:'#d1262e',gloves:'#f4f1ea',shoes:'#d1262e',build:.4}},
  dante2:{name:'Dante Cruz',nick:'Diamond',lvl:11,style:'boxer',rival:true,look:{skin:'#e8b48e',hairStyle:3,hairCol:'#1a120c',trunks:'#111111',trim:'#c0d8ff',gloves:'#c0d8ff',shoes:'#111',build:.6}},
  wall:{name:'Pierre Laval',nick:'The Wall',lvl:12,style:'tank',look:{skin:'#f6d2b4',hairStyle:0,hairCol:'#4a2c18',trunks:'#2a5fd0',trim:'#fff',gloves:'#fff',shoes:'#2a5fd0',beard:true,build:.8}},
  hector:{name:'Hector Navarro',nick:'El Toro',lvl:13,style:'brawler',look:{skin:'#c98b5e',hairStyle:2,hairCol:'#1a120c',trunks:'#d1262e',trim:'#f0a430',gloves:'#d1262e',shoes:'#f0a430',beard:true,build:.85}},
  bruno:{name:'Bruno Stahl',nick:'Iron',lvl:14,style:'boxer',look:{skin:'#f6d2b4',hairStyle:1,hairCol:'#d8b058',trunks:'#6a6a6a',trim:'#111',gloves:'#6a6a6a',shoes:'#111',build:.8}},
  akande:{name:'Lucky Akande',nick:'Showtime',lvl:15,style:'speed',look:{skin:'#4a2a1a',hairStyle:3,hairCol:'#d8b058',trunks:'#f0a430',trim:'#7a3ac0',gloves:'#f0a430',shoes:'#fff',build:.7}},
  dante3:{name:'Dante Cruz',nick:'Diamond',lvl:16,style:'counter',rival:true,look:{skin:'#e8b48e',hairStyle:3,hairCol:'#1a120c',trunks:'#111111',trim:'#c0d8ff',gloves:'#c0d8ff',shoes:'#111',build:.8}},
  kane:{name:'Viktor Kane',nick:'The Titan',lvl:17,style:'tank',champ:true,look:{skin:'#f6d2b4',hairStyle:1,hairCol:'#d8b058',trunks:'#111111',trim:'#f0a430',gloves:'#f0a430',shoes:'#111',beard:true,build:1}}};
const STYLE_INFO={brawler:'Hits hard but is slow. Block or dodge the big swings.',boxer:'Balanced and blocks a lot. Mix head and body.',speed:'Very fast jabs. Block, then punish.',counter:'Dodges and counters. Be patient, use feints (jab first).',tank:'Tough as a wall. Body shots tire him out.'};

// tournaments: 3 fights each, one per evening
const TOURS=[
  {id:'city',name:'City Cup',rank:500,req:16,fee:10,fights:['carlos','bricks','flash'],prize:[30,50,150],arena:0,rounds:3},
  {id:'regional',name:'Regional Championship',rank:200,req:30,fee:30,fights:['dante','hammer','tyrell'],prize:[60,100,300],arena:1,rounds:3},
  {id:'national',name:'National Championship',rank:50,req:44,fee:60,fights:['snake','kenji','dante2'],prize:[150,250,700],arena:2,rounds:3},
  {id:'continental',name:'Continental Title',rank:10,req:58,fee:100,fights:['wall','hector','bruno'],prize:[300,500,1200],arena:3,rounds:4},
  {id:'world',name:'World Championship',rank:1,req:72,fee:0,fights:['akande','dante3','kane'],prize:[500,1000,3000],arena:4,rounds:5}];
const ARENAS=['Community Hall','Regional Arena','National Stadium','Continental Dome','World Title Palace'];
const STREET=['tony','ricky','moe'];

// the family: the goal is to help them 100%
const FAMILY_GOALS=[
  {id:'roof',name:'Fix the leaky roof',cost:60,pct:8,say:'No more buckets when it rains!'},
  {id:'books',name:'School books & backpacks',cost:80,pct:8,say:'Bia and Tito are so proud of their new backpacks.'},
  {id:'beds',name:'New beds for Bia & Tito',cost:110,pct:8,say:'The kids sleep like little angels now.'},
  {id:'fridge',name:'A fridge that works',cost:140,pct:8,say:'Food stays fresh: meals at home fill you up more.'},
  {id:'sewing',name:'A sewing machine for Mom',cost:220,pct:10,say:'Mom can sew clothes to sell. She only needs one job now!'},
  {id:'bikes',name:'Bikes for the kids',cost:180,pct:8,say:'Bia and Tito race around the block, laughing.'},
  {id:'house',name:'A NEW HOUSE for the family',cost:2500,pct:30,say:'A real home, with a garden. Mom cries happy tears.'}];
// the last 20%: time together (10) and weeks of bills paid (10)
const BILL=30,BILL_DAYS=7;

// the market
const SHOP=[
  {id:'groceries',name:'Groceries (3 meals)',cost:12,desc:'Eat at home to fill your food bar.'},
  {id:'shake',name:'Protein shake',cost:7,desc:'+25 energy right now. Max 2 a day.'},
  {id:'flowers',name:'Flowers',cost:10,desc:'A gift for someone special.'},
  {id:'toy',name:'Toys for the kids',cost:15,desc:'Bia and Tito will love you (family time +1).'},
  {id:'gloves1',name:'Leather gloves',cost:70,desc:'+8% punch damage.',gear:'gloves',lvl:1,col:'#8a2a1a'},
  {id:'gloves2',name:'Pro gloves',cost:260,desc:'+16% punch damage.',gear:'gloves',lvl:2,col:'#f0a430',need:'gloves1'},
  {id:'shoes1',name:'Boxing boots',cost:60,desc:'Faster dodges and +10% training gains for Speed.',gear:'shoes',lvl:1,col:'#f4f1ea'},
  {id:'rope1',name:'Pro jump rope',cost:40,desc:'A lighter rope that spins faster. +15% gains on the jump rope.',gear:'rope',lvl:1}];
const DAY_PARTS=['Morning','Afternoon','Evening','Night'];
