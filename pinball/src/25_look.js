// ===================== ROOM, MIRROR AND STEEL BALL (shared by both tables) =====================
// ---- small helpers for the rooms ----
function softSpot(){const c=mkCanvas(128,128),g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.35,'rgba(255,255,255,0.85)');r.addColorStop(0.7,'rgba(255,255,255,0.2)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
// The room around the table is a little scene of its own, drawn once at start-up. Its picture is used three times: as the
// background (soft, like a photo focused on the table), as the light from all around, and in every reflection.
function makeRoom(paint){
  const es=new THREE.Scene(),soft=softSpot();
  const R={
    // a flat panel with a painted picture; int makes it brighter than white where the room is lit
    panel(w,h,canvas,pos,rot,int=1){const t=ctex(canvas);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(int,int,int),side:THREE.DoubleSide}));m.position.set(...pos);m.rotation.set(...rot);es.add(m);return m},
    // a soft light source, always facing the table
    lamp(w,h,col,int,pos){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(int),map:soft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.position.set(...pos);m.lookAt(0,0,0);es.add(m)}
  };
  paint(R,es);
  const pm=new THREE.PMREMGenerator(renderer),rt=pm.fromScene(es,0,0.05,60);pm.dispose();
  es.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}});
  return rt.texture;
}

// ---- mirror image in the varnish of the playfield (high quality only) ----
// The scene is drawn a second time, small, from under the board. The playfield material blends that picture into its
// varnish, so bumpers, lamps and the stage show up in the wood, stronger at low angles as in real life.
const MIRROR={on:{value:0},tex:{value:null},mat:{value:new THREE.Matrix4()},lod:{value:1.2},gain:2.2,rt:null,cam:new THREE.PerspectiveCamera()};
function mirrorMaterial(m){
  m.onBeforeCompile=s=>{s.uniforms.uMirrorOn=MIRROR.on;s.uniforms.uMirror=MIRROR.tex;s.uniforms.uMirrorM=MIRROR.mat;s.uniforms.uMirrorLod=MIRROR.lod;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uMirrorM;varying vec4 vMirror;').replace('#include <project_vertex>','#include <project_vertex>\nvMirror=uMirrorM*modelMatrix*vec4(transformed,1.0);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMirrorOn;uniform float uMirrorLod;uniform sampler2D uMirror;varying vec4 vMirror;')
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      #ifdef USE_CLEARCOAT
        if(uMirrorOn>0.1)clearcoatRadiance=textureLod(uMirror,vMirror.xy/vMirror.w,uMirrorLod).rgb*uMirrorOn;
      #endif`)};
  m.customProgramCacheKey=()=>'mirror';return m;
}
function mirrorInit(lod){if(QUALITY!=='high')return;MIRROR.lod.value=lod;
  MIRROR.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});MIRROR.tex.value=MIRROR.rt.texture;MIRROR.on.value=MIRROR.gain}
function mirrorResize(w,h){if(MIRROR.rt)MIRROR.rt.setSize(Math.max(4,w>>1),Math.max(4,h>>1))}
function mirrorOff(){if(!MIRROR.rt)return;MIRROR.on.value=0;MIRROR.tex.value=null;MIRROR.rt.dispose();MIRROR.rt=null}
const _mn=new THREE.Vector3(),_mp=new THREE.Vector3(),_mv=new THREE.Vector3(),_ml=new THREE.Vector3(),_mpl=new THREE.Plane(),_mc=new THREE.Vector4(),_mq=new THREE.Vector4();
function mirrorRender(plane){ // plane: any object lying in the mirror plane with its y axis up
  if(!MIRROR.rt)return;const vc=MIRROR.cam;
  camera.updateMatrixWorld();plane.updateWorldMatrix(true,false);
  _mn.set(0,1,0).transformDirection(plane.matrixWorld);_mp.setFromMatrixPosition(plane.matrixWorld);
  const cp=_mv.setFromMatrixPosition(camera.matrixWorld),d=cp.clone().sub(_mp).dot(_mn);if(d<=0)return;
  vc.position.copy(cp).addScaledVector(_mn,-2*d);
  _ml.set(0,0,-1).applyQuaternion(camera.quaternion);_ml.addScaledVector(_mn,-2*_ml.dot(_mn)).add(vc.position);
  vc.up.set(0,1,0).applyQuaternion(camera.quaternion);vc.up.addScaledVector(_mn,-2*vc.up.dot(_mn));vc.lookAt(_ml);
  vc.near=camera.near;vc.far=camera.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(camera.projectionMatrix);
  MIRROR.mat.value.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  // cut away everything on or below the board
  _mp.addScaledVector(_mn,0.002);_mpl.setFromNormalAndCoplanarPoint(_mn,_mp).applyMatrix4(vc.matrixWorldInverse);
  _mc.set(_mpl.normal.x,_mpl.normal.y,_mpl.normal.z,_mpl.constant);const e=vc.projectionMatrix.elements;
  _mq.set((Math.sign(_mc.x)+e[8])/e[0],(Math.sign(_mc.y)+e[9])/e[5],-1,(1+e[10])/e[14]);_mc.multiplyScalar(2/_mc.dot(_mq));
  e[2]=_mc.x;e[6]=_mc.y;e[10]=_mc.z+1;e[14]=_mc.w;
  const old=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;MIRROR.on.value=0;MIRROR.tex.value=null;
  steelBallView(vc);renderer.setRenderTarget(MIRROR.rt);renderer.clear();renderer.render(scene,vc);
  renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=au;MIRROR.on.value=MIRROR.gain;MIRROR.tex.value=MIRROR.rt.texture;
}

