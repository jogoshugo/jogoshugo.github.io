// shared light: low sun ahead-left, warm; cool sky fill; haze that glows toward the sun
export const COMMON=`
const vec3 SUN=normalize(vec3(-.6,.26,-.8));
uniform float uDusk; // 0 afternoon, 1 sunset
#define SUNC (mix(vec3(1.0,.70,.42),vec3(1.02,.55,.27),uDusk)*3.0)
const vec3 SKYC=vec3(.20,.34,.60);
uniform float uTime;uniform vec3 uCam;uniform float uHaze;
vec3 hz(vec3 d){return mix(mix(vec3(.20,.42,.80),vec3(.34,.30,.52),uDusk),mix(vec3(1.08,.88,.64),vec3(1.16,.66,.36),uDusk),pow(max(dot(normalize(d+vec3(0.,.12,0.)),normalize(vec3(-.6,.20,-.8))),0.),4.));}
vec3 skyCol(vec3 d){
  float h=clamp(d.y,0.,1.);float s=max(dot(d,normalize(vec3(-.6,.09,-.8))),0.);
  vec3 c=mix(hz(d),vec3(.012,.125,.55),pow(h,.52));
  c+=vec3(1.,.80,.56)*(pow(s,7.)*.55+pow(s,60.)*1.1);
  c+=vec3(1.,.82,.55)*smoothstep(.99925,.9996,s)*9.;
  return c;
}
vec3 haze(vec3 c,vec3 p){
  vec3 v=p-uCam;float d=length(v);v/=d;
  float f=1.-exp(-max(d-uHaze*.55,0.)*1.15/uHaze*exp(-p.y*.10));
  float s=max(dot(v,SUN),0.);
  vec3 h=hz(v);
  return mix(c,h,clamp(f,0.,1.)*.96);
}`;
// the painted sky: two pictures (afternoon, sunset) mirrored four times round the horizon, with the sun in the middle of one
const SKYART=`uniform sampler2D tK0,tK1;uniform float uSky;
vec3 skyArt(vec3 d,vec3 c,float lod){if(uSky<.01||d.y<0.)return c;vec2 q=vec2((atan(d.x,-d.z)+.6435)/1.5708+.5,1.-.24-asin(min(d.y,1.))/.62);
  vec3 k=pow(mix(textureLod(tK0,q,lod).rgb,textureLod(tK1,q,lod).rgb,uDusk),vec3(2.4,2.3,2.1))*mix(1.15,1.85,uDusk);float s=max(dot(d,SUN),0.);
  k+=vec3(1.,.74,.46)*(pow(s,9.)*.14+pow(s,70.)*.8)+vec3(1.,.82,.55)*smoothstep(.99925,.9996,s)*8.;
  return mix(c,mix(k,hz(d),exp(-d.y*34.)),uSky);}
`;
// the painted surfaces: x brightness, yz slope, w warmth, each around 1 or 0
const SURF=`uniform highp sampler2DArray tG;uniform float uArt;
vec4 surf(vec2 p,float l,vec2 dx,vec2 dy){vec4 t=textureGrad(tG,vec3(p,l),dx,dy);return vec4(t.r*2.,(t.gb-.5)*2.,t.a*2.);}
`;
const SHAD0=`uniform sampler2D tSh;uniform mat4 uShM;uniform float uShOn,uShPx;
float shadow(vec3 p,float bias){if(uShOn<.01)return 1.;vec4 q=uShM*vec4(p,1.);vec3 c=q.xyz*.5+.5;vec2 e=abs(q.xy);float edge=smoothstep(1.,.86,max(e.x,e.y));if(edge<=0.||c.z>1.)return 1.;
  float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<8;i++){float f=(float(i)+.5)/8.;float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt(f)*uShPx*2.1;s+=step(c.z-bias,texture2D(tSh,c.xy+o).r);}
  return mix(1.,s/8.,edge*uShOn);}`;
export const terrainV=`
uniform sampler2D tH;varying vec2 vUv;varying vec3 vP,vG;
float hg(vec2 o){float h=texture2D(tH,uv+o).r;return 2.5*h*h;}
void main(){vUv=uv;vec2 e=vec2(.125/160.,.125/82.);vG=vec3(hg(vec2(-e.x,0.))-hg(vec2(e.x,0.)),.25,hg(vec2(0.,e.y))-hg(vec2(0.,-e.y)));vec3 p=position;float h=texture2D(tH,uv).r;p.y=2.5*h*h;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const terrainF=COMMON+SHAD0+SKYART+SURF+`
uniform sampler2D tC,tS,tA,tCo,tB,tI,tD,tL,tN,tO,tF;uniform float uSel,uHov,uZoom;uniform vec4 uCap,uCapC;uniform vec4 uScar[12];varying vec2 vUv;varying vec3 vP,vG;
vec3 wave(vec2 p,float k){float far=.35+.65*k;
  vec2 a=texture2D(tN,p*.11+uTime*vec2(.004,.0025)).rg,b=texture2D(tN,p*.31-uTime*vec2(.006,-.005)).gb,c=texture2D(tN,p*.83+uTime*vec2(.011,.009)).bg;
  vec2 n=(a-.5)*.5+(b-.5)*.8*far+(c-.5)*.7*k;return normalize(vec3(n.x*.115,1.,n.y*.115));}
