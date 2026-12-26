// ===================== ZOOM: pinch, wheel or buttons to come closer, drag to look around =====================
// ZOOM.k = how much closer than the whole-board view, x/z = where on the board we look. Captures use their own camera
// (CAM.act) and the zoom comes back after them; ZOOM.away shows the whole board while a move happens out of sight.
const ZOOM={k:1,x:0,z:0,max:3.2,away:false};
function applyZoom(v,dir,d){if(ZOOM.away||ZOOM.k<=1)return v;const p=V3(ZOOM.x,0,ZOOM.z);v.look.multiplyScalar(1/ZOOM.k).add(p);v.pos.copy(v.look).addScaledVector(dir,d/ZOOM.k);return v}
function clampZoom(){ZOOM.k=clamp(ZOOM.k,1,ZOOM.max);const m=4.6*(1-1/ZOOM.k);ZOOM.x=clamp(ZOOM.x,-m,m);ZOOM.z=clamp(ZOOM.z,-m,m)}
// the spot on the board under a point of the screen, for the camera we are heading to
const _zc=new THREE.PerspectiveCamera(),_zr=new THREE.Raycaster(),_zp=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function boardPoint(sx,sy){const v=boardView();_zc.fov=camera.fov;_zc.aspect=camera.aspect;_zc.updateProjectionMatrix();_zc.position.copy(v.pos);_zc.lookAt(v.look);_zc.updateMatrixWorld();
  _zr.setFromCamera(new THREE.Vector2(sx/innerWidth*2-1,1-sy/innerHeight*2),_zc);const p=V3();return _zr.ray.intersectPlane(_zp,p)&&p.length()<14?p:null}
// zoom to k while the board spot g stays under the screen point sx, sy
function zoomTo(k,sx,sy,g,snap){g=g||boardPoint(sx,sy);ZOOM.k=k;clampZoom();for(let i=0;i<2&&g;i++){const n=boardPoint(sx,sy);if(!n)break;ZOOM.x+=g.x-n.x;ZOOM.z+=g.z-n.z}clampZoom();showZoom(snap)}
function showZoom(snap){camToBoard(snap);CAM.k=snap?CAM.k:7;const z=ZOOM.k>1.02;document.body.classList.toggle('zoomed',z)}
function resetZoom(){ZOOM.k=1;ZOOM.x=ZOOM.z=0;ZOOM.away=false;document.body.classList.remove('zoomed')}
function squaresInView(sqs){const v=boardView();_zc.fov=camera.fov;_zc.aspect=camera.aspect;_zc.updateProjectionMatrix();_zc.position.copy(v.pos);_zc.lookAt(v.look);_zc.updateMatrixWorld();
  return sqs.every(s=>{const p=sqPos(s).setY(0.4).project(_zc);return Math.abs(p.x)<0.92&&p.y<0.8&&p.y>-0.92})}

// tap(e) is a press without a drag; ok() says whether the board camera may be moved now
function bindZoom(el,tap,ok){const pts=new Map();let st=null,moved=false,multi=false,down=null;
  const mid=()=>{const a=[...pts.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.max(20,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))}:{x:a[0].x,y:a[0].y,d:0}};
  const grab=()=>{if(!pts.size){st=null;return}const m=mid();st={g:boardPoint(m.x,m.y),d:m.d,k:ZOOM.k}};
  el.addEventListener('pointerdown',e=>{if(e.button>0)return;try{el.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){moved=multi=false;down={clientX:e.clientX,clientY:e.clientY}}else multi=true;if(ok())grab()});
  el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
    if(!moved&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>(e.pointerType==='mouse'?6:12)){moved=true;if(ok())grab()}
    if(!ok()){st=null;return}if(!st)grab();if(multi&&pts.size>1){const m=mid();zoomTo(st.k*m.d/st.d,m.x,m.y,st.g,true)}else if(moved&&!multi&&ZOOM.k>1)zoomTo(ZOOM.k,p.x,p.y,st.g,true)});
  const up=e=>{if(!pts.delete(e.pointerId))return;if(!pts.size&&!multi&&e.type==='pointerup'&&(!moved||ZOOM.k<=1&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<28))tap(down);if(pts.size&&ok())grab();if(ZOOM.k<1.06&&ZOOM.k>1){resetZoom();camToBoard()}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();if(ok())zoomTo(ZOOM.k*Math.exp(-clamp(e.deltaY,-120,120)*(e.ctrlKey?0.01:0.0022)),e.clientX,e.clientY)},{passive:false});
  const step=f=>{if(ok())zoomTo(ZOOM.k*f<1.1?1:ZOOM.k*f,innerWidth/2,innerHeight/2)};
  $('zIn').onclick=()=>step(1.5);$('zOut').onclick=()=>step(1/1.5);$('zAll').onclick=()=>{if(ok()){resetZoom();camToBoard();CAM.k=6}};
  addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT')return;if(e.key==='+'||e.key==='=')step(1.5);else if(e.key==='-')step(1/1.5);else if(e.key==='0')$('zAll').click()})}
