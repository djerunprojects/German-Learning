// The six goddesses: skinned models with their own skin, hair and cloth shading, hair and cloth physics, faces and auras.
// Models come from models/*.bin (see tools/goddess/pack.py). Each goddess is 3 draws + 1 aura + 1 shadow draw.
import * as THREE from 'three';
const V3=THREE.Vector3, TAU=Math.PI*2, clamp=(x,a,b)=>x<a?a:x>b?b:x, hyp=Math.hypot;
export const MOTIF={zoktay:'#2f9bff',sueda:'#2fe08c',mina:'#ffc22e',esin:'#a06bff',hilal:'#cfd8ff',lidya:'#ff4fa8'};
const KEYS=Object.keys(MOTIF);
// Look, shared by all six. Change these to retune the light.
export const LOOK={ key:{value:new THREE.Color('#fff1e4').multiplyScalar(1.9)}, fill:{value:new THREE.Color('#aebcff').multiplyScalar(.5)}, rimK:{value:1}, uTime:{value:0}, uBeat:{value:0}, uMS:{value:1} };

// ---------- shaders ----------
// Bones are dual quaternions (2 texels each): elbows, wrists and long hair keep their volume when they bend.
const VSKIN=`
uniform highp sampler2D uB; uniform float uSc; uniform vec3 uLo; uniform vec4 uUV;
attribute vec4 aP; attribute vec2 aN; attribute vec2 aU; attribute vec4 aJ; attribute vec4 aW; attribute vec4 aC; attribute vec4 aX;
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec3 deo(vec2 e){ vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return normalize(n); }
void bones(out vec4 r, out vec4 d){ ivec4 j=ivec4(aJ+.5)*2; r=texelFetch(uB,ivec2(j.x,0),0)*aW.x; d=texelFetch(uB,ivec2(j.x+1,0),0)*aW.x;
  for(int i=1;i<4;i++){ float w=aW[i]; if(w<=0.)continue; vec4 q=texelFetch(uB,ivec2(j[i],0),0); if(dot(q,r)<0.)w=-w; r+=q*w; d+=texelFetch(uB,ivec2(j[i]+1,0),0)*w; } float l=1./length(r); r*=l; d*=l; }
vec3 dq(vec4 r, vec4 d, vec3 p){ return qr(r,p)+2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz)); }
`;
const VS=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
${VSKIN}
varying vec2 vU; varying vec3 vN, vV; varying vec4 vC, vX;
#ifdef CLOTH
uniform vec4 uLeg[8];
#endif
#ifdef STRAND
uniform vec4 uArm[4];
#endif
#ifdef SKIN
uniform sampler2D uMT; uniform float uM[5]; varying vec3 vE, vEx;
vec4 mt(int i){ return texelFetch(uMT,ivec2(i&1023,i>>10),0); }
#endif
#ifdef STRAND
varying vec3 vT; varying float vF;
#endif
void main(){
  vec4 r,d; bones(r,d); vec3 p=uLo+aP.xyz*uSc, n=deo(aN);
#ifdef SKIN
  if(aP.w>0.){ int b=(int(aP.w+.5)-1)*10; vec3 dn=vec3(0.); for(int i=0;i<5;i++){ float w=uM[i]; if(w!=0.){ p+=mt(b+i*2).xyz*w; dn+=mt(b+i*2+1).xyz*w; } } n=normalize(n+dn); }
  vE=mat3(modelViewMatrix)*qr(r,vec3(0.,0.,1.)); vEx=mat3(modelViewMatrix)*qr(r,vec3(1.,0.,0.));
#endif
  vec3 q=dq(r,d,p);
#ifdef CLOTH
  if(aP.w>0.){ float ly=floor(aP.w/256.), hw=min(1.,(aP.w-ly*256.)/110.); ly/=20000.; for(int i=0;i<4;i++){ vec4 A=uLeg[i*2],E=uLeg[i*2+1]; vec3 ab=E.xyz-A.xyz, ap=q-A.xyz; float t=dot(ap,ab)/dot(ab,ab), tc=clamp(t,0.,1.), re=mix(A.w,E.w,tc), m=.03; vec3 c=ap-ab*tc; float l=length(c), o=re+m; // hems and skirts stay outside the legs; layers keep their order
    if(l<o&&l>1e-4)q+=c/l*(re+m*l/o-l+ly*smoothstep(o,o-.02,l))*hw*smoothstep(-.25,.02,t); } }
#endif
#ifdef STRAND
  if(mod(aP.w,256.)<1.)for(int i=0;i<2;i++){ vec4 A=uArm[i*2], E=uArm[i*2+1]; vec3 ab=E.xyz-A.xyz, ap=q-A.xyz; float t=dot(ap,ab)/dot(ab,ab), tc=clamp(t,0.,1.); vec3 c=ap-ab*tc; float l=length(c), re=mix(A.w,E.w,tc)+.006, m=.02, o=re+m; if(l<o&&l>1e-4)q+=c/l*(re+m*l/o-l)*smoothstep(-.34,-.02,t)*smoothstep(1.2,1.,t); } // hair lies on the sleeve, not in it
#endif
  vec4 mv=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mv; vV=-mv.xyz; vN=normalMatrix*qr(r,n);
#if !defined(SKIN) && !defined(STRAND)
  { float bk=(.0045+.016*min(1.,mod(aP.w,256.)/70.))*smoothstep(.05,-.25,dot(normalize(vN),normalize(vV))); vec4 z=projectionMatrix*vec4(mv.xy,mv.z-bk*length(modelMatrix[1].xyz),1.); gl_Position.z=z.z/z.w*gl_Position.w; } // the inside of a hem never flickers through its outside
#endif
  vU=uUV.xy+aU*uUV.zw; vC=vec4(aC.rgb*aC.rgb,aC.a); vX=aX;
#ifdef STRAND
  vT=normalMatrix*qr(r,deo((aX.xz*65280.+aX.yw*255.)/65535.*2.-1.)); float w=floor(aP.w/256.); vF=(aP.w-w*256.)/255.; vX=vec4(w/255.);
#endif
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vec4 wp=modelMatrix*vec4(q,1.); wp.xyz+=normalize(mat3(modelMatrix)*qr(r,n))*.04; vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*wp;
#endif
  vec4 mvPosition=mv;
#include <fog_vertex>
}`;
const FCOM=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <fog_pars_fragment>
#define TX(t,u) texture2D(t,vec2((u).x,1.-(u).y))
uniform sampler2D uA; uniform vec3 uMot,uMot2,uKey,uFill; uniform float uRim,uShK,uShZ,uTime,uBeat,uMS;
varying vec2 vU; varying vec3 vN, vV; varying vec4 vC, vX;
const vec3 KD=vec3(-.32,.47,.823), FD=vec3(.75,.05,.66), RL=vec3(-.83,.32,-.45), RR=vec3(.86,.22,-.46);
float sunShadow(){
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  if(!receiveShadow)return 1.; vec4 c=vDirectionalShadowCoord[0]; c.z-=uShZ; DirectionalLightShadow s=directionalLightShadows[0]; return mix(1.,getShadow(directionalShadowMap[0],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,c),uShK);
#else
  return 1.;
#endif
}
vec3 hemi(vec3 n){
#if NUM_HEMI_LIGHTS > 0
  return getHemisphereLightIrradiance(hemisphereLights[0],n);
#else
  return ambientLightColor;
#endif
}
vec3 nz(vec3 v){ return v*inversesqrt(max(dot(v,v),1e-10)); }
float D(float nh,float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d+1e-5); }
float Vis(float nl,float nv,float a){ return .25/(mix(nl*nv,.5*(nl+nv),a)+1e-3)*.5*2.; }
// a small studio around the camera: sky gradient, soft boxes and light tubes. Cheap, and metal always has something to mirror
vec3 studio(vec3 r,float ro){ vec3 sky=hemi(vec3(0.,1.,0.))*.32; float s=1.-ro; vec3 c=mix(vec3(.03,.025,.05),sky,smoothstep(-.5,.8,r.y)); float k=mix(3.,90.,s*s);
  c+=uKey*exp(k*(dot(r,KD)-1.))*mix(.35,1.5,s); c+=mix(uMot,vec3(1.),.2)*exp(k*.6*(dot(r,RR)-1.))*mix(.2,1.6,s); c+=uFill*exp(k*.5*(dot(r,RL)-1.))*2.*s;
  float b=.05+ro*.5; c+=vec3(1.,.93,.88)*exp(-pow((r.y-.34+r.x*.12)/b,2.))*.55*s; c+=uMot2*exp(-pow((r.y+.22)/b,2.))*.45*s; return c; }
`;
const FEND=`
  gl_FragColor=vec4(min(max(o,vec3(0.)),vec3(12.)),alpha);
#include <fog_fragment>
}`;
const FSKIN=`
#define SKIN
${FCOM}
uniform vec4 uEye; uniform vec4 uSk; varying vec3 vE, vEx;
void main(){ float alpha=1.; vec3 N=nz(vN), V=nz(vV), o=vec3(0.); float ao=saturate(vC.a), sh=sunShadow();
  if(vX.x>.5){ // ---- eye
    vec3 F=nz(vE), X=nz(vEx), Y=cross(F,X); vec2 p=(vU-uEye.xy)/uEye.z; float r=length(p);
    float ins=smoothstep(1.12,.92,r); vec3 w=refract(-V,normalize(mix(N,F,.35)),.75); vec2 off=vec2(dot(w,X),dot(w,Y))/max(-dot(w,F),.45); p+=off*.42*ins*(1.-.55*min(r*r,1.)); 
    vec3 c=TX(uA,uEye.xy+p*uEye.z).rgb; float ir=smoothstep(1.05,.9,length(p));
    vec3 L=KD; vec2 kd=vec2(dot(L,X),dot(L,Y)); c=mix(c*vec3(.93,.92,.95),mix(c,c*c,.5)*(.95+1.1*smoothstep(.1,.9,dot(p,-normalize(kd+1e-4))*.75+.25)),ir); // light gathers on the far side of the iris
    float lid=smoothstep(1.5,.1,p.y+.25*abs(p.x))*.72+.28; float a=ao*mix(1.,lid,.85);
    vec3 am=hemi(N); am=mix(am,vec3(dot(am,vec3(.3,.6,.1))),.75); vec3 li=am*.32+uKey*(.5+.5*dot(N,KD))*.34+uFill*.15;
#if NUM_DIR_LIGHTS > 0
    li+=directionalLights[0].color*saturate(dot(N,directionalLights[0].direction)*.6+.4)*sh*.2;
#endif
    o=c*li*a; vec3 Nc=normalize(mix(N,F,-.25*smoothstep(1.3,.6,r))), R=reflect(-V,Nc);
    float f=.03+.5*pow(1.-saturate(dot(N,V)),5.); vec3 s=studio(R,.12)*f*1.3;
    vec2 q=vec2(dot(R,X),dot(R,Y))-vec2(dot(KD,X),dot(KD,Y))*vec2(.75,.38); q*=vec2(1.,.8); s+=vec3(1.,.97,.94)*smoothstep(.19,.12,length(q))*2.6; // catchlight
    vec2 q2=vec2(dot(R,X),dot(R,Y))-vec2(.34,-.42); s+=mix(uMot,vec3(1.),.45)*smoothstep(.3,.0,length(q2*vec2(1.,1.3)))*.22; o+=s*mix(1.,lid,.5);
  } else {
  vec4 t=TX(uA,vU); vec3 alb=t.rgb*max(vC.rgb,0.); float ro=clamp(t.a*2.-1.,.12,1.); float hard=vX.z, nv=saturate(dot(N,V));
  alb=mix(alb,alb*vec3(1.05,.955,.93),(1.-hard)*pow(1.-nv,2.)); // blood shows at grazing angles
  vec3 w=uSk.xyz*(1.-hard), sp=vec3(0.), df=vec3(0.); vec3 ao3=mix(vec3(ao),pow(vec3(mix(1.,ao,.62)),vec3(.5,.8,.9)),1.-hard);
  vec3 am=hemi(N); am=mix(am,vec3(dot(am,vec3(.3,.6,.1))),.62*(1.-hard)); df+=am*RECIPROCAL_PI*ao3*.9;
  float a1=max(ro*ro,.012), a2=min(a1*2.6+.12,1.);
#define LIT(Ld,Lc,S) { vec3 L_=Ld; float nl=dot(N,L_); vec3 dd=saturate((nl+w)/(1.+w)); dd*=mix(vec3(1.),dd,.35); df+=Lc*RECIPROCAL_PI*dd*mix(vec3(1.),pow(vec3(S),vec3(.6,.95,1.1)),1.); \\
    float nl0=saturate(nl); if(nl0>0.){ vec3 H=normalize(L_+V); float nh=saturate(dot(N,H)), vh=saturate(dot(V,H)); float fr=.028+.972*pow(1.-vh,5.); sp+=Lc*nl0*S*fr*mix(.62,1.,hard)*(D(nh,a1)*.65+D(nh,a2)*.35)*Vis(nl0,nv,a1); } \\
    df+=Lc*vec3(.95,.22,.12)*vX.y*pow(saturate(dot(-L_,V)*.6+.4),2.)*.14*(1.-hard); }
#if NUM_DIR_LIGHTS > 0
  LIT(directionalLights[0].direction,directionalLights[0].color*uSk.w,sh)
#endif
  float ka=mix(.78,1.,ao); LIT(KD,uKey*vec3(.63,.595,.57),ka)
  df+=uFill*vec3(1.75,1.12,.86)*RECIPROCAL_PI*saturate(dot(N,FD)*.5+.55)*ao3*2.; // warm fill keeps the shadow side soft
#if NUM_POINT_LIGHTS > 0
  for(int i=0;i<NUM_POINT_LIGHTS;i++){ IncidentLight l; getPointLightInfo(pointLights[i],-vV,l); if(l.visible)df+=l.color*RECIPROCAL_PI*saturate(dot(N,l.direction)*.5+.5)*ao3*.8; }
#endif
  o=alb*df; { float l=dot(o,vec3(.3,.6,.1)); o*=1./(1.+max(l-.42,0.)*.9); o=mix(o,o*vec3(1.03,.985,.955),1.-hard); } // keeps colour in the lit side
  o+=sp*mix(1.,.5,hard)*mix(.35,1.,ao); o+=studio(reflect(-V,N),max(ro,.25))*(.02+.2*pow(1.-nv,4.))*(1.-ro)*ao*(1.-.6*hard);
  float e=pow(1.-nv,3.2)*(1.-hard)*ao*ao*uRim*smoothstep(.5,.02,dot(N,nz(vE))); // outline of the face, not the sides of the nose
  o+=(uMot*saturate(dot(N,RR)*1.1+.15)*1.05+uMot2*saturate(dot(N,RL)*1.1+.1)*.7)*e*mix(vec3(1.),alb,.35);
  }`+FEND;