void main(){
  bool inside=vUv.x>0.&&vUv.x<1.&&vUv.y>0.&&vUv.y<1.;
  float coast=inside?(texture2D(tCo,vUv).r*255.-128.)/4.:-30.;           // px, + is land
  vec3 V=normalize(uCam-vP);float dist=length(uCam-vP);float near=clamp(1.6-dist/28.,0.,1.);
  vec3 n1=texture2D(tN,vP.xz*.37).rgb,n2=texture2D(tN,vP.xz*1.9).rgb;
  coast+=(n1.g-.5)*1.1*near;
  float land=smoothstep(-.35,.35,coast);
  float id=floor(texture2D(tI,vUv).r*255.+.5);vec4 own=texture2D(tO,vec2((id+.5)/64.,.25));
  float capE=0.;if(abs(id-uCap.w)<.5){float q=length(vP.xz-uCap.xy)+(n1.r-.5)*1.2-uCap.z;if(q>0.)own=uCapC;capE=exp(-q*q*5.);}
  float bd=texture2D(tB,vUv).r*255./8.;bd+=(n1.g-.5)*.9*near;
  // ---- land
  vec3 al=pow(texture2D(tC,vUv).rgb,vec3(1.75));
  al=mix(al,al*vec3(1.25,1.45,1.05)+vec3(.012,.02,.004),smoothstep(.28,.05,dot(al,vec3(.33))));
  al*=1.+((n1.r-.5)*.38+(n2.g-.5)*.30)*near+(n1.g-.5)*.22;
  float sun=texture2D(tS,vUv).r,ao=texture2D(tA,vUv).r;
  vec2 so=SUN.xz*.03;float g1=texture2D(tN,vP.xz*.9+so).g-texture2D(tN,vP.xz*.9-so*.0).g;
  float nr=clamp(1.4-dist/11.,0.,1.);if(uArt<.98){float g2=texture2D(tN,vP.xz*4.1+so*1.3).g-texture2D(tN,vP.xz*4.1).g,g3=texture2D(tN,vP.xz*13.+so*2.).r-texture2D(tN,vP.xz*13.).r;sun*=clamp(1.-(g1*.75+g2*.9*near+g3*1.1*nr+(texture2D(tN,vP.xz*37.+so*3.).r-texture2D(tN,vP.xz*37.).r)*1.0*nr)*near,.25,1.7);al*=1.+(texture2D(tN,vP.xz*9.).g-.5)*.55*nr;}else sun*=clamp(1.-g1*.75*near,.4,1.6);
  // photographed ground: grass, sand, snow or rock, picked by the colour of the map and by how steep it is
  float pk=uArt*smoothstep(52.,20.,dist);vec2 px=dFdx(vP.xz),py=dFdy(vP.xz),yx=vec2(dFdx(vP.y),dFdy(vP.y));vec3 sn=normalize(vG);
  if(pk>.01&&land>.01){
    float hi=max(al.r,max(al.g,al.b)),sa=(hi-min(al.r,min(al.g,al.b)))/max(hi,.001),li=dot(al,vec3(.33));vec4 w;
    w.w=smoothstep(.34,.55,li)*smoothstep(.42,.22,sa);w.y=smoothstep(.10,.34,1.-sn.y+(n1.g-.5)*.16)*(1.-w.w*.55);
    w.z=smoothstep(-.01,.05,al.r-al.g)*smoothstep(.10,.22,li)*(1.-w.w);w.x=1.-max(w.z,w.w);w.xzw*=1.-w.y;
    vec4 t=vec4(0.);mat2 M=mat2(.8,.6,-.6,.8);vec2 a=vP.xz*.52,b=M*vP.xz*.139;vec2 ax=px*.52,ay=py*.52,bx=M*px*.139,by=M*py*.139;
    {float mv=texture2D(tN,vP.xz*.045).r*.6+texture2D(tN,vP.xz*.17+.3).g*.4;al*=mix(vec3(1.),mix(vec3(.62,.92,.50),vec3(1.65,1.30,.80),smoothstep(.36,.64,mv)),w.x*pk*.9);}
    #define LAY(K,I) if(K>.02){vec4 f=surf(a,I,ax,ay),g=surf(b,I,bx,by);if(nr>.02){vec4 h=surf(a.yx*4.7,I,ax.yx*4.7,ay.yx*4.7);f.x*=mix(1.,h.x,nr*.85);f.yz+=h.zy*nr;}t+=K*vec4(f.x*g.x,f.yz+g.yz*M,f.w*g.w);}
    LAY(w.x,0.) LAY(w.z,2.) LAY(w.w,3.)
    if(w.y>.02){vec3 q=abs(sn);q.y*=.55;q=q*q*q;q/=q.x+q.y+q.z;vec4 f=surf(a,1.,ax,ay)*q.y;
      if(q.x>.03){vec4 g=surf(vP.zy*.6,1.,vec2(px.y,yx.x)*.6,vec2(py.y,yx.y)*.6);f+=q.x*vec4(g.x,0.,g.y,g.w);}
      if(q.z>.03){vec4 g=surf(vP.xy*.6,1.,vec2(px.x,yx.x)*.6,vec2(py.x,yx.y)*.6);f+=q.z*vec4(g.x,g.y,0.,g.w);}
      vec4 g=surf(b,1.,bx,by);t+=w.y*vec4(f.x*mix(1.,g.x,.6),f.yz*1.3,f.w);}
    float f=clamp(t.x,.18,2.4);vec3 wa=mix(vec3(1.),vec3(clamp(t.w,.6,1.6),1.,1./clamp(t.w,.6,1.6)),.45);
    vec3 st=mix(al,vec3(.21,.165,.125)*(.55+li*1.6),w.y*.62);
    al=mix(al,st*mix(1.,f,.92)*wa,pk);sun=mix(sun,max(dot(sn,SUN),0.)*1.5*mix(.55,1.,smoothstep(0.,.5,sun)),w.y*.8*pk);sun*=mix(1.,clamp(1.-dot(t.yz,SUN.xz)*1.5,.25,1.8),pk);ao*=mix(1.,smoothstep(.0,.7,f)*.5+.5,pk);
  }
  // around every town: paved ground inside, then a patchwork of fields with crop rows and hedges
  float fk=smoothstep(66.,36.,dist)*land;if(fk>.01&&inside&&id>.5&&id<59.5){vec4 ct=texture2D(tO,vec2((id+.5)/64.,.75));vec2 to=vP.xz-ct.xy;float cd=length(to)/ct.z+(n1.r-.5)*.5*near;
    float hi=max(al.r,max(al.g,al.b)),dry=smoothstep(.0,.06,al.r-al.g),cold=smoothstep(.34,.55,dot(al,vec3(.33)))*smoothstep(.42,.22,(hi-min(al.r,min(al.g,al.b)))/max(hi,.001)),lev=smoothstep(.93,.985,sn.y+(n1.g-.5)*.02);
    float fz=smoothstep(3.7,2.7,cd+(n1.b-.5)*1.4)*smoothstep(ct.w*.95,ct.w*1.15,cd)*lev*(1.-cold)*(1.-dry*.45)*smoothstep(.6,2.4,coast);
    if(fz>.01){float an=ct.x*3.7;mat2 Q=mat2(cos(an),sin(an),-sin(an),cos(an));vec2 fp=Q*to/ct.z*vec2(3.1,1.9);fp.x+=floor(fp.y)*.37;vec2 ce=floor(fp),fr2=fract(fp);float h=fract(sin(dot(ce,vec2(12.9898,78.233))+id)*43758.5453),h2=fract(h*57.31);
      vec3 cr=h<.22?vec3(.36,.25,.075):h<.45?vec3(.085,.16,.030):h<.65?vec3(.17,.215,.045):h<.80?vec3(.155,.085,.045):vec3(.30,.27,.045);cr*=.75+h2*.5;
      float rw=sin((h2>.5?fp.x*2.:fp.y*3.2)*46.);cr*=1.+rw*.20*smoothstep(15.,6.,dist);
      vec2 bq=min(fr2,1.-fr2)/vec2(3.1,1.9);float ed=min(bq.x,bq.y),pw=dist*.0012;float hd=1.-smoothstep(.010,.022+pw,ed);cr=mix(cr,vec3(.030,.055,.014),hd*.85);
      float un=step(.13,h2);al=mix(al,cr*(.80+(n2.g-.5)*.5*near+.2),fz*un*fk*.88);}
    float tw=1.-smoothstep(ct.w*.86,ct.w*1.12,cd+(n1.g-.5)*.25);al=mix(al,vec3(.21,.175,.135)*(.75+(n2.r-.5)*.7+.15),tw*fk*.85*lev);}
  // cloud shadows drift over the land
  sun*=1.-.50*smoothstep(.49,.60,texture2D(tN,vP.xz*.019+uTime*vec2(.0011,.0004)).r*.62+texture2D(tN,vP.xz*.061+uTime*vec2(.0016,.0002)).g*.38);
  sun*=shadow(vec3(vP.x,vP.y+.012,vP.z),.0012);
  for(int i=0;i<12;i++){vec4 q=uScar[i];if(q.w>0.){float e=length(vP.xz-q.xy)/q.z;if(e<1.3)al=mix(al,vec3(.035,.028,.022),smoothstep(1.15,.25,e+(n2.r-.5)*.7)*q.w);}}
  vec3 L=al*(SUNC*sun*1.30+SKYC*(.35+ao*.95));
  L+=vec3(1.,.62,.28)*pow(texture2D(tL,vUv).r,2.)*(1.-sun)*(1.1+uDusk*1.3);
  // ---- sea
  float deep=texture2D(tD,vUv).r;if(!inside)deep=1.;
  vec3 N=wave(vP.xz,near);float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
  vec3 body=mix(vec3(.030,.21,.235),vec3(.006,.040,.080),smoothstep(0.,.55,deep));
  vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyArt(R,skyCol(R),2.);sk=min(sk,vec3(2.2));
  vec3 H=normalize(V+SUN);float gl=pow(max(dot(N,H),0.),420.)*3.2+pow(max(dot(N,H),0.),70.)*.22;
  vec3 W=mix(body*.9,sk,clamp(fr,0.,.75))+SUNC*gl*.55;
  float sh=-coast;float fo=smoothstep(3.2,.2,sh)*(.35+.65*smoothstep(.35,.7,sin(sh*2.6+uTime*.9+n1.r*9.)*.5+.5*n1.g+.25));
  W+=vec3(.95,.82,.70)*fo*.30*(.35+.65*near);
  vec3 c=mix(W,L,land);
  // ---- borders and owners
  if(id>.5&&id<59.5){
    float px=max(fwidth(vP.x)*20.,.01);
    float line=1.-smoothstep(.55,1.1+px*.7,bd);float off=smoothstep(.5,1.7,bd);
    float glow=exp(-bd*.30)*mix(.38,1.,uZoom);
    float lit=.45+sun*1.1;
    if(own.a>.5){
      c=mix(c,c*.72+own.rgb*lit*.16,land*.45);
      c=mix(c,own.rgb*(.75+lit*.75),land*glow*off*.60);
      float cl=(1.-smoothstep(.2,1.6+px,abs(coast-.7)));c=mix(c,own.rgb*1.3,cl*mix(.22,.6,uZoom)*land);
    }
    c=mix(c,vec3(1.,.80,.52)*(.35+sun*.7),line*land*.62);
    c+=own.rgb*capE*land*1.5*step(.5,own.a);
    float s=(abs(id-uSel)<.5?1.:0.)+(abs(id-uHov)<.5?.45:0.);
    c+=vec3(1.,.86,.62)*s*land*(.035+.55*max(glow*.8,1.-smoothstep(0.,3.,coast))*off*(.75+.25*sin(uTime*3.)));
  }
  c*=mix(.42,1.,smoothstep(.1,.9,inside?texture2D(tF,vUv).r:.35));
  gl_FragColor=vec4(haze(c,vP),1.);
}`;
export const skyV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`;
export const skyF=COMMON+SKYART+`uniform sampler2D tN,tPf;varying vec3 vD;
float cd(vec2 q){return texture2D(tPf,q*.055+uTime*.0004).r*.62+texture2D(tPf,q*.19).r*.25+texture2D(tN,q*.55).g*.13;}
void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);
  if(d.y>.003&&uSky<.98){vec2 q=d.xz/(d.y+.055);float a=cd(q),b=cd(q+SUN.xz*.55),t=smoothstep(.545,.68,a)*smoothstep(.0,.05,d.y);float li=exp(-max(b-.50,0.)*7.);float s=max(dot(d,SUN),0.);
    vec3 k=mix(vec3(.30,.40,.56),vec3(1.12,1.0,.86),li)+vec3(1.,.8,.55)*pow(s,8.)*(1.-t)*1.2;c=mix(c,mix(k,hz(d),exp(-d.y*16.)*.6),t*.92);
    float w=texture2D(tN,q*vec2(.03,.11)+.3).r;c=mix(c,vec3(.95,.93,.90),smoothstep(.58,.95,w)*.28*smoothstep(.02,.2,d.y));}
  gl_FragColor=vec4(skyArt(d,c,0.),1.);}`;