// ---- steel ball that reflects the table ----
// For each point of the ball the shader works out where the reflected ray lands: on the playfield (and reads its
// painting there), on a side wall, on a bumper or on the stage; anything else shows the room. No extra drawing needed.
const BALLREF={uV2T:{value:new THREE.Matrix4()},uPf:{value:null},uLit:{value:new THREE.Color(1,1,1)},uSide:{value:new THREE.Color(0.02,0.01,0.008)},uRail:{value:new THREE.Color(0.5,0.45,0.4)},
  uStage:{value:new THREE.Color(0.1,0.01,0.01)},uBump:{value:[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()]},uBumpC:{value:new THREE.Color(1,0.5,0.2)}};
function steelBall(m){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,BALLREF);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform mat4 uV2T;uniform sampler2D uPf;uniform vec3 uLit,uSide,uRail,uStage,uBumpC;uniform vec4 uBump[3];
      vec3 tableSeen(vec3 p,vec3 r,vec3 room){
        const float XW=0.28,ZT=-1.125;vec3 c=room;float best=1e3;
        float tx=(sign(r.x)*XW-p.x)/(abs(r.x)<1e-4?1e-4:r.x);
        if(tx>0.&&tx<4.){vec3 h=p+r*tx;if(h.y<0.125&&h.z>-1.2&&h.z<0.1){best=tx;float k=h.y/0.1;c=k<1.?uSide*(0.35+0.65*k):uRail*(1.-abs(k-1.12)*2.);}}
        float tz=(ZT-p.z)/min(r.z,-1e-4);
        if(r.z<0.&&tz<best){vec3 h=p+r*tz;if(h.y<0.42&&h.y>0.&&abs(h.x)<0.235){best=tz;c=uStage*(0.35+0.65*sin(h.x*150.)*sin(h.x*150.))*(1.2-h.y*1.8);}}
        if(r.y<0.){float t=-p.y/r.y;vec3 h=p+r*t;if(t<best&&abs(h.x)<XW){best=t;vec2 uv=vec2((h.x+0.28)/0.56,(-h.z+0.08)/1.25);
          if(uv.y>0.&&uv.y<1.)c=textureLod(uPf,uv,clamp(log2(t*60.),0.,5.)).rgb*uLit*(t/(t+0.007));}}
        for(int i=0;i<3;i++){vec4 b=uBump[i];vec2 o=p.xz-b.xy,d=r.xz;float A=dot(d,d),B=dot(o,d),C=dot(o,o)-b.z*b.z,D=B*B-A*C;
          if(D>0.&&A>1e-5){float t=(-B-sqrt(D))/A;float y=p.y+r.y*t;if(t>0.&&t<best&&y>0.&&y<0.04){best=t;c=uBumpC*(0.25+b.w*smoothstep(0.,0.03,y));}}}
        return c;}`)
     .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      {vec3 rv=reflect(-geometryViewDir,normal);radiance=tableSeen((uV2T*vec4(-vViewPosition,1.)).xyz,normalize((uV2T*vec4(rv,0.)).xyz),radiance);}`)};
  m.customProgramCacheKey=()=>'steelball';return m;
}
function steelBallView(cam){BALLREF.uV2T.value.copy(TABLE.matrixWorld).invert().multiply(cam.matrixWorld)}
function steelBallUpdate(){steelBallView(camera);
  for(let i=0;i<3;i++){const b=L.bumpers[i],v=VIS.bumpers[i];if(b)BALLREF.uBump.value[i].set(b.x,-b.y,b.r,0.5+(v?v.t*2+Math.min(1,v.capMat.emissiveIntensity*0.4):0))}}

// ---- moulded plastic lamp lens: a domed edge and fine rings that catch the light ----
let LENSN=null;
function lensNormal(){if(LENSN)return LENSN;const S=128,hf=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=Math.min(1,Math.hypot(x-63.5,y-63.5)/63.5);hf[y*S+x]=Math.sqrt(Math.max(0,1-r*r*0.96))*0.55+0.012*Math.cos(r*46)}
  return LENSN=ctex(normalCanvas(hf,S,S,9,false),false)}