const FCLOTH=`
${FCOM}
uniform sampler2D uNm;
vec3 bump(vec3 N,vec3 m){ vec3 a=dFdx(-vV), b=dFdy(-vV); vec2 s=dFdx(vU), t=dFdy(vU); vec3 p=cross(b,N), q=cross(N,a); vec3 T=p*s.x+q*t.x, B=p*s.y+q*t.y; float k=max(dot(T,T),dot(B,B)); return k<1e-18?N:nz(mat3(T,B,N)*vec3(m.xy*inversesqrt(k),m.z)); }
void main(){ float alpha=1.; vec3 N=nz(vN), V=nz(vV); if(!gl_FrontFacing)N=-N; vec3 nm=TX(uNm,vU).xyz; vec3 Ng=N; { vec2 m=nm.xy*2.-1.; N=bump(N,vec3(m,sqrt(max(.05,1.-dot(m,m))))); }
  vec3 alb=TX(uA,vU).rgb*max(vC.rgb,0.); float me=vX.x, fz=vX.y, ro=clamp(nm.z+(vX.w-.5)*1.2,.08,1.), ao=saturate(vC.a)*(gl_FrontFacing?1.:.45), nv=saturate(dot(N,V))+1e-3, sh=sunShadow();
  vec3 f0=mix(vec3(.04),alb,me), dc=alb*(1.-me), df=hemi(N)*RECIPROCAL_PI*ao*1.05, sp=vec3(0.); float a=max(ro*ro,.02); { vec3 nx=dFdx(N), ny=dFdy(N); float k=min(.5*(dot(nx,nx)+dot(ny,ny)),.36); a=min(1.,sqrt(a*a+k)); ro=sqrt(a); } // small links blur instead of sparkle
#define LIT(Ld,Lc,S) { vec3 L_=Ld; float nl=dot(N,L_), nl0=saturate(nl); df+=Lc*RECIPROCAL_PI*saturate((nl+.14+fz*.25)/(1.14+fz*.25))*S; if(nl0>0.){ vec3 H=normalize(L_+V); float nh=saturate(dot(N,H)), vh=saturate(dot(V,H)); vec3 fr=f0+(1.-f0)*pow(1.-vh,5.); sp+=Lc*nl0*S*fr*D(nh,a)*Vis(nl0,nv,a); } }
#if NUM_DIR_LIGHTS > 0
  LIT(directionalLights[0].direction,directionalLights[0].color,sh)
#endif
  float ka=mix(.45,1.,ao)*.62; LIT(KD,uKey,ka)
  df+=uFill*RECIPROCAL_PI*saturate(dot(N,FD)*.7+.3)*ao*.8;
#if NUM_POINT_LIGHTS > 0
  for(int i=0;i<NUM_POINT_LIGHTS;i++){ IncidentLight l; getPointLightInfo(pointLights[i],-vV,l); if(l.visible)LIT(l.direction,l.color,ao) }
#endif
  float g=pow(1.-nv,3.); vec3 o=dc*df; o/=1.+max(0.,max(o.r,max(o.g,o.b))-.55)*.9; /* white canvas and denim keep their texture */ sp+=studio(reflect(-V,N),ro)*(f0+(max(vec3(1.-ro),f0)-f0)*g*g)*mix(.35,1.,ao)*mix(.7,1.25,me); sp=mix(sp,vec3(dot(sp,vec3(.3,.59,.11))),me*.35); o+=sp/(1.+max(sp.r,max(sp.g,sp.b))*mix(.22,.5,me));
  o+=(sqrt(alb+.002)*.5+.06)*fz*pow(1.-nv,2.2)*(df+uKey*.12)*1.5; // fuzz catches the light at the edges
  float e=pow(1.-nv,3.)*mix(.25,1.,ao)*uRim*(1.-.8*me); o+=(uMot*saturate(dot(Ng,RR)*1.1+.15)+uMot2*saturate(dot(Ng,RL)*1.1+.1)*.6)*e*(.25+sqrt(alb)*.9)*1.1;
  o+=alb*mix(uMot,vec3(1.),.25)*vX.z*(2.2+uBeat*1.6);
  `+FEND;
const FSTRAND=`
#define STRAND
${FCOM}
varying vec3 vT; varying float vF;
void main(){ vec4 t=TX(uA,vU); float fz=vF, a=t.a; a=mix((a-.5)/max(fwidth(a),.004)+.5,a*1.25,.22+fz*.78); if(uMS>.5?a<.04:a<.5)discard; float alpha=saturate(a);
  vec3 N=nz(vN), V=nz(vV), T=nz(vT), B=max(vC.rgb,0.); T=nz(T-N*dot(T,N)*.35);
  float ao=saturate(vC.a), dep=t.g, id=t.b, sh=sunShadow(); vec3 alb=B*(.72+.46*t.r)*(.89+.2*id); alb*=mix(.6,1.,dep); float back=smoothstep(-1.,.6,dot(N,V)), occ=ao*mix(.5,1.,back)*mix(.7,1.,dep);
  float s1=(id-.5)*.2+(t.r-.5)*.12; vec3 T1=normalize(T+N*(-.09+s1)), T2=normalize(T+N*(.13+s1*1.3)); float mx=max(alb.r,max(alb.g,alb.b)); vec3 tint=mix(vec3(1.),alb/(mx+.004),.8)*pow(mx,.42), df=hemi(N)*RECIPROCAL_PI*occ, sp=vec3(0.), tr=vec3(0.); float hk=1.-fz*.85;
#define HAIR(Ld,Lc,S) { vec3 L_=Ld; float tl=dot(T,L_), nl=dot(N,L_); float dk=sqrt(max(0.,1.-tl*tl)), dd=mix(saturate((nl+.35)/1.35),dk*saturate(nl*.8+.6),.45); df+=Lc*RECIPROCAL_PI*dd*S; vec3 H=normalize(L_+V); float h1=dot(T1,H), h2=dot(T2,H), at=smoothstep(-.35,.45,nl); \\
    float p1=pow(sqrt(max(0.,1.-h1*h1)),110.), p2=pow(sqrt(max(0.,1.-h2*h2)),18.); sp+=Lc*S*at*hk*(p1*(.015+.11*t.r*t.r)*vec3(1.)+p2*.15*tint*(.3+.9*t.r)); tr+=Lc*S*pow(saturate(dot(-L_,V)),5.)*dk*tint*.3; }
#if NUM_DIR_LIGHTS > 0
  HAIR(directionalLights[0].direction,directionalLights[0].color,sh*occ)
#endif
  HAIR(KD,uKey*.72,occ)
  HAIR(RR,uMot*.75*uRim,occ*(.4+.6*back))
  HAIR(RL,uMot2*.6*uRim,occ*(.4+.6*back))
  df+=uFill*RECIPROCAL_PI*saturate(dot(N,FD)*.6+.4)*occ;
#if NUM_POINT_LIGHTS > 0
  for(int i=0;i<NUM_POINT_LIGHTS;i++){ IncidentLight l; getPointLightInfo(pointLights[i],-vV,l); if(l.visible)df+=l.color*RECIPROCAL_PI*saturate(dot(N,l.direction)*.7+.3)*occ; }
#endif
  df+=(uKey*.055+uMot*.05*uRim+hemi(vec3(0.,1.,0.))*.05)*(1.-back)*ao*(.4+.6*t.r)*(1.+dep); // light seeping through from the far side
  float nv=saturate(dot(N,V)), e=pow(1.-nv,2.6)*mix(.22,1.,smoothstep(-.45,.1,dot(N,V)))*uRim*ao; vec3 o=alb*df+sp+tr; o+=(uMot*saturate(dot(N,RR)+.2)+uMot2*saturate(dot(N,RL)+.2)*.7)*e*(tint*.6+.05)*(.4+t.r)*.7*mix(1.,.6,fz);
  o+=fz*(.2+.8*dep)*(alb*.12+.006+.012*t.r)*(uKey*(.35+.65*saturate(dot(N,KD)))+hemi(N))*(.35+(1.-nv))*ao; // soft pile: tips glow, deeper fur stays dark o+=alb*uMot*vX.x*2.5;
  `+FEND;
