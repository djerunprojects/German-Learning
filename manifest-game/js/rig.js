// Procedural toon models: merged vertex-coloured parts on bone groups, inked outlines, spring ribbons.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V3 = THREE.Vector3;
const C = new THREE.Color();
const ramp = new THREE.DataTexture(new Uint8Array([118,118,118,255,178,178,178,255,225,225,225,255,255,255,255,255]),4,1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;

export function toon({ rim = '#ffffff', rimK = .55, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side });
  const u = m.userData.u = { uFlash:{value:0}, uFlashC:{value:new THREE.Color('#fff')}, uRimC:{value:new THREE.Color(rim)}, uRimK:{value:rimK}, uDis:{value:0}, uGlow:{value:1} };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;varying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vGlow;varying vec3 vP;uniform float uFlash,uRimK,uDis,uGlow;uniform vec3 uFlashC,uRimC;
float h3(vec3 p){return fract(sin(dot(floor(p*14.),vec3(12.98,78.23,37.7)))*43758.5);}`)
      .replace('#include <opaque_fragment>', `
if(uDis>0.){float n=h3(vP);if(n<uDis)discard;if(n<uDis+.12)outgoingLight=uFlashC*4.;}
float rr=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6);
outgoingLight+=uRimC*smoothstep(.35,.6,rr)*uRimK*(.4+.6*saturate(normal.y+.4));
outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.+vGlow*1.7*uGlow),min(vGlow,1.));
outgoingLight=mix(outgoingLight,uFlashC*1.8,uFlash);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toonv1';
  return m;
}
export const inkU = { value: 1 };
export function ink(w = .028, col = '#07050f') {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w:{value:w}, c:{value:new THREE.Color(col)}, k:inkU, dis:{value:0} },
    vertexShader: 'attribute vec3 sn;uniform float w,k;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\nvec3 transformed=position+sn*w*k;\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}',
    fragmentShader: 'uniform vec3 c;uniform float dis;void main(){if(dis>0.02)discard;gl_FragColor=vec4(c,1.);}' });
}
export class PB { // part builder
  constructor() { this.l = []; }
  add(g, col, { p=[0,0,0], r=[0,0,0], s=1, glow=0, grad=.28 } = {}) {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.computeBoundingBox(); const bb = g.boundingBox, n = g.attributes.position.count, ca = new Float32Array(n*3), ga = new Float32Array(n).fill(glow);
    const ct=g.userData.ct, cs=Array.isArray(col)&&col.map(c=>new THREE.Color(c)); if(!cs)C.set(col); const h = Math.max(.001, bb.max.y-bb.min.y);
    for (let i=0;i<n;i++) { const t = (g.attributes.position.getY(i)-bb.min.y)/h; if(cs){const f=(ct?ct[i]:1-t)*(cs.length-1),j=Math.min(cs.length-2,f|0);C.copy(cs[j]).lerp(cs[j+1],f-j);} const k = glow ? 1 : 1-grad+grad*1.25*t; ca[i*3]=C.r*k; ca[i*3+1]=C.g*k; ca[i*3+2]=C.b*(k*.9+.1); }
    g.setAttribute('color', new THREE.BufferAttribute(ca,3)); g.setAttribute('glow', new THREE.BufferAttribute(ga,1));
    const S = Array.isArray(s) ? new V3(...s) : new V3(s,s,s);
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), S));
    this.l.push(g); return this;
  }
  geo() {
    const g = mergeGeometries(this.l), P = g.attributes.position, N = g.attributes.normal, m = new Map(), key = i => `${Math.round(P.getX(i)*400)},${Math.round(P.getY(i)*400)},${Math.round(P.getZ(i)*400)}`;
    for (let i=0;i<P.count;i++) { const k=key(i); let a=m.get(k); if(!a) m.set(k,a=[0,0,0]); a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i); }
    const sn = new Float32Array(P.count*3);
    for (let i=0;i<P.count;i++) { const a=m.get(key(i)), l=Math.hypot(...a)||1; sn[i*3]=a[0]/l;sn[i*3+1]=a[1]/l;sn[i*3+2]=a[2]/l; }
    g.setAttribute('sn', new THREE.BufferAttribute(sn,3)); return g;
  }
}
const jaw = u => u<0 ? 1-.4*Math.pow(-u,1.7) : 1;
// shared primitives
export const G = {
  cap: (r,h,q=10) => new THREE.CapsuleGeometry(r,h,4,q), sph: (r,q=16) => new THREE.SphereGeometry(r,q,Math.max(8,q*.7|0)),
  box: (x,y,z) => new THREE.BoxGeometry(x,y,z), cyl: (a,b,h,q=12,o=false) => new THREE.CylinderGeometry(a,b,h,q,1,o),
  cone: (r,h,q=8) => new THREE.ConeGeometry(r,h,q), tor: (r,t,q=24,a=Math.PI*2) => new THREE.TorusGeometry(r,t,8,q,a),
  oct: r => new THREE.OctahedronGeometry(r), lathe: (pts,q=18) => new THREE.LatheGeometry((pts[0][1]>pts[pts.length-1][1]?[...pts].reverse():pts).map(p=>new THREE.Vector2(...p)),q),
  // tapered, slightly flattened hair lock along a curve; add() can colour it root to tip
  lock: (pts,r,{flat=.62,n=9,q=7,s0=.55,c=[0,.2,0]}={}) => { const cv=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),R=[],P=[],Q=[],ct=[],T=new V3(),O=new V3(),S=new V3(); for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t);cv.getTangent(t,T);O.set(p.x-c[0],(p.y-c[1])*.25,p.z-c[2]).addScaledVector(T,-O.dot(T)).normalize();S.crossVectors(T,O).normalize();O.crossVectors(S,T).normalize();const w=r*(t<.35?s0+(1-s0)*Math.sin(t/.35*Math.PI/2):Math.pow(Math.max(0,1-(t-.35)/.65),.7))+.002;const g=[];for(let j=0;j<q;j++){const a=j/q*Math.PI*2,x=Math.cos(a),y=Math.sin(a);g.push([p.clone().addScaledVector(S,x*w).addScaledVector(O,y*w*flat),new V3().addScaledVector(S,x*flat).addScaledVector(O,y).normalize(),t]);}R.push(g);}
    for(let i=0;i<n;i++)for(let j=0;j<q;j++){const a=R[i][j],b=R[i+1][j],d=R[i][(j+1)%q],e=R[i+1][(j+1)%q];for(const v of[a,b,d,d,b,e]){P.push(...v[0].toArray());Q.push(...v[1].toArray());ct.push(v[2]);}} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.userData.ct=ct;return g; },
  // head with a soft jaw and small chin
  skull: r => { const g=new THREE.SphereGeometry(r,24,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),f=jaw(y/r);p.setXYZ(i,p.getX(i)*f,y*(y<0?1.06:1.03),p.getZ(i)*(1-(1-f)*(p.getZ(i)>0?.45:1)));}g.computeVertexNormals();return g; },
  // curved patch that hugs the front of the skull, for the painted face
  mask: (r,w,h) => { const g=new THREE.PlaneGeometry(w,h,14,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),u=y/(r*(y<0?1.06:1.03)),f=jaw(u),d=1-(x/(r*.93*f))**2-u*u;p.setZ(i,Math.sqrt(Math.max(0,d))*r*.96*(1-(1-f)*.45)+.007);}return g; },
  half: (r,q=16,t=Math.PI*.55) => new THREE.SphereGeometry(r,q,10,0,Math.PI*2,0,t),
};
export class Rig {
  constructor(o={}) { this.o = o; this.root = new THREE.Group(); this.b = {}; this.pose = {}; this.mat = toon(o); this.ink = ink(o.ink); this.meshes = []; this.ribbons = []; }
  bone(n, parent, p=[0,0,0]) { const g = new THREE.Group(); g.name = n; g.position.set(...p); (parent ? this.b[parent] : this.root).add(g); this.b[n]=g; g.userData.home = g.position.clone(); return g; }
  mesh(bone, pb) { const g = pb.geo ? pb.geo() : pb, m = new THREE.Mesh(g, this.mat), o = new THREE.Mesh(g, this.ink); m.castShadow = true; this.b[bone].add(m, o); this.meshes.push(m,o); return m; }
  // blend bones toward target pose {bone:[x,y,z]}, k = 0..1
  to(pose, k) { for (const n in this.b) { const b=this.b[n], t=pose[n]||[0,0,0]; b.rotation.x+=(t[0]-b.rotation.x)*k; b.rotation.y+=(t[1]-b.rotation.y)*k; b.rotation.z+=(t[2]-b.rotation.z)*k; } }
  // fold every part into one skinned mesh (each part follows one bone): 1 draw + 1 outline instead of ~24
  bake() { const names=Object.keys(this.b), gs=[]; this.root.updateMatrixWorld(true); names.forEach((n,i)=>{ for(const m of [...this.b[n].children]) if(m.isMesh){ m.removeFromParent(); if(m.material!==this.mat)continue; const g=m.geometry, c=g.attributes.position.count, si=new Uint8Array(c*4), sw=new Uint8Array(c*4); for(let j=0;j<c;j++){si[j*4]=i;sw[j*4]=255;} g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true)); gs.push(g); } });
    this.geo=mergeGeometries(gs); gs.forEach(g=>g.dispose()); this.meshes=[]; this.skin(); return this; }
  skin() { const bones=Object.values(this.b), sk=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())); for(const mt of [this.mat,this.ink]){ const m=new THREE.SkinnedMesh(this.geo,mt); m.bind(sk,new THREE.Matrix4()); m.boundingSphere=new THREE.Sphere(new V3(0,1.4,0),3.4); m.castShadow=mt===this.mat; this.root.add(m); this.meshes.push(m); } }
  clone() { const r=new Rig(this.o), map={}; const cp=(a,p)=>{ for(const c of a.children){ if(c.isMesh)continue; const g=new THREE.Group(); g.name=c.name; g.position.copy(c.userData.home||c.position); g.scale.copy(c.scale); g.userData.home=g.position.clone(); p.add(g); if(c.name)map[c.name]=g; cp(c,g); } }; cp(this.root,r.root); for(const n in this.b)r.b[n]=map[n]; r.root.scale.copy(this.root.scale); r.geo=this.geo; r.skin(); return r; }
  show(v) { this.root.visible=v; for(const q of this.ribbons)q.m.visible=v; }
  dispose() { this.root.removeFromParent(); this.ribbons.forEach(r=>r.dispose()); }
}
const _a=new V3(), _b=new V3(), _c=new V3();
export class Ribbon { // verlet strip used for scarves, hair, capes
  constructor(scene, anchor, { n=9, len=.16, w=.13, col='#ff4d6d', col2=null, off=[0,0,0], grav=5, taper=.5, glow=0, wind=1, side=[1,0,0] }={}) {
    Object.assign(this,{anchor,n,len,w,grav,taper,wind}); this.off=new V3(...off); this.side=new V3(...side); this.scene=scene;
    this.p=[];this.q=[]; anchor.updateWorldMatrix(true,false); const a=anchor.localToWorld(this.off.clone());
    for(let i=0;i<n;i++){const v=a.clone();v.y-=i*len;this.p.push(v);this.q.push(v.clone());}
    const g=this.g=new THREE.BufferGeometry(), idx=[], c=[], A=new THREE.Color(col), B=new THREE.Color(col2||col);
    for(let i=0;i<n;i++){const k=A.clone().lerp(B,i/(n-1));c.push(k.r,k.g,k.b,k.r*.8,k.g*.8,k.b*.8);if(i<n-1){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}}
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*6).fill(.577),3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.setAttribute('glow',new THREE.BufferAttribute(new Float32Array(n*2).fill(glow),1)); g.setIndex(idx);
    this.mat=toon({side:THREE.DoubleSide,rimK:.15}); this.m=new THREE.Mesh(g,this.mat); this.m.frustumCulled=false; this.m.castShadow=true; scene.add(this.m); this.t=Math.random()*9;
  }
  update(dt) {
    dt=Math.min(dt,.033); this.t+=dt; const {p,q,n,len}=this; const a=_a.copy(this.off); this.anchor.localToWorld(a);
    if(a.distanceTo(p[0])>4) for(let i=0;i<n;i++){p[i].copy(a);p[i].y-=i*len;q[i].copy(p[i]);}
    p[0].copy(a);
    for(let i=1;i<n;i++){ _b.copy(p[i]).sub(q[i]).multiplyScalar(.93); q[i].copy(p[i]); p[i].add(_b); p[i].y-=this.grav*dt*dt*4; const w=this.wind*dt*dt*9; p[i].x+=Math.sin(this.t*2.7+i*.7)*w; p[i].z+=Math.cos(this.t*2.1+i*.8)*w; }
    for(let k=0;k<4;k++) for(let i=1;i<n;i++){ _b.copy(p[i]).sub(p[i-1]); const d=_b.length()||1e-4; _b.multiplyScalar((d-len)/d); if(i===1)p[i].sub(_b); else{_b.multiplyScalar(.5);p[i].sub(_b);p[i-1].add(_b);} p[0].copy(a); if(p[i].y<.04)p[i].y=.04; }
    const P=this.g.attributes.position, s=_c.copy(this.side).transformDirection(this.anchor.matrixWorld);
    for(let i=0;i<n;i++){const w=this.w*(1-this.taper*i/(n-1));P.setXYZ(i*2,p[i].x-s.x*w,p[i].y-s.y*w,p[i].z-s.z*w);P.setXYZ(i*2+1,p[i].x+s.x*w,p[i].y+s.y*w,p[i].z+s.z*w);}
    P.needsUpdate=true;
  }
  dispose(){this.m.removeFromParent();this.g.dispose();}
}
// ---------- humanoid ----------
export function humanoid(o) {
  const r = new Rig(o), k = { skin:'#e9b592', top:'#20284e', top2:'#ff4d6d', leg:'#171a33', boot:'#e8ecff', arm:null, hand:null, hr:.235, w:1, leg_l:.46, ...o };
  const L=k.leg_l, hipY=L*2+.08;
  r.bone('hip',null,[0,hipY,0]); r.bone('torso','hip',[0,.08,0]); r.bone('head','torso',[0,.66,0]);
  for(const [s,x] of [['R',-1],['L',1]]) { r.bone('arm'+s,'torso',[x*.27*k.w,.5,0]); r.bone('fore'+s,'arm'+s,[0,-.31,0]); r.bone('hand'+s,'fore'+s,[0,-.29,0]); r.bone('leg'+s,'hip',[x*.115*k.w,-.02,0]); r.bone('shin'+s,'leg'+s,[0,-L,0]); }
  const w=k.w, t=new PB();
  t.add(G.lathe([[0,-.06],[.15*w,-.05],[.135*w,.1],[.2*w,.36],[.22*w,.48],[.12,.58],[.07,.62]]),k.top,{s:[1,1,.72]});
  t.add(G.cyl(.062,.07,.12),k.skin,{p:[0,.62,0]});
  if(k.torso)k.torso(t); r.mesh('torso',t);
  const h=new PB(); if(k.head!==0){if(k.skull)h.add(G.skull(k.hr),k.skin,{p:[0,.2,0],s:[.93,1,.96],grad:.1});else h.add(G.sph(k.hr,20),k.skin,{p:[0,.2,0],s:[.92,1.06,.95]}); if(k.face!==0)for(const x of[-1,1]){h.add(G.sph(.036,8),'#120a1c',{p:[x*.085,.19,k.hr*.9],s:[1,1.45,.5]});h.add(G.sph(.012,6),'#ffffff',{p:[x*.085+.012,.21,k.hr*.98],glow:.6});h.add(G.box(.075,.016,.02),k.brow||'#2a1520',{p:[x*.09,.272,k.hr*.87],r:[0,0,x*-.12]});} if(k.face!==0)h.add(G.sph(.03,8),'#c84a5e',{p:[0,.09,k.hr*.87],s:[1.3,.5,.4]});} if(k.hair)k.hair(h); r.mesh('head',h);
  const p=new PB(); p.add(G.sph(.17*w),k.leg,{s:[1,.7,.8]}); if(k.hips)k.hips(p); r.mesh('hip',p);
  for(const s of['R','L']) {
    const x=s==='R'?-1:1;
    const a=new PB().add(G.cap(.066,.24),k.arm||k.skin,{p:[0,-.15,0]}).add(G.sph(.085),k.shoulder||k.top,{}); if(k.armX)k.armX(a,x); r.mesh('arm'+s,a);
    const f=new PB().add(G.cap(.055,.2),k.fore||k.skin,{p:[0,-.14,0]}).add(G.sph(.066,10),k.hand||k.skin,{p:[0,-.3,0]}); if(k.foreX)k.foreX(f,x); r.mesh('fore'+s,f);
    r.mesh('leg'+s,new PB().add(G.cyl(.105*w,.075*w,L,12),k.leg,{p:[0,-L/2,0]}).add(G.sph(.08*w,10),k.leg,{p:[0,-L,0]}));
    if(k.shoe)r.mesh('shin'+s,new PB().add(G.cyl(.078*w,k.flare||.09,L*.86,14),k.leg,{p:[0,-L*.43,0]}).add(G.box(.15,.1,.29),k.shoe,{p:[0,-L+.015,.055]}).add(G.sph(.08,12),k.shoe,{p:[0,-L+.03,.17],s:[.95,.75,.9]}).add(G.box(.17,.05,.33),k.sole,{p:[0,-L-.035,.06],glow:k.soleG||0}));
    else r.mesh('shin'+s,new PB().add(G.cyl(.075*w,.06*w,L*.9,12),k.boot,{p:[0,-L*.46,0]}).add(G.box(.13,.09,.27),k.boot,{p:[0,-L+.02,.055]}).add(G.box(.14,.035,.29),k.sole||'#ff4d6d',{p:[0,-L-.03,.055],glow:k.soleG||0}));
  }
  return r;
}
export const POSES = {
  idle: t => { const s=Math.sin(t*2.6)*.03; return { torso:[.05+s,.18,0], head:[-.02,-.15,0], armR:[.12,0,-.28], foreR:[-.55,0,0], handR:[-.55,0,0], armL:[-.1+s,0,.25], foreL:[-.45,0,0], legR:[-.08,0,-.1], legL:[.1,0,.1], shinR:[.12,0,0], shinL:[.06,0,0] }; },
  run: p => { const s=Math.sin(p),c=Math.cos(p); return { hip:[.12,s*.12,0], torso:[.3,-s*.24,0], head:[-.28,s*.14,0], legR:[-s*1.05,0,0], shinR:[.25+Math.max(0,c)*1.35,0,0], legL:[s*1.05,0,0], shinL:[.25+Math.max(0,-c)*1.35,0,0], armR:[s*.75+.2,0,-.3], foreR:[-.9,0,0], handR:[-.4,0,0], armL:[-s*.9,0,.25], foreL:[-1.15,0,0] }; },
  dash: () => ({ hip:[.45,0,0], torso:[.55,0,0], head:[-.65,0,0], legR:[-.9,0,0], shinR:[1.5,0,0], legL:[.7,0,0], shinL:[.35,0,0], armR:[1.2,0,-.5], foreR:[-.2,0,0], armL:[1.1,0,.5], foreL:[-.2,0,0] }),
  hurt: () => ({ torso:[-.45,.3,0], head:[.35,0,0], armR:[-.6,0,-.9], armL:[-.6,0,.9], foreR:[-.7,0,0], foreL:[-.7,0,0], legR:[-.4,0,0], shinR:[.7,0,0] }),
  cast: t => ({ torso:[.1,.7-t*1.5,0], armL:[-1.9+t*.6,0,.2], foreL:[-.2,0,0], armR:[.4,0,-.5], foreR:[-.7,0,0], legR:[.4,0,0], legL:[-.5,0,0], shinL:[.5,0,0] }),
  sing: t => ({ torso:[-.3,0,0], head:[-.4,0,0], armR:[-2.2,0,-.2], foreR:[-1.6,0,0], armL:[-.4,0,1.7], foreL:[-.1,0,0], legR:[0,0,-.22], legL:[0,0,.22] }),
  // dir: +1 right-to-left
  swing: (t,dir,heavy) => { const e=t<.28?-(t/.28):-1+2*(1-Math.pow(1-(t-.28)/.72,3)), y=e*1.25*dir; return { hip:[.12,y*.35,0], torso:[.22+(heavy?.15:0),y,0], head:[-.15,-y*.7,0], armR:[-1.45,y*.35,-.1], foreR:[-.12,0,0], handR:[-.1,0,0], armL:[-.5,0,.7], foreL:[-1.1,0,0], legR:[dir*.45,0,-.1], shinR:[.4,0,0], legL:[-dir*.5,0,.1], shinL:[.45,0,0] }; },
  // six idol dances, b = beats
  dance: (b,k) => { const s=Math.sin(b*Math.PI),c=Math.cos(b*Math.PI),h=Math.abs(s),q=Math.floor(b/8+k)%4; const base={hip:[0,s*.22,c*.1],legR:[-.1-h*.18,0,-.14],shinR:[.2+h*.3,0,0],legL:[-.1-h*.18,0,.14],shinL:[.2+h*.3,0,0],head:[-.32+h*.1,-s*.2,c*.08]};
    if(q===0)return{...base,torso:[.06,-s*.35,c*.1],armR:[-1.2-s*.9,0,-.4],foreR:[-1.2,0,0],armL:[-1.2+s*.9,0,.4],foreL:[-1.2,0,0]};
    if(q===1)return{...base,torso:[0,s*.2,s*.18],armR:[-.3,0,-1.7+s*.7],foreR:[-.4,0,0],armL:[-.3,0,1.7+s*.7],foreL:[-.4,0,0]};
    if(q===2)return{...base,torso:[-.08,c*.3,0],armR:[-2.7,0,-.3+s*.35],foreR:[-.3-h*.6,0,0],armL:[.2,0,.7],foreL:[-1.7,0,0]};
    return{...base,torso:[.15+h*.12,s*.5,0],armR:[-1.5,s*.6,-.2],foreR:[-.5-h,0,0],armL:[-1.5,s*.6,.2],foreL:[-.5-h,0,0]}; },
};
