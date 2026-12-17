// ===================== CHESS RULES + COMPUTER PLAYER =====================
// Self-contained (no outside references) so the same code also runs in the Web Worker that thinks for the computer.
// Board: 0x88. Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; white > 0, black < 0.
function engineFactory(){
  const P=1,N=2,B=3,R=4,Q=5,K=6;
  const VAL=[0,100,320,330,500,900,20000];
  const NDIR=[-33,-31,-18,-14,14,18,31,33],BDIR=[-17,-15,15,17],RDIR=[-16,-1,1,16],KDIR=[-17,-16,-15,-1,1,15,16,17];
  // piece-square tables (white's view, index rank 7..0 rows from a8): simplified evaluation function
  const PST={
    1:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
    2:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    3:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    4:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    5:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    6:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
    7:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]
  };
  const pstIdx=(sq,white)=>{const f=sq&7,r=sq>>4;return white?(7-r)*8+f:r*8+f};
  // zobrist keys (two 32-bit halves)
  let seed=0x9e3779b9;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  const ZL=new Uint32Array(13*128),ZH=new Uint32Array(13*128);for(let i=0;i<ZL.length;i++){ZL[i]=rnd();ZH[i]=rnd()}
  const ZSL=rnd(),ZSH=rnd(),ZCL=new Uint32Array(16),ZCH=new Uint32Array(16),ZEL=new Uint32Array(8),ZEH=new Uint32Array(8);
  for(let i=0;i<16;i++){ZCL[i]=rnd();ZCH[i]=rnd()}for(let i=0;i<8;i++){ZEL[i]=rnd();ZEH[i]=rnd()}
  const zi=(p,sq)=>(p+6)*128+sq;

  const bd=new Int8Array(128);let side=1,castle=0,ep=-1,half=0,full=1,kpos=[0,0],hl=0,hh=0;
  const hist=[];// undo records
  const CASTLE_MASK=new Uint8Array(128).fill(15);
  CASTLE_MASK[0x04]=~3&15;CASTLE_MASK[0x00]=~2&15;CASTLE_MASK[0x07]=~1&15;
  CASTLE_MASK[0x74]=~12&15;CASTLE_MASK[0x70]=~8&15;CASTLE_MASK[0x77]=~4&15;
  // board index: rank r (0 = white's first rank) * 16 + file f
  const sqName=sq=>'abcdefgh'[sq&7]+((sq>>4)+1);
  const nameSq=s=>(s.charCodeAt(1)-49)*16+(s.charCodeAt(0)-97);

  function rehash(){hl=0;hh=0;for(let sq=0;sq<128;sq++){if(sq&0x88)continue;const p=bd[sq];if(p){hl^=ZL[zi(p,sq)];hh^=ZH[zi(p,sq)]}}
    if(side<0){hl^=ZSL;hh^=ZSH}hl^=ZCL[castle];hh^=ZCH[castle];if(ep>=0){hl^=ZEL[ep&7];hh^=ZEH[ep&7]}hl>>>=0;hh>>>=0}
  function load(fen){
    fen=fen||'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    bd.fill(0);hist.length=0;const [pos,s,c,e,h,f]=fen.trim().split(/\s+/);let r=7,fl=0;
    for(const ch of pos){if(ch==='/'){r--;fl=0;continue}if(ch>='1'&&ch<='8'){fl+=+ch;continue}
      const t='pnbrqk'.indexOf(ch.toLowerCase())+1;const p=ch===ch.toUpperCase()?t:-t;const sq=r*16+fl;bd[sq]=p;if(t===K)kpos[p>0?0:1]=sq;fl++}
    side=s==='b'?-1:1;castle=0;if(c&&c!=='-'){if(c.includes('K'))castle|=1;if(c.includes('Q'))castle|=2;if(c.includes('k'))castle|=4;if(c.includes('q'))castle|=8}
    ep=e&&e!=='-'?nameSq(e):-1;half=+(h||0);full=+(f||1);rehash();
  }
  function fen(){let s='';for(let r=7;r>=0;r--){let e=0;for(let f=0;f<8;f++){const p=bd[r*16+f];if(!p){e++;continue}if(e){s+=e;e=0}const ch=' pnbrqk'[Math.abs(p)];s+=p>0?ch.toUpperCase():ch}if(e)s+=e;if(r)s+='/'}
    let c=(castle&1?'K':'')+(castle&2?'Q':'')+(castle&4?'k':'')+(castle&8?'q':'');
    return `${s} ${side>0?'w':'b'} ${c||'-'} ${ep>=0?sqName(ep):'-'} ${half} ${full}`}

  function attacked(sq,by){ // is square attacked by colour `by`
    // pawns
    const pd=by>0?-16:16;for(const d of [pd-1,pd+1]){const s=sq+d;if(!(s&0x88)&&bd[s]===by*P)return true}
    for(const d of NDIR){const s=sq+d;if(!(s&0x88)&&bd[s]===by*N)return true}
    for(const d of KDIR){const s=sq+d;if(!(s&0x88)&&bd[s]===by*K)return true}
    for(const d of BDIR){let s=sq+d;while(!(s&0x88)){const p=bd[s];if(p){if(p===by*B||p===by*Q)return true;break}s+=d}}
    for(const d of RDIR){let s=sq+d;while(!(s&0x88)){const p=bd[s];if(p){if(p===by*R||p===by*Q)return true;break}s+=d}}
    return false}
  const inCheck=(c=side)=>attacked(kpos[c>0?0:1],-c);

  // move int: from | to<<7 | promo<<14 | flag<<17 ; flags 1 = double push, 2 = en passant, 4 = castle
  const mv=(f,t,pr=0,fl=0)=>f|(t<<7)|(pr<<14)|(fl<<17);
  const mFrom=m=>m&127,mTo=m=>(m>>7)&127,mPro=m=>(m>>14)&7,mFl=m=>(m>>17)&7;
  function gen(out,capsOnly){
    const us=side;for(let sq=0;sq<128;sq++){if(sq&0x88){sq+=7;continue}const p=bd[sq];if(!p||(p>0)!==(us>0))continue;const t=Math.abs(p);
      if(t===P){const fw=us*16,start=us>0?1:6,last=us>0?6:1,r=sq>>4;const one=sq+fw;
        if(!capsOnly&&!(one&0x88)&&!bd[one]){if(r===last){for(const pr of [Q,R,B,N])out.push(mv(sq,one,pr))}else{out.push(mv(sq,one));const two=one+fw;if(r===start&&!bd[two])out.push(mv(sq,two,0,1))}}
        else if(capsOnly&&r===last&&!(one&0x88)&&!bd[one])out.push(mv(sq,one,Q));
        for(const d of [fw-1,fw+1]){const s=sq+d;if(s&0x88)continue;if(bd[s]&&(bd[s]>0)!==(us>0)){if(r===last){for(const pr of (capsOnly?[Q]:[Q,R,B,N]))out.push(mv(sq,s,pr))}else out.push(mv(sq,s))}else if(s===ep)out.push(mv(sq,s,0,2))}
      }else if(t===N||t===K){for(const d of (t===N?NDIR:KDIR)){const s=sq+d;if(s&0x88)continue;const q=bd[s];if(q&&(q>0)===(us>0))continue;if(capsOnly&&!q)continue;out.push(mv(sq,s))}
        if(t===K&&!capsOnly){const home=us>0?0x04:0x74;if(sq===home&&!attacked(sq,-us)){
          if(castle&(us>0?1:4)&&!bd[sq+1]&&!bd[sq+2]&&bd[sq+3]===us*R&&!attacked(sq+1,-us)&&!attacked(sq+2,-us))out.push(mv(sq,sq+2,0,4));
          if(castle&(us>0?2:8)&&!bd[sq-1]&&!bd[sq-2]&&!bd[sq-3]&&bd[sq-4]===us*R&&!attacked(sq-1,-us)&&!attacked(sq-2,-us))out.push(mv(sq,sq-2,0,4))}}
      }else{const dirs=t===B?BDIR:t===R?RDIR:KDIR;for(const d of dirs){let s=sq+d;while(!(s&0x88)){const q=bd[s];if(q){if((q>0)!==(us>0))out.push(mv(sq,s));break}if(!capsOnly)out.push(mv(sq,s));s+=d}}}
    }
    return out}
  function hx(p,sq){const i=zi(p,sq);hl^=ZL[i];hh^=ZH[i]}
  function make(m){
    const f=mFrom(m),t=mTo(m),pr=mPro(m),fl=mFl(m),p=bd[f];let cap=bd[t],capSq=t;
    if(fl===2){capSq=t-side*16;cap=bd[capSq]}
    hist.push({m,cap,castle,ep,half,hl,hh,kp0:kpos[0],kp1:kpos[1]});
    hl^=ZCL[castle];hh^=ZCH[castle];if(ep>=0){hl^=ZEL[ep&7];hh^=ZEH[ep&7]}
    if(cap){hx(cap,capSq);bd[capSq]=0}
    hx(p,f);bd[f]=0;const np=pr?side*pr:p;bd[t]=np;hx(np,t);
    if(Math.abs(p)===K){kpos[side>0?0:1]=t;if(fl===4){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;const rk=bd[rf];hx(rk,rf);bd[rf]=0;bd[rt]=rk;hx(rk,rt)}}
    castle&=CASTLE_MASK[f]&CASTLE_MASK[t];
    ep=fl===1?(f+t)>>1:-1;
    half=(cap||Math.abs(p)===P)?0:half+1;if(side<0)full++;
    side=-side;hl^=ZSL;hh^=ZSH;hl^=ZCL[castle];hh^=ZCH[castle];if(ep>=0){hl^=ZEL[ep&7];hh^=ZEH[ep&7]}hl>>>=0;hh>>>=0;
  }
  function unmake(){
    const u=hist.pop();const m=u.m,f=mFrom(m),t=mTo(m),pr=mPro(m),fl=mFl(m);side=-side;if(side<0)full--;
    const np=bd[t];bd[f]=pr?side*P:np;bd[t]=0;
    if(fl===2)bd[t-side*16]=u.cap;else bd[t]=u.cap;
    if(fl===4){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;bd[rf]=bd[rt];bd[rt]=0}
    castle=u.castle;ep=u.ep;half=u.half;hl=u.hl;hh=u.hh;kpos[0]=u.kp0;kpos[1]=u.kp1;
  }
  function legal(){const out=[],ps=gen([],false);for(const m of ps){make(m);if(!inCheck(-side))out.push(m);unmake()}return out}
  function repetitions(){let n=0;for(let i=hist.length-1,k=0;i>=0&&k<=half;i--,k++){const u=hist[i];if(u.hl===hl&&u.hh===hh)n++}return n}
  function insufficient(){let minors=0,bishSq=[];for(let sq=0;sq<128;sq++){if(sq&0x88)continue;const t=Math.abs(bd[sq]);if(!t||t===K)continue;if(t===P||t===R||t===Q)return false;minors++;if(t===B)bishSq.push(((sq>>4)+(sq&7))&1)}
    if(minors<=1)return true;if(minors===bishSq.length&&bishSq.every(c=>c===bishSq[0]))return true;return false}
  function status(){const l=legal();if(!l.length)return inCheck()?'checkmate':'stalemate';if(half>=100)return 'fifty';if(repetitions()>=2)return 'repetition';if(insufficient())return 'material';return 'play'}

  function san(m,all){const f=mFrom(m),t=mTo(m),p=Math.abs(bd[f]),fl=mFl(m),pr=mPro(m);let s;
    if(fl===4)s=t>f?'O-O':'O-O-O';else{const cap=bd[t]||fl===2;
      if(p===P)s=(cap?'abcdefgh'[f&7]+'x':'')+sqName(t)+(pr?'='+' PNBRQK'[pr]:'');
      else{const others=all.filter(o=>o!==m&&mTo(o)===t&&Math.abs(bd[mFrom(o)])===p);let dis='';
        if(others.length){if(others.every(o=>(mFrom(o)&7)!==(f&7)))dis='abcdefgh'[f&7];else if(others.every(o=>(mFrom(o)>>4)!==(f>>4)))dis=''+((f>>4)+1);else dis=sqName(f)}
        s=' PNBRQK'[p]+dis+(cap?'x':'')+sqName(t)}}
    make(m);const st=status();if(st==='checkmate')s+='#';else if(inCheck())s+='+';unmake();return s}

  // ---------- evaluation ----------
  function evaluate(){let mg=0,phase=0,bishops=[0,0];
    for(let sq=0;sq<128;sq++){if(sq&0x88){sq+=7;continue}const p=bd[sq];if(!p)continue;const t=Math.abs(p),w=p>0;let v=VAL[t];
      if(t===K)continue;if(t===N||t===B)phase+=1;else if(t===R)phase+=2;else if(t===Q)phase+=4;if(t===B)bishops[w?0:1]++;
      v+=PST[t][pstIdx(sq,w)];mg+=w?v:-v}
    // king: blend middlegame and endgame tables
    const e=Math.min(1,phase/24);for(const [i,c] of [[0,1],[1,-1]]){const sq=kpos[i],ix=pstIdx(sq,c>0);mg+=c*(PST[6][ix]*e+PST[7][ix]*(1-e))}
    if(bishops[0]>=2)mg+=30;if(bishops[1]>=2)mg-=30;
    return mg*side}

  // ---------- search ----------
  const TTN=1<<20,ttKey=new Uint32Array(TTN),ttMove=new Int32Array(TTN),ttVal=new Int32Array(TTN),ttDepth=new Int8Array(TTN),ttFlag=new Uint8Array(TTN);
  let nodes=0,stopAt=0,stopped=false,killers=[],histH=new Int32Array(128*128);
  const MATE=100000;
  function orderScore(m,tt,ply){if(m===tt)return 1e7;const t=mTo(m),f=mFrom(m),c=bd[t];if(c||mFl(m)===2)return 1e6+VAL[Math.abs(c)||1]*10-VAL[Math.abs(bd[f])]/10;if(mPro(m))return 9e5;
    const k=killers[ply];if(k&&(k[0]===m||k[1]===m))return 8e5;return histH[f*128+t]}
  function sortMoves(ms,tt,ply){const sc=ms.map(m=>orderScore(m,tt,ply));const idx=ms.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]);return idx.map(i=>ms[i])}
  function quiesce(a,b,ply){nodes++;if((nodes&2047)===0&&Date.now()>stopAt)stopped=true;if(stopped)return 0;
    const sp=evaluate();if(sp>=b)return sp;if(sp>a)a=sp;if(ply>40)return sp;
    const ms=sortMoves(gen([],true),0,ply);
    for(const m of ms){make(m);if(inCheck(-side)){unmake();continue}const v=-quiesce(-b,-a,ply+1);unmake();if(stopped)return 0;if(v>=b)return v;if(v>a)a=v}
    return a}
  function search(d,a,b,ply,noise){
    if(ply>0&&(half>=100||repetitions()>=1))return 0;
    const chk=inCheck();if(chk)d++;
    if(d<=0)return quiesce(a,b,ply);
    nodes++;if((nodes&2047)===0&&Date.now()>stopAt)stopped=true;if(stopped)return 0;
    const ix=hl&(TTN-1);let ttm=0;
    if(ttKey[ix]===hh){ttm=ttMove[ix];if(ply>0&&ttDepth[ix]>=d){const v=ttVal[ix],fl=ttFlag[ix];if(fl===0)return v;if(fl===1&&v>=b)return v;if(fl===2&&v<=a)return v}}
    const ms=sortMoves(gen([],false),ttm,ply);let best=-MATE*2,bm=0,legalN=0;const a0=a;
    for(const m of ms){make(m);if(inCheck(-side)){unmake();continue}legalN++;
      let v=-search(d-1,-b,-a,ply+1,0);
      if(ply===0&&noise)v+=Math.round((Math.random()*2-1)*noise);
      unmake();if(stopped)return 0;
      if(v>best){best=v;bm=m}if(v>a)a=v;
      if(a>=b){if(!bd[mTo(m)]){const k=killers[ply]||(killers[ply]=[0,0]);if(k[0]!==m){k[1]=k[0];k[0]=m}histH[mFrom(m)*128+mTo(m)]+=d*d}break}}
    if(!legalN)return chk?-MATE+ply:0;
    ttKey[ix]=hh;ttMove[ix]=bm;ttVal[ix]=best;ttDepth[ix]=d;ttFlag[ix]=best>=b?1:best<=a0?2:0;
    if(ply===0)rootBest=bm;
    return best}
  let rootBest=0;
  // level: {depth, time (ms), noise (centipawns of randomness at the root)}
  function think(o){const legalMs=legal();if(!legalMs.length)return {move:0};
    if(o.randomChance&&Math.random()<o.randomChance){return {move:legalMs[Math.floor(Math.random()*legalMs.length)],depth:0,random:true}}
    killers=[];histH.fill(0);stopAt=Date.now()+(o.time||1e9);stopped=false;nodes=0;let best=legalMs[0],bestV=0,depth=0;
    for(let d=1;d<=(o.depth||64);d++){rootBest=0;const v=search(d,-MATE*2,MATE*2,0,o.noise||0);if(stopped&&d>1)break;if(rootBest){best=rootBest;bestV=v;depth=d}if(Math.abs(v)>MATE-100)break;if(Date.now()>stopAt)break}
    return {move:best,score:bestV,depth,nodes}}
  function perft(d){if(!d)return 1;let n=0;for(const m of gen([],false)){make(m);if(!inCheck(-side))n+=perft(d-1);unmake()}return n}

  return {load,fen,legal,make,unmake,status,inCheck,san,think,perft,attacked,sqName,nameSq,mFrom,mTo,mPro,mFl,
    board:()=>bd,side:()=>side,piece:sq=>bd[sq],kingSq:c=>kpos[c>0?0:1],ply:()=>hist.length,
    moveInfo(m){const f=mFrom(m),t=mTo(m),fl=mFl(m);const capSq=fl===2?t-side*16:t;const rook=fl===4?{from:t>f?f+3:f-4,to:t>f?f+1:f-1}:null;
      return {from:f,to:t,promo:mPro(m),flags:fl,piece:bd[f],captured:bd[capSq],capSq,rook}}};
}