const VDEP=`#include <common>
${VSKIN}
void main(){ vec4 r,d; bones(r,d); gl_Position=projectionMatrix*modelViewMatrix*vec4(dq(r,d,uLo+aP.xyz*uSc),1.); }`;
const FDEP=`#include <common>
#include <packing>
void main(){ gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }`;
// ---------- aura: halo, floor glow, light shaft and particles in one additive draw ----------
const VAURA=`
#include <common>
#include <fog_pars_vertex>
attribute vec4 aS; uniform float uTime,uStr,uBeat,uAsp; varying vec2 vP; varying vec4 vS; varying float vK;
float h1(float n){ return fract(sin(n*127.1+aS.x*311.7)*43758.5453); }
void main(){ vec2 c=position.xy; float ty=position.z; vP=c; vS=aS; vK=ty; vec4 mv; float sc=length(modelMatrix[1].xyz);
  if(ty<.5){ mv=modelViewMatrix*vec4(0.,1.52,-.12,1.); mv.xyz+=normalize(mv.xyz)*.34*sc; mv.xy+=c*.86*sc; vS.x=mix(.4,1.,smoothstep(1.2,4.5,-mv.z/sc*projectionMatrix[1][1]*.27)); } // quieter in close-ups
  else if(ty<1.5) mv=modelViewMatrix*vec4(c.x*.58,.012,c.y*.58,1.);
  else if(ty<2.5){ mv=modelViewMatrix*vec4(0.,c.y*1.5+1.5,-.1,1.); mv.xyz+=normalize(mv.xyz)*.5*sc; mv.x+=c.x*.62*sc*(1.25-c.y*.35); }
  else { float ra=mix(.06,.16,aS.y), u=uTime*ra+aS.z, cy=floor(u), t=fract(u), a=(h1(cy)+aS.w)*6.2832, R=mix(.42,.85,h1(cy+3.)), y, z=mix(.35,1.,aS.y*aS.y); vec3 q; float al=smoothstep(0.,.18,t)*smoothstep(1.,.7,t);
#if MOTIF==0
    u=uTime*mix(.5,1.6,aS.y)+aS.z; cy=floor(u); t=fract(u); a=h1(cy)*6.2832; y=mix(.1,2.1,h1(cy+7.))+t*.12; R=mix(.38,.8,h1(cy+3.)); a+=t*.25; al=step(.35,h1(cy+5.))*pow(1.-t,1.5)*(.55+.45*sin(t*60.)); z*=.03+.05*pow(1.-t,3.);
#elif MOTIF==1
    y=mix(.2,1.7,h1(cy+7.))+t*.45+sin(uTime*2.+aS.x*20.)*.03; R=.35+t*.55; z*=.026*(1.+uBeat*.5);
#elif MOTIF==2
    y=2.2-t*1.9; a+=t*1.4; al*=pow(.5+.5*sin(uTime*mix(4.,9.,aS.y)+aS.x*60.),3.)*1.3; z*=.05;
#elif MOTIF==3
    y=2.25-t*2.1; a+=t*1.1+sin(uTime*.8+aS.x*30.)*.25; z*=.058;
#elif MOTIF==4
    a=aS.w*6.2832+uTime*.05*mix(.5,1.5,aS.y); y=mix(.35,2.1,aS.z)+sin(uTime*.3+aS.x*30.)*.04; R=mix(.5,.9,aS.y); al=.35+.65*pow(.5+.5*sin(uTime*mix(.7,1.8,aS.z)+aS.x*60.),2.); z*=.06;
#else
    y=.05+t*2.; a+=t*2.2; R*=1.-.25*t; z*=.05*(1.-t*.4);
#endif
    q=vec3(sin(a)*R,y,cos(a)*R); mv=modelViewMatrix*vec4(q,1.); vec4 hd=modelViewMatrix*vec4(0.,1.55,0.,1.); if(mv.z>hd.z)al*=smoothstep(.16,.34,length((mv.xy-hd.xy)/sc)); // never in front of the face
#if MOTIF==5 || MOTIF==3
    float ro=uTime*(aS.y-.5)*2.+aS.x*30.; c=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*c;
#endif
    mv.xy+=c*z*sc; vK=3.+al; }
  gl_Position=projectionMatrix*mv; vec4 mvPosition=mv;
#include <fog_vertex>
}`;
const FAURA=`
#include <common>
#include <fog_pars_fragment>
uniform float uTime,uStr,uBeat; uniform vec3 uMot,uMot2,uFt[4]; varying vec2 vP; varying vec4 vS; varying float vK;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.17; }
vec2 ln(float d,float w){ d=abs(d); float v=max(w*.72,fwidth(d)*.8); return vec2(exp(-d*d/(v*v))*min(1.,w*.72/v+.15),w*1.4/(d+w*1.4)*.42*smoothstep(.5,.0,d)); } // x crisp core, y soft glow
float sg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a, e=b-a; return length(q-e*saturate(dot(q,e)/dot(e,e))); }
float st5(vec2 p,float r,float rf){ const vec2 k1=vec2(.809016994375,-.587785252292), k2=vec2(-k1.x,k1.y); p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=r; vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
float spark(vec2 p){ float r=length(p); vec2 q=abs(p); return exp(-r*r*18.)*1.4+max(0.,1.-r)*(.035/(q.x+.035)*pow(max(0.,1.-q.y),3.)+.035/(q.y+.035)*pow(max(0.,1.-q.x),3.))*.55; }
void main(){ vec2 p=vP; float r=length(p), T=uTime; vec3 c=vec3(0.), hot=mix(uMot,vec3(1.),.55);
  if(vK<.5){ float a=atan(p.y,p.x), ed=smoothstep(1.,.72,r); vec2 dir=p/max(r,1e-3), l=vec2(0.); float soft=exp(-r*r*3.2)*.34;
#if MOTIF==0
    for(int i=0;i<3;i++){ float f=float(i), s=floor(T*(7.+f*3.))*1.7+f*11., j=(n3(vec3(dir*(3.+f*2.),s))-.5)*.15+(n3(vec3(dir*(9.+f*4.),s))-.5)*.07; float k=.45+.55*h3(vec3(s,f,2.)); l+=ln(r-.6-j,.0085)*k*(i==0?1.:.55); }
    for(int i=0;i<4;i++){ float f=float(i), s=floor(T*4.+f*.37)+f*17.; if(h3(vec3(s,3.,f))>.5){ float b=h3(vec3(s,f,1.))*6.2832; vec2 d=vec2(cos(b),sin(b)); float x=dot(p,d), y=dot(p,vec2(-d.y,d.x)); y+=(n3(vec3(x*14.,s,0.))-.5)*.14*smoothstep(.55,.75,x); l+=ln(y,.007)*step(.58,x)*smoothstep(.95,.7,x)*fract(-T*4.-f*.37)*.9; } }
    l+=ln(r-.6,.05)*vec2(.12,.5);
#elif MOTIF==1
    for(int i=0;i<4;i++){ float ph=fract(T*.16+float(i)*.25), R=.44+.54*ph; l+=ln(r-R,.007+.012*ph)*(1.-ph)*smoothstep(0.,.12,ph)*.75; }
    float N=72., id=floor((a/6.2832+.5)*N), u=fract((a/6.2832+.5)*N)-.5, m=abs(id-N*.5+.5); float h=.025+.17*pow(n3(vec3(m*.38,T*1.3,2.)),1.5)*(.65+.7*uBeat); float x=r-.6; l.x+=smoothstep(.36,.2,abs(u))*smoothstep(-.012,.0,x)*smoothstep(h,h-.02,x)*.8; l.y+=smoothstep(h+.1,.0,x)*smoothstep(-.06,0.,x)*.22; l+=ln(r-.585,.006)*.8;
#elif MOTIF==2
    float s=st5(p*vec2(1.,1.)-vec2(0.,-.02),.8,.46); l+=ln(s,.011); l+=ln(s+.085,.005)*.55; float ry=pow(n3(vec3(dir*5.,T*.12)),2.)*.8+pow(n3(vec3(dir*13.,-T*.2)),3.)*.7; soft+=ry*.62*smoothstep(1.,.2,r)*smoothstep(.12,.5,r); l+=ln(r-.86,.004)*.3; soft+=smoothstep(.0,-.5,s)*.16;
#elif MOTIF==3
    float ro=T*.05, b=a+ro+.5236; float f=abs(mod(b,1.0472)-.5236); vec2 q=r*vec2(cos(f),sin(f)); float d=sg(q,vec2(.36,0.),vec2(.92,0.)); d=min(d,sg(q,vec2(.52,0.),vec2(.60,.13))); d=min(d,sg(q,vec2(.64,0.),vec2(.73,.13))); d=min(d,sg(q,vec2(.77,0.),vec2(.825,.075)));
    l+=ln(d,.0075); l+=ln(dot(q,vec2(.866,.5))-.40,.006)*.7; l+=ln(dot(q,vec2(.866,.5))-.56,.004)*.4; float fr=pow(n3(vec3(p*16.,1.)),2.); l.x*=.65+.7*fr; soft+=smoothstep(.2,-.1,d)*.10*(.4+fr)*smoothstep(.25,.5,r);
#elif MOTIF==4
    vec2 cc=vec2(.235,.13); float d=max(r-.68,.60-length(p-cc)), in_=smoothstep(.012,-.012,d); float tx=.72+.4*fb(vec3(p*5.,2.)); l.x+=in_*tx*(.55+.5*smoothstep(.4,.68,r)); l.y+=.05/(max(d,0.)+.09)*.55; l+=ln(r-.68,.004)*.45; for(int i=0;i<5;i++){ float f=float(i), b=T*.06*(1.+f*.2)+f*2.1; vec2 q=p-vec2(cos(b),sin(b))*(.68+.16*step(2.5,f)); l.x+=spark(q*13.)*step(length(q),.08)*(.6+.4*sin(T*1.7+f*4.)); } l+=ln(r-.84,.003)*.22;
#else
    float x=r-.5; vec3 q=vec3(dir*2.6,0.); float f=fb(vec3(p*3.4+vec2(0.,-T*.75),T*.25)), g=fb(vec3(p*7.-vec2(0.,T*1.4),T*.4)); float h=.13+.42*f*f*(1.05+.45*dir.y)+.05*uBeat; float fl=smoothstep(h,h*.15,x)*smoothstep(-.05,.02,x)*(.45+.95*g); float tip=saturate(x/h); c+=mix(mix(vec3(1.,.82,.72),uMot,smoothstep(0.,.45,tip)),vec3(1.,.22,.12),smoothstep(.55,1.,tip)*.6)*fl*.85; l+=ln(x+.005,.008)*.7; l.y+=fl*.25;
#endif
    l*=.62+.76*fb(vec3(dir*2.2,T*.22+r*1.5)); c+=hot*l.x*.55+uMot*(l.y*.36+soft*.62); c*=ed*(1.+uBeat*.18)*vS.x; }
  else if(vK<1.5){ float a=atan(p.y,p.x); float g=exp(-r*r*4.5)*.75+exp(-pow((r-.62)/.05,2.))*.22+exp(-pow((r-.86-.03*uBeat)/.012,2.))*.7; g+=exp(-pow((r-.76)/.018,2.))*step(.5,fract(a*24./6.2832+T*.05))*.28; c=mix(uMot,vec3(1.),.1)*g*smoothstep(1.,.88,r)*.34; }
  else if(vK<2.5){ float x=abs(p.x), y=p.y*.5+.5; float st=.65+.6*n3(vec3(p.x*7.,T*.15,1.))*n3(vec3(p.x*19.,-T*.1,4.)); c=mix(uMot,vec3(1.),.25)*exp(-x*x*5.)*smoothstep(1.,.35,x)*st*(smoothstep(1.,.25,y)*.7+.3)*smoothstep(1.,.75,y)*smoothstep(0.,.22,y)*.2; }
  else { float al=vK-3.; if(al<=.004)discard; float k;
#if MOTIF==5
    if(vS.y>.45){ vec2 q=p*vec2(1.9,1.); q.x+=q.y*q.y*.5; float d=length(q)-.8*(1.-.35*p.y); k=smoothstep(.12,-.25,d)*(.55+.45*p.y); c=mix(uMot,vec3(1.,.75,.82),.35+.3*p.y)*k*.95; } else { k=exp(-r*r*7.); c=mix(vec3(1.,.42,.2),vec3(1.,.85,.6),k)*k*1.7; }
#elif MOTIF==3
    if(vS.y>.5){ float f=abs(mod(atan(p.y,p.x),1.0472)-.5236); vec2 q=r*vec2(cos(f),sin(f)); float d=min(sg(q,vec2(0.),vec2(.9,0.)),min(sg(q,vec2(.45,0.),vec2(.62,.25)),sg(q,vec2(.68,0.),vec2(.8,.18)))); k=smoothstep(.09,.03,d)*.8+exp(-r*r*5.)*.3; } else k=exp(-r*r*6.); c=mix(uMot,vec3(1.),.65)*k*smoothstep(1.,.8,r);
#elif MOTIF==1
    k=exp(-r*r*8.)*1.2+exp(-pow((r-.7)/.1,2.))*.35; c=hot*k*smoothstep(1.,.85,r);
#else
    k=spark(p); c=hot*k*1.35*smoothstep(1.,.8,r);
#endif
    c*=al; }
  float sh=0.; if(vK>.5&&vK<1.5){ vec2 q=p*.58; float k=0.; for(int i=0;i<2;i++){ vec3 a=uFt[i*2],b=uFt[i*2+1]; vec2 ab=b.xz-a.xz,ap=q-a.xz; float d=length(ap-ab*clamp(dot(ap,ab)/max(dot(ab,ab),1e-5),-.25,1.35)), l=max(0.,min(a.y,b.y)), w=.05+l*.5; k=max(k,exp(-d*d/(w*w))/(1.+l*14.)); } sh=1.-(1.-.72*k)*(1.-.3*exp(-dot(q,q)*9.)); sh*=smoothstep(1.,.8,r); } // the shoes darken the floor they stand on
  c*=uStr*(1.-sh*.6); gl_FragColor=vec4(c,sh);
#ifdef USE_FOG
  gl_FragColor.rgb*=exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
#endif
}`;
let auraG; function auraGeo(){ if(auraG)return auraG; const P=[],Q=[],I=[]; let s=5; const rn=()=>(s=s*16807%2147483647)/2147483647; const add=(t,o)=>{const n=P.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,t);Q.push(...o);}I.push(n,n+1,n+2,n,n+2,n+3);}; add(2,[0,0,0,0]);add(0,[0,0,0,0]);add(1,[0,0,0,0]);for(let i=0;i<44;i++)add(3,[rn(),rn(),rn(),rn()]); auraG=new THREE.BufferGeometry(); auraG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));auraG.setAttribute('aS',new THREE.Float32BufferAttribute(Q,4));auraG.setIndex(I);auraG.boundingSphere=new THREE.Sphere(new V3(0,1.2,0),1.8); return auraG; }

