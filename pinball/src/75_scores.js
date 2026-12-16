// ===================== TOP 10 SCORES =====================
// Shared Top 10 kept in a Supabase table (same list on every device), configured in config.js at the site root.
// Falls back to this browser's local storage when no shared board is configured or it can't be reached.
const GAME_ID='pinball-puppet-theatre';
const SC={list:[],cfg:null,mode:'loading',local:false,lastId:null,note:''};
const LOCAL_KEY='puppetTheatreTop10',NAME_KEY='puppetLastName';
function cleanEntry(id,d){if(!d)return null;const score=Number(d.score);if(!Number.isFinite(score)||score<=0)return null;
  const name=String(d.name||'?').slice(0,14);const date=typeof d.date==='string'?d.date.slice(0,10):'';return {id:String(id),name,score:Math.floor(score),date}}
function sortTop(a){return a.filter(Boolean).sort((x,y)=>y.score-x.score).slice(0,10)}
function localLoad(){try{return sortTop((JSON.parse(localStorage.getItem(LOCAL_KEY)||'[]')||[]).map((d,i)=>cleanEntry(d.id||('l'+i),d)))}catch(e){return []}}
function localSave(list){try{localStorage.setItem(LOCAL_KEY,JSON.stringify(list))}catch(e){}}
function dateStr(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function todayStr(){return dateStr(new Date())}
function setTop(list){SC.list=list;G.high=list.length?list[0].score:0;renderBoard()}
function qualifies(score){return score>0&&(SC.list.length<10||score>SC.list[SC.list.length-1].score)}
function rankOf(score){return SC.list.filter(e=>e.score>=score).length+1}

// ---------- shared board (Supabase REST) ----------
function sbConfig(){const c=window.ARCADE_CONFIG||{};const url=String(c.supabaseUrl||'').replace(/\/+$/,''),key=String(c.supabaseKey||'');return url&&key?{url,key}:null}
async function sbFetch(path,opt={}){
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),10000);
  try{const r=await fetch(SC.cfg.url+'/rest/v1/'+path,{...opt,signal:ctl.signal,headers:{apikey:SC.cfg.key,'Content-Type':'application/json',...(opt.headers||{})}});
    if(!r.ok)throw new Error('HTTP '+r.status);return r.status===204?null:await r.json()}finally{clearTimeout(t)}}
const sbRow=r=>cleanEntry(r.id,{name:r.name,score:r.score,date:r.created_at?dateStr(new Date(r.created_at)):''});
async function scoresRefresh(){
  if(!SC.cfg)return;
  try{const rows=await sbFetch(`scores?select=id,name,score,created_at&game_id=eq.${GAME_ID}&order=score.desc,created_at.asc&limit=10`);
    SC.mode='db';SC.local=false;SC.note='';setTop(sortTop(rows.map(sbRow)))}
  catch(e){if(SC.mode!=='db'){SC.mode='local';SC.local=true;SC.note='Shared scores can’t be reached right now.';setTop(localLoad())}}
}
async function scoresInit(){
  setTop(localLoad());SC.cfg=sbConfig();
  if(!SC.cfg){SC.mode='local';SC.local=true;renderBoard();return}
  SC.mode='loading';renderBoard();await scoresRefresh();
  // keep the board fresh while nobody is playing
  setInterval(()=>{if(G.mode!=='play'&&!document.hidden)scoresRefresh()},60000);
}
async function saveScore(name,score){
  const entry={name:name.slice(0,14),score:Math.floor(score),date:todayStr()};
  if(SC.cfg){
    try{const rows=await sbFetch('scores',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({game_id:GAME_ID,name:entry.name,score:entry.score})});
      SC.lastId=rows&&rows[0]?String(rows[0].id):null;await scoresRefresh();return true}
    catch(e){/* fall through to local */}
  }
  const id='l'+Date.now();SC.lastId=id;const list=sortTop([...localLoad(),cleanEntry(id,entry)]);localSave(list);
  if(SC.cfg){SC.note='Couldn’t reach the shared scores: saved in this browser only.';SC.local=true;SC.mode='local'}
  setTop(list);return true;
}

// ---------- the table ----------
function renderBoard(){
  const body=document.getElementById('boardRows');if(!body)return;body.textContent='';
  const fmt=d=>d?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(2,4):'';
  for(let i=0;i<10;i++){const e=SC.list[i];const tr=document.createElement('tr');if(e&&e.id===SC.lastId)tr.className='me';
    const td=t=>{const c=document.createElement('td');c.textContent=t;tr.appendChild(c)};
    td(String(i+1));td(e?e.name:'—');td(e?e.score.toLocaleString():'');td(e?fmt(e.date):'');body.appendChild(tr)}
  const st=document.getElementById('boardNote');
  if(st)st.textContent=SC.note||(SC.mode==='loading'?'Loading scores…':(SC.local?'Saved in this browser only.':''));
  const hs=document.getElementById('hs');if(hs)hs.textContent='';
}

// ---------- name entry after a top-10 game ----------
function askName(score,done){
  const box=document.getElementById('nameEntry'),inp=document.getElementById('nameInput');
  document.getElementById('nameScore').textContent=score.toLocaleString();
  document.getElementById('nameRank').textContent=`#${rankOf(score)} of the Top 10`;
  try{inp.value=localStorage.getItem(NAME_KEY)||''}catch(e){inp.value=''}
  box.classList.add('open');setTimeout(()=>{inp.focus();inp.select()},50);
  const finish=async save=>{
    const name=inp.value.trim().replace(/\s+/g,' ');
    if(save&&!name){inp.focus();inp.classList.add('bad');return}
    cleanup();if(save){try{localStorage.setItem(NAME_KEY,name)}catch(e){};document.getElementById('nameSave').disabled=true;await saveScore(name,score);document.getElementById('nameSave').disabled=false}
    box.classList.remove('open');done(save)};
  const onKey=e=>{if(e.key==='Enter'){e.preventDefault();finish(true)}else if(e.key==='Escape'){e.preventDefault();finish(false)}};
  const onSave=()=>finish(true),onSkip=()=>finish(false),onInput=()=>inp.classList.remove('bad');
  inp.addEventListener('keydown',onKey);inp.addEventListener('input',onInput);
  document.getElementById('nameSave').addEventListener('click',onSave);document.getElementById('nameSkip').addEventListener('click',onSkip);
  function cleanup(){inp.removeEventListener('keydown',onKey);inp.removeEventListener('input',onInput);document.getElementById('nameSave').removeEventListener('click',onSave);document.getElementById('nameSkip').removeEventListener('click',onSkip)}
}
