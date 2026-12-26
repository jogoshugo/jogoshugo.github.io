// Cover picture for the games page: node chess/tests/shot.cjs chess/tests/cover.js 1200 750 -> shots/cov0.jpg = chess/cover.jpg
(async()=>{const pc=window.__pc,out={};pc.manual=true;let r=7;Math.random=()=>{r=r*16807%2147483647;return r/2147483647};
pc.newGame({mode:'pvp',turnBoard:false,replay:[]});for(let i=0;i<40;i++){pc.step(1);await new Promise(r=>setTimeout(r,0))}
// a staged stand-off: white at the left front, black at the right, the rest of both armies behind
const W=pc.PIECES().filter(P=>P.white),B=pc.PIECES().filter(P=>!P.white),t=(l,n,k=0)=>l.filter(P=>P.type===n)[k];
const pose=[[t(W,6),-.55,.55,.75],[t(B,2),.6,.45,-1.0],[t(W,1),.05,1.25,.9],[t(B,5),1.45,-.5,-.75],[t(W,2),-1.6,-.35,.9],[t(B,3),.55,-1.5,-.5],[t(W,4),-2.5,-1.5,.9],[t(B,4),2.5,-1.6,-.8],[t(W,5),-1.3,-1.6,.8],[t(B,1),1.55,.95,-.9],[t(B,6),1.5,-2.5,-.5],[t(W,3),-.4,-2.5,.3]];
const keep=new Set(pose.map(p=>p[0]));for(const P of pc.PIECES())P.root.visible=keep.has(P);
for(const [P,x,z,y] of pose){P.busy=true;P.root.position.set(x,0,z);P.root.rotation.y=y}
t(W,6).armR.rotation.x=-1.3;t(W,1).armR.rotation.x=-2.6;
pc.setExpr(t(W,6),'angry');pc.setExpr(t(B,2),'shock');for(let i=0;i<14;i++)pc.step(1);
const cams=[[[0.1,1.05,4.3],[0.05,0.62,0],34]];
let i=0;for(const [p,l,f] of cams){pc.camera.position.set(...p);pc.camera.lookAt(...l);pc.camera.fov=f;pc.camera.updateProjectionMatrix();pc.camera.updateMatrixWorld();pc.render();out['cov'+i++]=document.getElementById('c').toDataURL('image/jpeg',0.93)}
return out})()