// ---------- loading ----------
const T8={u8:Uint8Array,i8:Int8Array,u16:Uint16Array,i16:Int16Array};
async function bin(url){ const r=await fetch(url); if(!r.ok)throw new Error(`${url}: ${r.status}`); let b=await r.arrayBuffer(); const m=new Uint8Array(b,0,2); // some hosts already unpack gzip on the way
  if(m[0]===31&&m[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const u=new Uint8Array(b); if(u[0]!==71||u[1]!==68||u[2]!==83)throw new Error(url+': not a goddess file'); const n=new DataView(b).getUint32(4,true), h=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n))), o=8+n; h.a={};
  for(const k in h.buf){ const {o:at,n:c,c:w,t,d,m=1}=h.buf[k], A=T8[t], wide=A.BYTES_PER_ELEMENT===2, U=wide?new Uint16Array(c*w):new Uint8Array(c*w); let p=o+at;
    for(let j=0;j<w;j++){ let v=0; if(wide){ for(let i=0,q=j;i<c;i++,q+=w){ const z=u[p+i]|u[p+c+i]<<8; if(d)U[q]=v=v+((z>>1)^-(z&1)); else U[q]=z; } p+=c*2; if(m>1)for(let i=j;i<U.length;i+=w)U[i]*=m; } else { for(let i=0,q=j;i<c;i++,q+=w){ const z=u[p+i]; if(d)U[q]=v=v+((z>>1)^-(z&1)); else U[q]=z; } p+=c; } }
    h.a[k]=new A(U.buffer); h.a[k].w=w; } return h; }
async function img(url){ const r=await fetch(url); if(!r.ok)throw new Error(`${url}: ${r.status}`); return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}); }
const setup=(t,srgb)=>{ t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; };
async function tex(url,srgb){ const b=await img(url), t=new THREE.Texture(b); t.flipY=false; t.onUpdate=()=>{ b.close?.(); t.onUpdate=null; }; return setup(t,srgb); }
// strand atlas: RGB in the top half, coverage in the bottom half. Mips keep the share of covered pixels, so hair does not thin out far away.
async function strandTex(url){ const b=await img(url), z=b.width, c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(z,z*2):Object.assign(document.createElement('canvas'),{width:z,height:z*2}), g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(b,0,0); const s=g.getImageData(0,0,z,z*2).data; b.close?.();
  let d=new Uint8Array(z*z*4); for(let i=0,n=z*z;i<n;i++){d[i*4]=s[i*4];d[i*4+1]=s[i*4+1];d[i*4+2]=s[i*4+2];d[i*4+3]=s[(i+n)*4];}
  const cov=(a,k)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]*k>=127.5)n++;return n/(a.length/4);}, want=cov(d,1), mips=[{data:d,width:z,height:z}]; let w=z;
  while(w>1){ const h=w>>1,e=new Uint8Array(h*h*4); for(let y=0;y<h;y++)for(let x=0;x<h;x++){ const o=(y*h+x)*4,a=((y*2)*w+x*2)*4,b=a+4,c=a+w*4,q=c+4,aa=d[a+3]+1,ab=d[b+3]+1,ac=d[c+3]+1,ad=d[q+3]+1,t=aa+ab+ac+ad; for(let k=0;k<3;k++)e[o+k]=(d[a+k]*aa+d[b+k]*ab+d[c+k]*ac+d[q+k]*ad)/t; e[o+3]=(t-4)/4; }
    d=e; w=h; let m=e; if(w>=8){ let lo=.5,hi=4; for(let i=0;i<9;i++){const k=(lo+hi)/2; if(cov(e,k)<want)lo=k; else hi=k;} const k=(lo+hi)/2; m=e.slice(); for(let i=3;i<m.length;i+=4)m[i]=Math.min(255,m[i]*k); } mips.push({data:m,width:w,height:w}); }
  const t=new THREE.DataTexture(mips[0].data,z,z); t.mipmaps=mips; setup(t,false); t.generateMipmaps=false; t.needsUpdate=true; return t; }
const flat=(r,g,b,a,srgb)=>{ const t=new THREE.DataTexture(new Uint8Array([r,g,b,a]),1,1); t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace; t.needsUpdate=true; return t; };

/** Loads everything in parallel. Resolves to {zoktay:Goddess,…}; rejects if any file is missing or broken, so the game can keep its old models. */
export async function loadGoddesses(base='models/',keys=KEYS){
  if(typeof DecompressionStream==='undefined')throw new Error('no gzip support'); const opt=p=>p.catch(()=>null);
  const [strand,mot,...g]=await Promise.all([strandTex(base+'strand.webp'),opt(bin(base+'motion.bin')),...keys.map(k=>Promise.all([bin(`${base}${k}.bin`),tex(`${base}${k}_sk.webp`,true),tex(`${base}${k}_a.webp`,true),tex(`${base}${k}_n.webp`,false)]))]);
  const M=mot&&motionData(mot), out={}; keys.forEach((k,i)=>out[k]=new Goddess(k,g[i][0],{sk:g[i][1],a:g[i][2],n:g[i][3],strand},M,i)); return out; }

// ---------- motion ----------
const motionData=h=>{ const m={fps:h.fps,bones:h.bones,clips:{},extra:h.extra}; for(const n in h.clips)m.clips[n]={...h.clips[n],name:n,q:h.a[n+'_q'],p:h.a[n+'_p'],nb:h.bones.length}; return m; };
const smooth=t=>t*t*(3-2*t);
// Quaternion helpers on flat arrays, so a frame allocates nothing.
function qm(o,i,a,j,b,k){ const x=a[j],y=a[j+1],z=a[j+2],w=a[j+3],X=b[k],Y=b[k+1],Z=b[k+2],W=b[k+3]; o[i]=w*X+x*W+y*Z-z*Y; o[i+1]=w*Y-x*Z+y*W+z*X; o[i+2]=w*Z+x*Y-y*X+z*W; o[i+3]=w*W-x*X-y*Y-z*Z; }
const R=new Float32Array(3); // result of rot()
function rot(q,i,x,y,z){ const a=q[i],b=q[i+1],c=q[i+2],w=q[i+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x); R[0]=x+w*tx+b*tz-c*ty; R[1]=y+w*ty+c*tx-a*tz; R[2]=z+w*tz+a*ty-b*tx; }
const Q=new Float32Array(16);
function setEuler(o,i,x,y,z){ const a=Math.cos(x/2),b=Math.cos(y/2),c=Math.cos(z/2),d=Math.sin(x/2),e=Math.sin(y/2),f=Math.sin(z/2); o[i]=d*b*c+a*e*f; o[i+1]=a*e*c-d*b*f; o[i+2]=a*b*f+d*e*c; o[i+3]=a*b*c-d*e*f; }
function preMul(q,i,j){ qm(Q,12,Q,j,q,i); q[i]=Q[12];q[i+1]=Q[13];q[i+2]=Q[14];q[i+3]=Q[15]; }
const SN=['idle','dance','greet','finale'];
const wn=x=>Math.sin(x)*.55+Math.sin(x*2.13+1.3)*.28+Math.sin(x*4.7+.6)*.17;