// clouds: stacked slices, thick where the map is still unexplored
export const cloudV=`varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const cloudF=COMMON+`uniform sampler2D tPf,tF;uniform float uK,uOp,uJ;varying vec3 vP;
float den(vec2 p,float cov){float a=texture2D(tPf,p*.026+uTime*vec2(.0010,.0004)).r*.72+texture2D(tPf,p*.083-uTime*vec2(.0012,.0006)).r*.28;return a-(1.-cov);}
void main(){
  vec2 uv=vec2(vP.x/160.+.5,.5-vP.z/82.);vec2 e=max(abs(uv-.5)-.5,0.);float far=smoothstep(0.,.5,length(e));
  float f=texture2D(tF,clamp(uv,.002,.998)).r;f=mix(f,.62,smoothstep(0.,.06,length(e)));
  float cov=mix(.98,.12,smoothstep(.0,.85,f));cov=mix(cov,.52,step(.0001,length(e))*smoothstep(0.,.1,length(e)));
  float ji=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*uJ; // hides the steps between the slices
  float d=den(vP.xz,cov)-(uK+ji)*.46;if(d<.0)discard;
  float s=den(vP.xz+SUN.xz*.9,cov)-(uK+.16)*.46;float s2=den(vP.xz+SUN.xz*2.4,cov)-(uK+.42)*.46;
  float li=exp(-max(s,0.)*7.-max(s2,0.)*4.)*(.45+.55*uK)+.04;
  vec3 v=normalize(vP-uCam);float fw=pow(max(dot(v,SUN),0.),4.);
  vec3 c=mix(vec3(.20,.29,.44),vec3(1.30,1.02,.78),li)+vec3(1.,.76,.50)*fw*exp(-d*9.)*.55;
  float a=smoothstep(0.,.09,d)*uOp*(1.-far)*smoothstep(1.5,7.,length(vP-uCam))*smoothstep(.05,.24,abs(v.y))*smoothstep(.4,3.,abs(uCam.y-vP.y)); // thin where the slices would be seen from the side
  c*=mix(vec3(.60,.64,.72),vec3(1.),smoothstep(.0,.5,f));gl_FragColor=vec4(haze(c,vP),a*.78);
}`;
// models: vertex colour, alpha channel 1 = painted in the owner's colour, 2 = lamp / window
export const modelV=`attribute vec2 uv2x;varying vec2 vU;attribute vec4 col;attribute vec3 tint;varying vec3 vN,vP,vC,vL;varying float vK;
void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);vP=p.xyz;vL=position;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
vK=col.a;vU=uv2x;vC=col.a>.5&&col.a<1.5?tint*col.rgb:col.rgb;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const modelF=COMMON+`uniform sampler2D tLf;varying vec2 vU;varying vec3 vN,vP,vC,vL;varying float vK;
void main(){vec3 n=normalize(vN);float d=max(dot(n,SUN),0.);vec3 V=normalize(uCam-vP);
  vec3 vCo=vC;if(vU.x>=0.){vec4 t=texture2D(tLf,vU);if(t.a<.42)discard;vCo*=.45+t.r*1.25;d=max(dot(n,SUN)*.65+.35,0.)*(.5+t.r*.7);vec3 vv=normalize(vP-uCam);d+=pow(max(dot(vv,SUN),0.),3.)*.35;}float rim=pow(1.-max(dot(n,V),0.),3.)*max(dot(-V,SUN),0.);
  float sp=pow(max(dot(n,normalize(V+SUN)),0.),36.);
  vec3 c=vCo*(SUNC*d*1.05+SKYC*(.95+.45*n.y))+(vU.x>=0.?vec3(0.):SUNC*(rim*.45+sp*.35));
  if(vK>1.5){vec3 g=vec3(1.,.66,.30);
    if(vK<2.5){vec2 q=vec2(vP.x+vP.z,vP.y)*vec2(17.,15.);vec2 w=fract(q);float r=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);
      float on=step(.22,w.x)*step(w.x,.78)*step(.25,w.y)*step(w.y,.8)*step(.48,r)*step(abs(n.y),.5);c+=g*on*1.7;}
    else c=g*3.6*(.85+.15*sin(uTime*7.+vP.x*40.));}
  gl_FragColor=vec4(haze(c,vP),1.);}`;
