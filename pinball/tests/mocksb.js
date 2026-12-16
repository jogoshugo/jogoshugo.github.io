// in-memory stand-in for the Supabase REST endpoint the scores module calls
(()=>{const rows=[];let n=0;
 window.ARCADE_CONFIG={supabaseUrl:'https://mock.supabase.test',supabaseKey:'sb_publishable_test'};
 Object.defineProperty(window,'ARCADE_CONFIG',{value:window.ARCADE_CONFIG,writable:false});
 const real=window.fetch.bind(window);window.__sbCalls=[];
 window.fetch=async(u,opt={})=>{u=String(u);if(!u.startsWith('https://mock.supabase.test/'))return real(u,opt);
   window.__sbCalls.push([opt.method||'GET',u,opt.headers&&opt.headers.apikey]);
   const q=new URL(u);const J=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{'content-type':'application/json'}});
   if((opt.method||'GET')==='POST'){const b=JSON.parse(opt.body);if(!b.name||b.name.length>14||!(b.score>0))return J({message:'check'},400);
     const r={id:++n,game_id:b.game_id,name:b.name,score:b.score,created_at:new Date().toISOString()};rows.push(r);return J([r],201)}
   const tid=(q.searchParams.get('game_id')||'').replace('eq.','');const lim=+q.searchParams.get('limit')||1000;
   return J(rows.filter(r=>r.game_id===tid).sort((a,b)=>b.score-a.score).slice(0,lim))};
 window.__sbRows=rows;})();