const STEP=1/60, DAMP=2;
export class Goddess {
  constructor(k,h,t,motion,index=0){
    this.k=k; this.h=h; this.t=t; this.motion=motion; this.seed=index*1.713+.37; this.root=new THREE.Group(); this.root.name=k; this.root.visible=true; this.lod=-1; this.level=0; this.time=index*3.1; this.auraK=1;
    const n=this.n=h.names.length; this.ix=Object.fromEntries(h.names.map((b,i)=>[b,i])); this.par=Int16Array.from(h.parent); this.rest=Float32Array.from(h.head.flat());
    this.lq=new Float32Array(n*4); this.wq=new Float32Array(n*4); this.wp=new Float32Array(n*3); for(let i=0;i<n;i++)this.lq[i*4+3]=this.wq[i*4+3]=1; this.pel=new Float32Array(3); this.sole=h.sole||0;
    this.bt=new Float32Array(n*8); this.leg=Array.from({length:8},()=>new THREE.Vector4()); this.arm=Array.from({length:4},()=>new THREE.Vector4()); this.btex=new THREE.DataTexture(this.bt,n*2,1,THREE.RGBAFormat,THREE.FloatType); this.btex.needsUpdate=true;
    this.build(); this.buildPhysics(); this.initMotion(); this.initFace(); this.root.updateMatrixWorld(); this.pm=new THREE.Matrix4(); this.first=true; this.update(1e-3,{}); }