export const shadV=`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`;
export const shadF=`uniform float uA,uQ;varying vec2 vU;void main(){float x=smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x);float y=pow(1.-vU.y,.8);gl_FragColor=vec4(.015,.02,.05,x*y*uA*uQ);}`;

// one shadow map from the low sun, around whatever the camera looks at
export const SHAD=SHAD0;
// moves a vertex (metres, model space) and its normal: soldiers by bones, vehicles by part
export const MOVE=`attribute vec4 pm;uniform float uS;
#ifdef MAN
attribute vec4 an;attribute vec4 ia;uniform sampler2D tBn;
mat4 bone(int b,int f){vec4 a=texelFetch(tBn,ivec2(b*3,f),0),c=texelFetch(tBn,ivec2(b*3+1,f),0),d=texelFetch(tBn,ivec2(b*3+2,f),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
void move(inout vec3 p,inout vec3 n){int f0=int(ia.x+.5),f1=int(ia.y+.5),a=int(an.x+.5),b=int(an.y+.5);float w=an.z*.001;
  mat4 m=bone(a,f0)*(1.-ia.z)+bone(a,f1)*ia.z;if(w<.995)m=m*w+(bone(b,f0)*(1.-ia.z)+bone(b,f1)*ia.z)*(1.-w);p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;}
#elif defined(VEH)
attribute vec4 an;attribute vec4 ia;uniform sampler2D tPa;uniform vec3 uRc;uniform float uPl,uTz;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
void move(inout vec3 p,inout vec3 n){float k=an.x;
  if(k>3.5){float g=PITCH;float u=fract(an.y/32000.-fract(ia.x/g)*g/uPl);float x=u*128.;vec4 a=texelFetch(tPa,ivec2(int(x)%128,0),0),b=texelFetch(tPa,ivec2((int(x)+1)%128,0),0),q=mix(a,b,fract(x));float an0=atan(q.w,q.z);float ca=cos(an0),sa=sin(an0);vec2 l=an.zw*.001;
    float u0=an.y/128./250.*128.;vec4 q0=texelFetch(tPa,ivec2(int(u0),0),0);float a0=atan(q0.w,q0.z);p.yz=vec2(q.x+l.x*ca-l.y*sa,q.y+l.x*sa+l.y*ca);n.yz=rot(n.yz,an0-a0);}
  else if(k>2.5){float a=ia.x/(an.w*.001);p.yz=rot(p.yz-an.yz*.001,a)+an.yz*.001;n.yz=rot(n.yz,a);}
  else if(k>.5){if(k>1.5)p+=uRc*ia.z;p.xz=rot(p.xz-vec2(0.,uTz),-ia.y)+vec2(0.,uTz);n.xz=rot(n.xz,-ia.y);}}
#else
void move(inout vec3 p,inout vec3 n){}
#endif
`;
export const depthV=MOVE+`void main(){vec3 p=pm.xyz*uS,n=vec3(0.,1.,0.);move(p,n);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}`;
export const depthF=`void main(){gl_FragColor=vec4(1.);}`;
export const unitV=MOVE+`attribute vec3 nm;attribute vec4 ca;attribute vec3 tint;
varying vec3 vN,vP,vO,vC,vT,vNo,vSc;varying float vA,vM,vB;
void main(){vO=pm.xyz*uS;vec3 q=vO,nn=nm;move(q,nn);vec4 p=instanceMatrix*vec4(q,1.);vP=p.xyz;mat3 m=mat3(instanceMatrix);vSc=vec3(length(m[0]),length(m[1]),length(m[2]));vB=0.;
#ifdef VEH
  vB=ia.w;
#endif
  vNo=nm;vN=m*(nn/(vSc*vSc));vC=ca.rgb*ca.rgb;vA=ca.a;vM=pm.w;vT=tint;gl_Position=projectionMatrix*viewMatrix*p;}`;