  // ---- meshes ----
  build(){ const h=this.h,a=h.a,mot=new THREE.Color(MOTIF[this.k]),hs={h:0,s:0,l:0}; mot.getHSL(hs); const m2=new THREE.Color({zoktay:'#8f7bff',sueda:'#7fe8ff',mina:'#ff8a5c',esin:'#8fd0ff',hilal:'#8a9bff',lidya:'#ffa25c'}[this.k]).multiplyScalar(1.2); this.mot=mot; const M=mot.clone().multiplyScalar(1.7);
    const B=(k,n,norm=false)=>new THREE.BufferAttribute(a[k],n,norm), at={aP:B('P',4),aN:B('N',2,true),aU:B('U',2,true),aJ:B('J',4),aW:B('W',4,true),aC:B('C',4,true),aX:B('X',4,true)}, ind=new THREE.BufferAttribute(a.I,1); this.dis=[this.btex];
    const morph=h.morph, W=1024; let mt=null; if(morph){ const cnt=morph.n,H=Math.ceil(cnt*10/W),d=new Uint16Array(W*H*4),hf=THREE.DataUtils.toHalfFloat; for(let m=0;m<5;m++)for(let i=0;i<cnt;i++){const o=(i*10+m*2)*4,s=(m*cnt+i)*3;for(let c=0;c<3;c++){d[o+c]=hf(a.MP[s+c]/32767*morph.s);d[o+4+c]=hf(a.MN[s+c]/127*2);}} mt=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType); mt.needsUpdate=true; this.dis.push(mt); }
    this.face=new Float32Array(5); const U=THREE.UniformsUtils.merge([THREE.UniformsLib.lights,THREE.UniformsLib.fog]); this.rimU={value:1}; this.shU={value:.75};
    const mk=(kind,fs,o,tex,uv)=>{ const u={}; for(const q in U)u[q]={value:U[q].value}; Object.assign(u,{uB:{value:this.btex},uSc:{value:h.sc},uLo:{value:new V3(...h.lo)},uUV:{value:new THREE.Vector4(...uv)},uA:{value:tex},uMot:{value:M},uMot2:{value:m2},uKey:LOOK.key,uFill:LOOK.fill,uRim:LOOK.rimK,uTime:LOOK.uTime,uBeat:LOOK.uBeat,uMS:LOOK.uMS,uShK:this.shU,uLeg:{value:this.leg},uArm:{value:this.arm},uShZ:{value:0}},o.u); const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:(kind==='skin'?'#define SKIN\n':kind==='cloth'&&h.leg?.length?'#define CLOTH\n':kind==='strand'?'#define STRAND\n':'')+VS,fragmentShader:fs,lights:true,fog:true,side:kind==='skin'?THREE.FrontSide:THREE.DoubleSide,alphaToCoverage:kind==='strand'}); m.name='goddess-'+kind; this.dis.push(m); return m; };
    const dep=new THREE.ShaderMaterial({vertexShader:VDEP,fragmentShader:FDEP,uniforms:{uB:{value:this.btex},uSc:{value:h.sc},uLo:{value:new V3(...h.lo)}}}); dep.name='goddess-depth'; this.dis.push(dep);
    const t=this.t, e=h.eye||[.5,.5,.1,.2]; this.mats={ skin:h.uv.skin&&mk('skin',FSKIN,{u:{uMT:{value:mt},uM:{value:this.face},uEye:{value:new THREE.Vector4(...e)},uSk:{value:new THREE.Vector4(.85,.58,.48,.5)},uShK:{value:.55},uShZ:{value:.5/69}}},t.sk,h.uv.skin||[0,0,1,1]), cloth:h.uv.cloth&&mk('cloth',FCLOTH,{u:{uNm:{value:t.n}}},t.a,h.uv.cloth||[0,0,1,1]), strand:h.uv.strand&&mk('strand',FSTRAND,{u:{uShZ:{value:.12/69}}},t.strand,h.uv.strand||[0,0,1,1]) };
    this.mesh={}; const bs=new THREE.Sphere(new V3(0,.95,0),1.25), sh=h.ranges.shadow; let first=true;
    for(const q of['skin','cloth','strand']){ if(!this.mats[q])continue; const g=new THREE.BufferGeometry(); for(const x in at)g.setAttribute(x,at[x]); g.setIndex(ind); g.boundingSphere=bs; const m=new THREE.Mesh(g,this.mats[q]); m.name=this.k+'-'+q; m.receiveShadow=true; this.mesh[q]=m; this.root.add(m); this.dis.push(g);
      if(first){ first=false; m.castShadow=true; m.customDepthMaterial=dep; m.onBeforeShadow=(r,o,c,s,g)=>g.setDrawRange(sh[0],sh[1]); m.onAfterShadow=(r,o,c,s,g)=>this.range(q); m.onBeforeRender=(r,s,c)=>this.pick(r,c); } }
    const mic=this.k==='sueda'&&(this.motion?.extra?.mic||this.motion?.mic), hand=mic?this.ix[mic.bone]:undefined; if(hand!==undefined){ // same material as the clothes, its own small lathe
      const p=[0,1,2].map(i=>h.head[hand][i]+mic.grip[i]), one=c=>{ const x=new THREE.DataTexture(new Uint8Array(c),1,1); x.needsUpdate=true; this.dis.push(x); return x; };
      const m=mk('mic',FCLOTH,{u:{uNm:{value:one([128,128,128,255])},uLo:{value:new V3(...p)},uSc:{value:0}}},one([255,255,255,255]),[0,0,1,1]), g=micGeo(new V3(...mic.axis).normalize(),hand,mot); m.side=THREE.FrontSide; this.mic=new THREE.Mesh(g,m); this.mic.name='sueda-mic'; this.mic.frustumCulled=false; this.mic.visible=false; this.micK=0; this.dis.push(g); this.root.add(this.mic); }
    this.setLevel(0);
    this.auraU={uTime:LOOK.uTime,uBeat:LOOK.uBeat,uStr:{value:1},uMot:{value:mot},uMot2:{value:m2},uAsp:{value:1},uFt:{value:this.ft=Array.from({length:4},()=>new V3())},...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}; const am=new THREE.ShaderMaterial({vertexShader:VAURA,fragmentShader:FAURA,uniforms:this.auraU,defines:{MOTIF:KEYS.indexOf(this.k)},transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}); am.name='goddess-aura'; this.dis.push(am); this.aura=new THREE.Mesh(auraGeo(),am); this.aura.renderOrder=3; this.root.add(this.aura); }
  range(q){ const r=this.h.ranges[q+this.level]; this.mesh[q].geometry.setDrawRange(r[0],r[1]); }
  setLevel(l){ this.level=l; for(const q in this.mesh)this.range(q); }
  pick(r,c){ const t=r.getRenderTarget(), H=t?t.height:r.domElement.height; LOOK.uMS.value=t&&t.samples>0?1:0; const e=this.root.matrixWorld.elements, v=c.matrixWorldInverse.elements, z=-(v[2]*e[12]+v[6]*e[13]+v[10]*e[14]+v[14]); this.px=1.7*this.root.scale.y*c.projectionMatrix.elements[5]*H*.5/Math.max(z,.1); const want=this.lod>=0?this.lod:this.level?(this.px>330?0:1):(this.px<290?1:0); if(want!==this.level)this.want=want; }
  show(v){ this.root.visible=v; }
  dispose(){ this.root.removeFromParent(); this.dis.forEach(d=>d.dispose()); for(const k in this.t)this.t[k].dispose(); }

  // ---- motion ----
  initMotion(){ const m=this.motion; this.w={idle:1,dance:0,greet:0,finale:0}; this.state='idle'; this.st={idle:0,dance:0,greet:0,finale:0}; this.lk=new Float32Array(6); this.tl=new V3(); this.idleT=this.seed*2.3; this.on=0; this.im=new THREE.Matrix4(); if(!m)return; this.bmap=Int16Array.from(m.bones.map(b=>this.ix[b]??-1)); const has=n=>m.clips[n], names=Object.keys(m.clips); const f=s=>has(`${s}_${this.k}`)||has(s)||m.clips[names.find(n=>n.startsWith(s))]; this.clip={idle:f('idle'),dance:f('dance')||f('idle'),greet:f('greet')||f('idle'),finale:f('finale')||f('dance')||f('idle')}; }
  sample(c,time,w,acc,si=0,fresh=true){ const sg=this.sg??=new Int8Array(4*64).fill(1); // blends clip c at time (s) into lq with running weight
    const fps=this.motion.fps, n=c.n, loop=c.loop!==false; let f=time*fps; const L=loop?n-1:n-1; f=loop?((f%L)+L)%L:clamp(f,0,n-1.001); const i=f|0, u=f-i, j=Math.min(i+1,n-1), q=c.q, nb=c.nb, A=i*nb*4, B=j*nb*4, k=w/(acc+w), lq=this.lq, S=1/32767;
    for(let b=0;b<nb;b++){ const d=this.bmap[b]*4; if(d<0)continue; const a=A+b*4,e=B+b*4; let x=(q[a]+(q[e]-q[a])*u)*S,y=(q[a+1]+(q[e+1]-q[a+1])*u)*S,z=(q[a+2]+(q[e+2]-q[a+2])*u)*S,r=(q[a+3]+(q[e+3]-q[a+3])*u)*S; if(acc>0){ const dt=lq[d]*x+lq[d+1]*y+lq[d+2]*z+lq[d+3]*r, gi=si*nb+b; if(fresh||dt*sg[gi]<-.45)sg[gi]=dt<0?-1:1; const s=k*sg[gi]; /* the way round is chosen once per fade: arms half a turn apart must not switch sides */ x=lq[d]*(1-k)+x*s;y=lq[d+1]*(1-k)+y*s;z=lq[d+2]*(1-k)+z*s;r=lq[d+3]*(1-k)+r*s; } const l=1/hyp(x,y,z,r); lq[d]=x*l;lq[d+1]=y*l;lq[d+2]=z*l;lq[d+3]=r*l; }
    const p=c.p, P=this.pel; for(let a=0;a<3;a++){ const v=(p[i*3+a]+(p[j*3+a]-p[i*3+a])*u)/16384; P[a]=acc>0?P[a]*(1-k)+v*k:v; } }
  placeholder(beat){ // until motion.bin exists: arms lowered, weight shift, bounce
    const L=this.lq, I=this.ix, s=(b,x,y,z)=>setEuler(L,I[b]*4,x,y,z), d=this.w.dance+this.w.finale, g=this.w.greet, t=this.time, b=beat*Math.PI, sw=Math.sin(b)*d+Math.sin(t*.9)*.35*(1-d), up=Math.abs(Math.sin(b))*d;
    s('clavicle_l',0,0,0);s('clavicle_r',0,0,0);s('pelvis',0,sw*.12,sw*.06); s('spine_01',.02,0,-sw*.05); s('spine_02',0,-sw*.1,-sw*.05); s('spine_03',0,-sw*.1,-sw*.03); s('head',0,0,sw*.06); s('thigh_l',-up*.25,0,-sw*.06-.02);s('calf_l',up*.45,0,0);s('foot_l',-up*.2,0,.02);s('thigh_r',-up*.25,0,-sw*.06+.02);s('calf_r',up*.45,0,0);s('foot_r',-up*.2,0,-.02);
    s('upperarm_l',.1-d*(.5+Math.sin(b)*.6),0,-.62+d*.5); s('upperarm_r',.1-d*(.5-Math.sin(b)*.6)-g*.3,0,.62-d*.5-g*1.9); s('lowerarm_l',-.1-d*1.1,0,0); s('lowerarm_r',-.1-d*1.1-g*.4,0,-g*(1.1+Math.sin(t*9)*.35));
    const r=this.rest,p=I.pelvis*3; this.pel[0]=r[p]+sw*.03;this.pel[1]=r[p+1]-up*.035;this.pel[2]=r[p+2]; }
  fk(){ const {par,rest,lq,wq,wp}=this, n=this.nb0, pe=this.ix.pelvis; for(let i=0;i<n;i++){ if(this.dyn[i])continue; const p=par[i]; if(p<0){ for(let a=0;a<4;a++)wq[i*4+a]=lq[i*4+a]; for(let a=0;a<3;a++)wp[i*3+a]=rest[i*3+a]; continue; } qm(wq,i*4,wq,p*4,lq,i*4); if(i===pe){ wp[i*3]=this.pel[0];wp[i*3+1]=this.pel[1]+this.sole;wp[i*3+2]=this.pel[2]; continue; } rot(wq,p*4,rest[i*3]-rest[p*3],rest[i*3+1]-rest[p*3+1],rest[i*3+2]-rest[p*3+2]); wp[i*3]=wp[p*3]+R[0];wp[i*3+1]=wp[p*3+1]+R[1];wp[i*3+2]=wp[p*3+2]+R[2]; } }

  // ---- gaze, blinking, expressions ----
  initFace(){ const r=()=>Math.random(); this.f={bt:1+r()*3,b:0,bd:0,sx:0,sy:0,st:r(),smile:.2,open:0,brow:0,syl:0,amp:0,ex:0,ey:0}; }
  headLook(dt,o){ const {wq,ix,lq,wp}=this, h=ix.head, c=ix.spine_03, w=this.w, l=this.lk, f=this.f; let ty=0,tp=0,on=0;
    rot(wq,h*4,0,0,1); const ay=Math.atan2(R[0],R[2]), ap=Math.asin(clamp(R[1],-1,1)); rot(wq,c*4,0,0,1); const cy=Math.atan2(R[0],R[2]);
    if(o.look){ this.tl.copy(o.look).applyMatrix4(this.im); const x=this.tl.x-wp[h*3], y=this.tl.y-wp[h*3+1]-.07, z=this.tl.z-wp[h*3+2]; ty=Math.atan2(x,z); tp=Math.atan2(y,hyp(x,z)); let dy=ty-cy; dy-=Math.round(dy/TAU)*TAU; on=1-smooth(clamp((Math.abs(dy)-1.15)/.6,0,1)); ty=cy+clamp(dy,-.95,.95); tp=clamp(tp,-.42,.5); }
    const k=1-Math.exp(-dt*6.5), wt=on*(w.idle*.8+w.greet*.92+w.dance*.4+w.finale*.45); l[2]+=(wt-l[2])*(1-Math.exp(-dt*3)); if(on){ l[3]+=(ty-l[3])*k; l[4]+=(tp-l[4])*k; }
    let dy=(l[3]-ay); dy-=Math.round(dy/TAU)*TAU; dy=clamp(dy,-1.1,1.1)*l[2]; const dp=clamp(l[4]-ap,-.6,.6)*l[2]*.85, n=ix.neck_01, p=this.par;
    for(const b of[n,h]){ const s=b===n?.38:.62; const x=Math.cos(ay+dy*.5), z=-Math.sin(ay+dy*.5), a=-dp*s*.5, sa=Math.sin(a); setEuler(Q,0,0,dy*s,0); Q[4]=x*sa;Q[5]=0;Q[6]=z*sa;Q[7]=Math.cos(a); qm(Q,8,Q,0,Q,4); // model space turn, then back into the parent's frame
      const q=p[b]*4; qm(wq,b*4,wq,q,lq,b*4); preMul(wq,b*4,8); Q[0]=-wq[q];Q[1]=-wq[q+1];Q[2]=-wq[q+2];Q[3]=wq[q+3]; qm(lq,b*4,Q,0,wq,b*4); if(b===n){ rot(wq,n*4,this.rest[h*3]-this.rest[n*3],this.rest[h*3+1]-this.rest[n*3+1],this.rest[h*3+2]-this.rest[n*3+2]); for(let a=0;a<3;a++)wp[h*3+a]=wp[n*3+a]+R[a]; } }
    // eyes finish what the head left over, plus small saccades
    f.st-=dt; if(f.st<0){ const far=Math.random()<.18; f.st=.35+Math.random()*(far?.5:2.2); f.sx=(Math.random()-.5)*(far?.34:.07); f.sy=(Math.random()-.5)*(far?.12:.04); }
    rot(wq,h*4,0,0,1); let ey=0,ep=0; if(on){ const hy=Math.atan2(R[0],R[2]),hp=Math.asin(clamp(R[1],-1,1)); ey=ty-hy; ey-=Math.round(ey/TAU)*TAU; ep=tp-hp; } ey=clamp(ey*on+f.sx,-.44,.44); ep=clamp(ep*on+f.sy,-.24,.2); const kk=1-Math.exp(-dt*32); f.ex+=(ey-f.ex)*kk; f.ey+=(ep-f.ey)*kk;
    if(ix.eye_l!==undefined){ setEuler(lq,ix.eye_l*4,-f.ey,f.ex+.012,0); setEuler(lq,ix.eye_r*4,-f.ey,f.ex-.012,0); } }
  expression(dt,beat){ const f=this.f, w=this.w, m=this.face; f.bt-=dt; if(f.bt<0){ f.bt=Math.random()<.16?.28:1.6+Math.random()*3.8; f.b=1e-4; } if(f.b>0){ f.b+=dt/.17; if(f.b>=1)f.b=0; } const b=f.b?(f.b<.38?smooth(f.b/.38):1-smooth((f.b-.38)/.62)):0;
    const sy=Math.floor(beat*2); if(sy!==f.syl){ f.syl=sy; const r=Math.sin(sy*12.9898+this.seed*7)*43758.5453, q=r-Math.floor(r); f.amp=q>.3?.35+q*.6:0; } const u=beat*2-sy, sing=(w.dance+w.finale*.75)*f.amp*Math.sin(Math.PI*Math.min(1,u*1.25))**1.2;
    const k=1-Math.exp(-dt*5), sl=.5+.5*Math.sin(this.time*.31+this.seed*4); f.smile+=((w.idle*(.16+.22*sl)+w.greet*.85+w.dance*.38+w.finale*.8)-f.smile)*k; f.open+=(sing*.42+w.greet*.14*Math.max(0,Math.sin(this.time*7))-f.open)*(1-Math.exp(-dt*22)); f.brow+=((w.greet*.5+sing*.35+Math.max(0,Math.sin(this.time*.43+this.seed*9)-.8)*1.5)-f.brow)*k;
    const lid=clamp(-f.ey*.7,0,.14)+f.smile*.05; m[0]=m[1]=Math.max(b,lid); m[2]=f.smile*(1-f.open*.35); m[3]=f.open; m[4]=f.brow; }

  // ---- hair and cloth: Verlet chains in model space, fixed 60 Hz steps ----
  buildPhysics(){ const h=this.h,ix=this.ix,rest=this.rest; this.dyn=new Uint8Array(this.n); const ch=this.ch=[]; let N=0;
    for(const c of h.chains){ const b=c.bones.map(x=>ix[x]); if(b.some(x=>x===undefined))continue; b.forEach(x=>this.dyn[x]=1); ch.push({b:Int16Array.from(b),p:this.par[b[0]],at:N,m:b.length,c}); N+=b.length+1; }
    this.nb0=this.n; const S=this.seg=new Float32Array(N*4), X=this.x=new Float32Array(N*3); this.xo=new Float32Array(N*3); this.xr=new Float32Array(N*3); const C=h.col, nc=C.length; this.col=C; this.cw=new Float32Array(nc*8); this.reff=new Float32Array(N*nc); const P0=new Float32Array(N*3);
    for(const c of ch){ const {b,m,at}=c, r=c.c.radius||.01; for(let i=0;i<=m;i++){ const o=(at+i)*3; for(let a=0;a<3;a++)P0[o+a]=i<m?rest[b[i]*3+a]:c.c.tip?c.c.tip[a]:P0[o-3+a]+(m>1?(P0[o-3+a]-P0[o-6+a])*.9:a===1?-.07:0); if(i){ const x=P0[o]-P0[o-3],y=P0[o+1]-P0[o-2],z=P0[o+2]-P0[o-1]; S[(at+i)*4]=x;S[(at+i)*4+1]=y;S[(at+i)*4+2]=z;S[(at+i)*4+3]=Math.max(hyp(x,y,z),1e-4); } }
      const y0=P0[at*3+1], low=c.c.kind!=='hair'&&y0<1.12, hang=c.hang=c.c.kind==='cloth'&&/pelvis|spine/.test(h.names[c.p]), s=clamp(c.c.stiffness??.3,0,1), d=clamp(c.c.damping??.3,0,1), hair=c.c.kind==='hair'; c.ks=hair?.012+.20*s*s:c.c.kind==='metal'?.004+.12*s*s:.02+.3*s*s; c.kv=1-(.022+.12*d); c.g=(c.c.gravity??1)*9.8*STEP*STEP; c.wk=(hair?1:c.c.kind==='metal'?.25:.6)*STEP*STEP; c.ph=at*.37+this.seed; c.lim=c.c.kind==='cloth'?.82:hair?.8:0; c.ls=Math.sqrt(1-c.lim*c.lim);
      for(let i=1;i<=m;i++)for(let j=0;j<nc;j++){ const q=C[j], n=h.names[q[0]]; const leg=/thigh|calf/.test(n), arm=/arm/.test(n); if((hair&&leg)||(low&&/head|neck|upperarm/.test(n))||(!low&&leg)){this.reff[(at+i)*nc+j]=0;continue;} const o=(at+i)*3; const D=this.segDist(P0[o],P0[o+1],P0[o+2],q,1); this.reff[(at+i)*nc+j]=Math.max(0,Math.min(leg&&hang?q[7]+.03:q[7]+r,D-(arm?.004:.001))) /* a hem or skirt keeps its distance from the legs: one chain stands for a whole panel */; } }
    this.acc=0; }
  segDist(x,y,z,c,o){ const ax=c[o],ay=c[o+1],az=c[o+2],bx=c[o+3]-ax,by=c[o+4]-ay,bz=c[o+5]-az,px=x-ax,py=y-ay,pz=z-az,l=bx*bx+by*by+bz*bz,t=l>1e-9?clamp((px*bx+py*by+pz*bz)/l,0,1):0; return hyp(px-bx*t,py-by*t,pz-bz*t); }
  settle(){ const {wq,wp,rest,seg,x,xo,xr}=this; for(const c of this.ch){ const p=c.p,o=c.at*3,b=c.b[0]*3; rot(wq,p*4,rest[b]-rest[p*3],rest[b+1]-rest[p*3+1],rest[b+2]-rest[p*3+2]); for(let a=0;a<3;a++)x[o+a]=wp[p*3+a]+R[a]; for(let i=1;i<=c.m;i++){ const s=(c.at+i)*4,q=(c.at+i)*3; rot(wq,p*4,seg[s],seg[s+1],seg[s+2]); for(let a=0;a<3;a++)x[q+a]=x[q-3+a]+R[a]; } } xo.set(x);xr.set(x); }
  // the root moved or turned: carry the chains along in the world, which is what gives them inertia
  carry(M){ const e=M.elements; for(const A of[this.x,this.xo,this.xr])for(let i=0;i<A.length;i+=3){ const x=A[i],y=A[i+1],z=A[i+2]; A[i]=e[0]*x+e[4]*y+e[8]*z+e[12];A[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];A[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]; } }
  step(wx,wy,wz){ const {wq,wp,rest,seg,x,xo,xr,cw,reff,col}=this, nc=col.length, t=this.pt+=STEP; xr.set(x);
    for(const c of this.ch){ const p=c.p,p4=p*4,o=c.at*3,m=c.m,b=c.b[0]*3; rot(wq,p4,rest[b]-rest[p*3],rest[b+1]-rest[p*3+1],rest[b+2]-rest[p*3+2]); x[o]=wp[p*3]+R[0];x[o+1]=wp[p*3+1]+R[1];x[o+2]=wp[p*3+2]+R[2];
      const gu=1+.8*wn(t*1.1+c.ph*.6)+.35*wn(t*3.1+c.ph*2.), sx=wn(t*1.7+c.ph*3.1)*.5, sz=wn(t*1.3+c.ph*4.3+2.)*.5; Q[0]=wq[p4];Q[1]=wq[p4+1];Q[2]=wq[p4+2];Q[3]=wq[p4+3]; const kv=c.kv,ks=c.ks;
      for(let i=1;i<=m;i++){ const q=o+i*3,s=(c.at+i)*4,L=seg[s+3],f=i/m,wd=c.wk*(.25+.75*f); let vx=(x[q]-xo[q])*kv,vy=(x[q+1]-xo[q+1])*kv,vz=(x[q+2]-xo[q+2])*kv; const v=hyp(vx,vy,vz); if(v>.09){const k=.09/v;vx*=k;vy*=k;vz*=k;} xo[q]=x[q];xo[q+1]=x[q+1];xo[q+2]=x[q+2];
        rot(Q,0,seg[s]/L,seg[s+1]/L,seg[s+2]/L); const rx=R[0],ry=R[1],rz=R[2]; // rest shape already hangs under gravity, so only the change of direction pulls
        let X=x[q]+vx+(wx*gu+sx)*wd-(rx-seg[s]/L)*c.g, Y=x[q+1]+vy+wy*gu*wd-(ry-seg[s+1]/L)*c.g, Z=x[q+2]+vz+(wz*gu+sz)*wd-(rz-seg[s+2]/L)*c.g;
        const k=ks*(1.35-.7*f); X+=(x[q-3]+rx*L-X)*k;Y+=(x[q-2]+ry*L-Y)*k;Z+=(x[q-1]+rz*L-Z)*k;
        const pi=(c.at+i)*nc; let X0=X,Y0=Y,Z0=Z; for(let it=0;it<2;it++){ let ax=X-x[q-3],ay=Y-x[q-2],az=Z-x[q-1],l=L/(hyp(ax,ay,az)||1e-5); X=x[q-3]+ax*l;Y=x[q-2]+ay*l;Z=x[q-1]+az*l; if(it)break; X0=X-X0;Y0=Y-Y0;Z0=Z-Z0;
          for(let j=0;j<nc;j++){ const re=reff[pi+j]; if(re<=0)continue; const w=j*8, px=X-cw[w],py=Y-cw[w+1],pz=Z-cw[w+2],bx=cw[w+3],by=cw[w+4],bz=cw[w+5]; let tt=(px*bx+py*by+pz*bz)*cw[w+6]; tt=tt<0?0:tt>1?1:tt; const dx=px-bx*tt,dy=py-by*tt,dz=pz-bz*tt,d2=dx*dx+dy*dy+dz*dz; if(d2<re*re){ const d=Math.sqrt(d2)||1e-5,h=Math.min(re-d,.03)/d; X+=dx*h;Y+=dy*h;Z+=dz*h; const n=((X-xo[q])*dx+(Y-xo[q+1])*dy+(Z-xo[q+2])*dz)/(d*d); /* no bounce, some friction */ xo[q]+=dx*n;xo[q+1]+=dy*n;xo[q+2]+=dz*n; xo[q]+=(X-xo[q])*.2;xo[q+1]+=(Y-xo[q+1])*.2;xo[q+2]+=(Z-xo[q+2])*.2; } } }
        if(c.lim){ // cloth and hair fold only so far per joint: a hem never flips over, a lock never crumples on the shoulder
          let ax=X-x[q-3],ay=Y-x[q-2],az=Z-x[q-1]; const dt=(ax*rx+ay*ry+az*rz)/L; if(dt<c.lim){ ax-=rx*dt*L;ay-=ry*dt*L;az-=rz*dt*L; const h=c.ls*L/(hyp(ax,ay,az)||1e-5), k=c.lim*L; X=x[q-3]+rx*k+ax*h;Y=x[q-2]+ry*k+ay*h;Z=x[q-1]+rz*k+az*h; xo[q]+=(X-xo[q])*.5;xo[q+1]+=(Y-xo[q+1])*.5;xo[q+2]+=(Z-xo[q+2])*.5; } }
        if(Y<.012)Y=.012; if(i>1){ xo[q-3]+=X0*.9;xo[q-2]+=Y0*.9;xo[q-1]+=Z0*.9; } /* momentum the pulled child gives back; without it chains swing for ever */ x[q]=X;x[q+1]=Y;x[q+2]=Z;
        this.turn(rx,ry,rz,(X-x[q-3])/L,(Y-x[q-2])/L,(Z-x[q-1])/L); } } }
  turn(ax,ay,az,bx,by,bz){ // Q = shortest turn a->b times Q
    let w=1+ax*bx+ay*by+az*bz; if(w<1e-3)return; const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=1/hyp(x,y,z,w); Q[4]=x*l;Q[5]=y*l;Q[6]=z*l;Q[7]=w*l; qm(Q,8,Q,4,Q,0); Q[0]=Q[8];Q[1]=Q[9];Q[2]=Q[10];Q[3]=Q[11]; }
  physics(dt,wind){ const {wq,wp,col,cw,rest}=this; this.pt??=this.seed*10;
    for(let j=0;j<col.length;j++){ const c=col[j],b=c[0],o=j*8,b3=b*3; rot(wq,b*4,c[1]-rest[b3],c[2]-rest[b3+1],c[3]-rest[b3+2]); const x=cw[o]=wp[b3]+R[0],y=cw[o+1]=wp[b3+1]+R[1],z=cw[o+2]=wp[b3+2]+R[2]; rot(wq,b*4,c[4]-rest[b3],c[5]-rest[b3+1],c[6]-rest[b3+2]); const ex=cw[o+3]=wp[b3]+R[0]-x,ey=cw[o+4]=wp[b3+1]+R[1]-y,ez=cw[o+5]=wp[b3+2]+R[2]-z,l=ex*ex+ey*ey+ez*ez; cw[o+6]=l>1e-9?1/l:0; }
    if(this.first||dt>.3)this.settle(); this.acc=Math.min(this.acc+dt,STEP*3.5); let wx=.4,wy=.03,wz=-.2; if(wind){ const e=this.im.elements,s=this.root.scale.y; wx=(e[0]*wind.x+e[4]*wind.y+e[8]*wind.z)*s;wy=(e[1]*wind.x+e[5]*wind.y+e[9]*wind.z)*s;wz=(e[2]*wind.x+e[6]*wind.y+e[10]*wind.z)*s; }
    while(this.acc>=STEP){ this.step(wx,wy,wz); this.acc-=STEP; } const k=this.acc/STEP, {x,xr,seg}=this;
    for(const c of this.ch){ const p=c.p*4,o=c.at*3,b=c.b[0]*3; Q[0]=wq[p];Q[1]=wq[p+1];Q[2]=wq[p+2];Q[3]=wq[p+3]; rot(Q,0,rest[b]-rest[c.p*3],rest[b+1]-rest[c.p*3+1],rest[b+2]-rest[c.p*3+2]); let X=wp[c.p*3]+R[0],Y=wp[c.p*3+1]+R[1],Z=wp[c.p*3+2]+R[2];
      for(let i=1;i<=c.m;i++){ const q=o+i*3,s=(c.at+i)*4,L=seg[s+3],d=c.b[i-1]; rot(Q,0,seg[s]/L,seg[s+1]/L,seg[s+2]/L); let dx=xr[q]+(x[q]-xr[q])*k-xr[q-3]-(x[q-3]-xr[q-3])*k,dy=xr[q+1]+(x[q+1]-xr[q+1])*k-xr[q-2]-(x[q-2]-xr[q-2])*k,dz=xr[q+2]+(x[q+2]-xr[q+2])*k-xr[q-1]-(x[q-1]-xr[q-1])*k; const l=1/(hyp(dx,dy,dz)||1e-5); dx*=l;dy*=l;dz*=l; this.turn(R[0],R[1],R[2],dx,dy,dz);
        wq[d*4]=Q[0];wq[d*4+1]=Q[1];wq[d*4+2]=Q[2];wq[d*4+3]=Q[3]; wp[d*3]=X;wp[d*3+1]=Y;wp[d*3+2]=Z; X+=dx*L;Y+=dy*L;Z+=dz*L; } } }

  /** o: {beat, bpm, state:'idle'|'dance'|'greet'|'finale', look:Vector3|null (world), wind:Vector3|undefined (m/s², world), aura:0..1} */
  update(dt,o={}){ if(!this.root.visible){ this.first=true; return; } const raw=dt; dt=Math.min(dt,.1); this.time+=dt; const st=o.state||'idle', w=this.w, beat=o.beat??this.time*2, bpm=o.bpm||112; if(st!==this.state){ this.state=st; this.st[st]=0; }
    if(this.want!==undefined){ this.setLevel(this.want); this.want=undefined; }
    let sum=0; for(const s in w){ const t=s===st?1:0; w[s]+=clamp(t-w[s],-dt/.55,dt/.55); sum+=w[s]; } for(const s in w)if(w[s]>0)this.st[s]+=dt;
    if(this.motion){ // one greeting, then she stands and keeps smiling; greets again after a while
      const G=this.clip.greet; let ga=0; if(st==='greet'){ if(this.st.greet>G.duration+7)this.st.greet=0; } const gt=this.st.greet; if(w.greet>0&&!G.loop)ga=smooth(clamp((G.duration-gt)/.4,0,1))*smooth(clamp(gt/.3+(w.idle>.5?1:0),0,1)); if(w.greet>=1&&ga>=1&&w.idle+w.dance+w.finale<=0&&gt<G.duration-.4&&G.idleOut!==undefined)this.idleT=G.idleOut-.4; /* set while the idle pose is invisible, so nothing jumps */ else this.idleT+=dt*(.94+.04*(this.seed%3));
      let acc=0; for(let i=0;i<4;i++){ const s=SN[i]; let ww=smooth(w[s]); if(s==='idle')ww+=smooth(w.greet)*(1-ga); else if(s==='greet')ww*=ga; if(ww<=1e-4){ this.on&=~(1<<i); continue; } const fresh=!(this.on>>i&1); this.on|=1<<i; const c=this.clip[s]; let t=this.st[s]; if(c.beats)t=(beat+(c.offset||0))*c.duration/c.beats; else if(s==='idle')t=this.idleT; else if(c.loopEnd&&t>c.loopEnd)t=c.loopStart+(t-c.loopStart)%(c.loopEnd-c.loopStart); this.sample(c,t,ww,acc,i,fresh); acc+=ww; } } else this.placeholder(beat);
    // breathing
    const br=Math.sin(this.time*1.7+this.seed)*.5+.5, I=this.ix, L=this.lq; setEuler(Q,0,-.012*br,0,0); preMul(L,I.spine_03*4,0); setEuler(Q,0,0,0,.018*br); preMul(L,I.clavicle_l*4,0); setEuler(Q,0,0,0,-.018*br); preMul(L,I.clavicle_r*4,0);
    this.root.updateWorldMatrix(true,false); const mw=this.root.matrixWorld; this.im.copy(mw).invert(); this.fk(); this.headLook(raw>.3?1:dt,o); this.fk(); this.expression(dt,beat);
    if(this.mic){ const on=w.idle+w.greet>.5?1:0; this.micK=clamp(this.micK+(on*2-1)*dt/.16,0,1); const k=this.micK; this.mic.visible=k>0; this.mic.material.uniforms.uSc.value=k*k*(3-2*k)*(1+.35*k*(1-k)); }
    if(!this.first){ const e=this.pm.elements,f=mw.elements; let mv=0,ro=0; for(let i=0;i<12;i++)ro+=Math.abs(e[i]-f[i]); for(let i=12;i<15;i++)mv+=Math.abs(e[i]-f[i]); if(mv+ro>1e-6){ if(mv>1.2||ro>1.6)this.first=true; else{ _m.multiplyMatrices(this.im,this.pm); this.carry(_m); } } } this.pm.copy(mw);
    if(this.ch.length)this.physics(raw,o.wind); this.first=false; this.limbs(this.h.leg,this.leg); this.limbs(this.h.arm,this.arm);
    const {wq,wp,rest,bt}=this; for(let i=0,n=this.n;i<n;i++){ const q=i*4,p=i*3,b=i*8,x=wq[q],y=wq[q+1],z=wq[q+2],s=wq[q+3]; rot(wq,q,rest[p],rest[p+1],rest[p+2]); const tx=(wp[p]-R[0])*.5,ty=(wp[p+1]-R[1])*.5,tz=(wp[p+2]-R[2])*.5; bt[b]=x;bt[b+1]=y;bt[b+2]=z;bt[b+3]=s; bt[b+4]=tx*s+ty*z-tz*y;bt[b+5]=ty*s+tz*x-tx*z;bt[b+6]=tz*s+tx*y-ty*x;bt[b+7]=-tx*x-ty*y-tz*z; } this.btex.needsUpdate=true;
    const au=(o.aura??1)*this.auraK; this.auraU.uStr.value+=(au-this.auraU.uStr.value)*(1-Math.exp(-dt*5)); { const I=this.ix; for(let i=0;i<4;i++){ const b=(i&1?(i>1?I.ball_r:I.ball_l):(i>1?I.foot_r:I.foot_l))*3; this.ft[i].set(this.wp[b],this.wp[b+1]-this.rest[b+1]-this.sole,this.wp[b+2]); } } const bb=1-(beat-Math.floor(beat)); LOOK.uBeat.value=bb*bb; }
  limbs(lg,out){ if(!lg)return; const {wq,wp,rest}=this; for(let j=0;j<lg.length;j++){ const c=lg[j],b=c[0],p=b*3; for(let e=0;e<2;e++){ rot(wq,b*4,c[1+e*4]-rest[p],c[2+e*4]-rest[p+1],c[3+e*4]-rest[p+2]); out[j*2+e].set(wp[p]+R[0],wp[p+1]+R[1],wp[p+2]+R[2],c[4+e*4]); } } }
  /** World position of a bone, e.g. for effects at a hand. */
  bonePos(name,v=new V3()){ const i=this.ix[name]*3; return v.set(this.wp[i],this.wp[i+1],this.wp[i+2]).applyMatrix4(this.root.matrixWorld); }
}
/** Handheld microphone: slim dark body, silver mesh head, a thin ring of light. Points are relative to the grip. */
function micGeo(ax,bone,mot){
  const D=[.055,.055,.058],R=[.022,.022,.024],G=[mot.r,mot.g,mot.b],S=[.80,.82,.86], pr=[ // [along, radius, colour, metal, emissive, roughness offset]
    [-.078,0,D,.3,0,.4],[-.078,.0088,D,.3,0,.4],[-.074,.0105,D,.3,0,.4],[.02,.0125,D,.3,0,.4],[.066,.0150,D,.3,0,.4],[.0665,.0162,G,0,.9,.4],[.0705,.0165,G,0,.9,.4],[.071,.0168,S,1,0,.3],[.079,.0215,S,1,0,.3],[.0795,.0215,R,.6,0,.4],[.0815,.0232,S,1,0,.52],[.096,.0245,S,1,0,.52],[.110,.0208,S,1,0,.52],[.1185,.0125,S,1,0,.52],[.1215,0,S,1,0,.52]], N=12, n=pr.length*(N+1);
  const u=new V3(Math.abs(ax.y)<.9?0:1,Math.abs(ax.y)<.9?1:0,0).cross(ax).normalize(), v=ax.clone().cross(u), P=new Float32Array(n*4), No=new Float32Array(n*2), J=new Uint8Array(n*4), W=new Float32Array(n*4), C=new Float32Array(n*4), X=new Float32Array(n*4), I=[], q=new V3(), d=new V3();
  for(let i=0;i<pr.length;i++){ const a=pr[Math.max(i-1,0)],b=pr[Math.min(i+1,pr.length-1)], [t,ra,c,me,em,ro]=pr[i]; for(let j=0;j<=N;j++){ const k=i*(N+1)+j, f=j/N*Math.PI*2; d.copy(u).multiplyScalar(Math.cos(f)).addScaledVector(v,Math.sin(f)); q.copy(ax).multiplyScalar(t).addScaledVector(d,ra); P[k*4]=q.x;P[k*4+1]=q.y;P[k*4+2]=q.z;
      q.copy(d).multiplyScalar(Math.max(b[0]-a[0],1e-5)).addScaledVector(ax,-(b[1]-a[1])).normalize(); const l=Math.abs(q.x)+Math.abs(q.y)+Math.abs(q.z); let x=q.x/l,y=q.y/l; if(q.z<0){ const o=x; x=(1-Math.abs(y))*(o<0?-1:1); y=(1-Math.abs(o))*(y<0?-1:1); } No[k*2]=x;No[k*2+1]=y;
      J.fill(bone,k*4,k*4+4); W[k*4]=1; for(let e=0;e<3;e++)C[k*4+e]=Math.sqrt(c[e]*(me===1&&ro>.5&&(i+j)&1?.5:1)); C[k*4+3]=1; X[k*4]=me;X[k*4+2]=em;X[k*4+3]=ro; if(i&&j<N){ const m=k-N-1; if(pr[i-1][1])I.push(m,m+1,k+1); if(ra)I.push(m,k+1,k); } } }
  const g=new THREE.BufferGeometry(), A=(x,y,z)=>g.setAttribute(x,new THREE.BufferAttribute(y,z)); A('aP',P,4);A('aN',No,2);A('aU',new Float32Array(n*2),2);A('aJ',J,4);A('aW',W,4);A('aC',C,4);A('aX',X,4); g.setIndex(I); return g; }
const _m=new THREE.Matrix4();
/** Call once per frame with the running time in seconds. */
export function goddessTime(t){ LOOK.uTime.value=t%1000; }