// billowing smoke, dust, fire, sparks and tracers
export const fxV=`attribute vec4 pa,pb,pc,pd;varying vec2 vU;varying vec4 vC,vK;varying vec3 vP;
void main(){vU=uv*2.-1.;vC=pb;vK=vec4(pc.x,pc.y,pc.z,pa.w);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 p;
  if(pd.w>0.){vec3 s=normalize(cross(pd.xyz,cameraPosition-pa.xyz));p=pa.xyz+pd.xyz*vU.x*pd.w+s*vU.y*pa.w;}
  else{float c=cos(pc.x),s=sin(pc.x);vec2 q=vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c)*pa.w;p=pa.xyz+r*q.x+u*q.y;}
  vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const fxF=COMMON+`uniform sampler2D tPf;varying vec2 vU;varying vec4 vC,vK;varying vec3 vP;
void main(){float d=length(vU);if(d>1.)discard;float n=texture2D(tPf,vU*.13+vK.y).r*.65+texture2D(tPf,vU*.31+vK.y*1.7).r*.35;
  if(vK.z<.5){float a=smoothstep(1.,.25,d+(.55-n)*1.15)*vC.a;float c=cos(vK.x),s=sin(vK.x);vec2 q=vec2(vU.x*c-vU.y*s,vU.x*s+vU.y*c);float l=clamp(.52+(-q.x*.45+q.y*.55)*.75+(n-.5)*.9,0.,1.);
    vec3 k=vC.rgb*(SKYC*1.5+SUNC*l*.72);gl_FragColor=vec4(haze(k,vP)*a,a);}
  else{float a=pow(max(1.-d,0.),1.6)*(.55+n*.9)*vC.a;gl_FragColor=vec4(vC.rgb*a,0.);}}`;
export const unitF=COMMON+SHAD+SURF+`uniform sampler2D tN;uniform float uTm,uS;varying vec3 vN,vP,vO,vC,vT,vNo,vSc;varying float vA,vM,vB;
vec3 tri(vec3 p,vec3 w){return texture2D(tN,p.zy).rgb*w.x+texture2D(tN,p.xz).rgb*w.y+texture2D(tN,p.xy).rgb*w.z;}
void main(){
  float M=floor(vM+.5);vec3 w=pow(abs(vNo),vec3(4.));w/=w.x+w.y+w.z;vec3 N=normalize(vN),V=normalize(uCam-vP);
  vec3 a=tri(vO*.055+.37,w),b=tri(vO*.45,w),f=tri(vO*2.3,w);
  vec3 al=vC;float ro=.7,me=0.,bump=.0,ao=vA;vec3 em=vec3(0.);float tl=dot(vT,vec3(.3,.6,.1));
  vec3 own=mix(vec3(tl),vT,.75)*(.16/max(tl,.12));                                   // the owner's colour, weathered down to a paint tone
  vec3 dust=vec3(.33,.245,.155);
  if(M<.5){float k=smoothstep(.44,.52,tri(vO*.9,w).r),q=smoothstep(.58,.63,tri(vO*1.6+.4,w).g);al*=mix(.62,1.22,k);al=mix(al,al*vec3(.42,.40,.36),q*.8);al=mix(al,own*(.75+k*.5),.04+uTm*.55);al*=vec3(.86,.80,.70)*(.88+f.g*.24);ro=.92;bump=.0035;}
  else if(M<1.5){float k=smoothstep(.49,.515,a.r),q=smoothstep(.60,.62,a.g);
    al=mix(vec3(.105,.105,.055),vec3(.235,.195,.115),k);al=mix(al,vec3(.040,.040,.032),q);al=mix(al,own*(.55+.75*k)*(1.-.5*q),.13+uTm*.55);
    al*=.80+b.g*.42;float ds=smoothstep(1.9,.2,vO.y+(b.r-.5)*1.3)*.62+smoothstep(.55,.95,vNo.y)*.20*b.g;al=mix(al,dust,clamp(ds*(.35+b.r*.9),0.,.8));
    float ch=smoothstep(.80,.86,f.b*.6+b.b*.45)*smoothstep(.75,1.,ao);al=mix(al,vec3(.12,.115,.11),ch*.7);al*=1.-.35*smoothstep(.62,.8,b.b)*(1.-abs(vNo.y));ro=mix(.50,.80,clamp(ds+b.g*.3,0.,1.));bump=.0012;}
  else if(M<2.5){al*=.7+b.g*.7;al=mix(al,vec3(.17,.085,.045),smoothstep(.55,.8,b.r)*.45);al=mix(al,dust,smoothstep(.75,.0,vO.y)*.35*b.g);ro=.34+b.r*.35;me=.75;bump=.0;}
  else if(M<3.5){al=mix(al,dust*.7,.18+.35*b.r);ro=.88;bump=.004;}
  else if(M<4.5){ro=.55;al*=.85+f.g*.25;}
  else if(M<5.5){al*=.84+tri(vO*.23,w).g*.32;al*=1.-.45*smoothstep(.5,.85,tri(vec3(vO.x,vO.y*.12,vO.z)*.5,w).b)*(1.-abs(vNo.y));ro=.9;bump=.0015;}
  else if(M<6.5&&abs(vNo.y)<.5){vec3 m=vO*vSc;vec2 c=vec2(abs(vNo.x)>.5?m.z:m.x,m.y)/vec2(.030,.036);vec2 g=fract(c),i=floor(c);float px=max(fwidth(c.x),fwidth(c.y));
    float wi=smoothstep(.20,.20+px,g.x)*smoothstep(.80,.80-px,g.x)*smoothstep(.22,.22+px,g.y)*smoothstep(.84,.84-px,g.y);wi=mix(wi,.34,smoothstep(.45,1.1,px));
    float h=fract(sin(dot(i+floor(vP.xz*2.),vec2(12.9898,78.233)))*43758.5453);h=mix(h,.5,smoothstep(.6,1.4,px));
    al*=mix(vec3(1.),vT,step(uS*32767.,3.))*(.84+tri(vP*.9,w).g*.3);al=mix(al,vec3(.018,.024,.032),wi);ro=mix(.88,.10,wi);em=vec3(1.,.58,.24)*step(.90,h)*wi*(.35+h*.4);bump=.0;}
  else if(M<7.5&&M>6.5){ro=.06;me=.0;}
  else if(M>7.5&&M<8.5){em=al*4.5*(.85+.15*sin(uTime*6.+vP.x*30.));}
  else if(M>8.5&&M<9.5){al=mix(vec3(tl),vT,.92)*.72*(.72+b.g*.4);al=mix(al,dust,b.r*.22);ro=.6;}
  else if(M>9.5){al=mix(al,vec3(.40,.125,.050),.65)*(.75+f.g*.55);ro=.85;}
  float lum=.5;if(uArt>.01&&M>.5&&(M<2.5||(M>4.5&&M<6.5)||M>9.5)){vec3 e=abs(vNo),m=M>4.5?vO*vSc*24.:vO;vec2 q=e.y>max(e.x,e.z)?m.xz:e.x>e.z?m.zy:m.xy;float k=M<2.5?.30:M<9.5?.16:.24,l=M<2.5?6.:M<9.5?5.:4.;
    if(M>9.5&&e.x>e.z)q=e.y>e.x?m.zx:m.zy;q*=k;vec4 g=surf(vec2(q.x,-q.y),l,dFdx(q)*vec2(1.,-1.),dFdy(q)*vec2(1.,-1.));float u=uArt*(M<1.5?.62:M<2.5?.4:M<5.5?.7:M<6.5?.55:.95)*(em.r>0.||ro<.2?0.:1.);
    al*=mix(vec3(1.),clamp(g.x,.25,1.9)*mix(vec3(1.),vec3(g.w,1.,1./max(g.w,.5)),M>9.5?.35:.25),u);lum=mix(.5,g.x*.5,u);}
  if(vB>0.){al=mix(al,vec3(.018,.016,.015)*(.5+b.g),vB*.93);ro=mix(ro,.95,vB);em+=vec3(1.,.28,.05)*smoothstep(.70,.95,b.r)*vB*.55*(.6+.4*sin(uTime*9.+vP.x*60.));}
  if(bump>0.){float hh=(f.g+b.b*1.2+lum*2.)*bump*vSc.x;vec3 dx=dFdx(vP),dy=dFdy(vP);vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);if(abs(dt)>1e-12){vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);vec3 nn=abs(dt)*N-gr;if(dot(nn,nn)>1e-18)N=normalize(mix(N,normalize(nn),.8));}}
  if(!gl_FrontFacing&&false)N=-N;
  float nl=dot(N,SUN),nv=max(dot(N,V),.02);vec3 H=normalize(V+SUN);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
  float sh=nl>0.?shadow(vP+normalize(vN)*.006,.0011):0.;nl=max(nl,0.);
  float A=ro*ro,A2=A*A,D=A2/(3.14159*pow(nh*nh*(A2-1.)+1.,2.)),k=(ro+1.)*(ro+1.)/8.,G=nl/(nl*(1.-k)+k)*1./(nv*(1.-k)+k);
  vec3 F0=mix(vec3(.04),al,me),F=F0+(1.-F0)*pow(1.-vh,5.);
  vec3 dif=al*(1.-me);ao=ao*ao*.5+ao*.5;
  vec3 am=mix(vec3(.30,.215,.14),SKYC*2.25,smoothstep(-.7,.8,N.y))*ao+vec3(.50,.34,.20)*max(dot(N,normalize(vec3(-.6,.0,-.8))),0.)*.35*ao;
  vec3 R=reflect(-V,N);vec3 env=R.y>0.?min(skyCol(R),vec3(3.)):vec3(.13,.095,.065);env=mix(env,am,ro);vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
  vec3 c=dif*(SUNC*1.18*nl*sh+am)+SUNC*min(D*G*.25,1.3)*F*nl*sh+env*Fe*ao*(1.-ro*.45)+em;if(!(c.r>=0.&&c.r<1e4))c=al*am;c=min(c,vec3(5.));
  gl_FragColor=vec4(haze(c,vP),1.);}`;
