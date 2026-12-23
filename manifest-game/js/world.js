// Scene, renderer, post-processing and arena generation.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Post } from './post.js';
import { PB, G, toon, ink } from './rig.js';
import { BIOMES, GODS } from './data.js';
import { hubSet, dress, stageFloor, drapes, portraits, cell, pool, shaft } from './set.js';

export const S = 2, N = 26, HALF = N / 2;
export const rnd = (a=1,b)=> b===undefined ? Math.random()*a : a+Math.random()*(b-a);
export const pick = a => a[Math.random()*a.length|0];
export const uni = { uTime:{value:0}, uBeat:{value:0}, uP:{value:new THREE.Vector3()} };
export const cv = (w,h,f)=>{ const c=document.createElement('canvas'); c.width=w;c.height=h; f(c.getContext('2d'),w,h); return c; };
export const tex = (c,srgb=true,rep=true)=>{ const t=new THREE.CanvasTexture(c); if(srgb)t.colorSpace=THREE.SRGBColorSpace; if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; };

// 4 hardware-filtered-style samples instead of three's 17: same soft edge at this map size, far fewer texture reads
{ const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',s=C[k],a=s.indexOf('vec2 texelSize',s.indexOf('defined( SHADOWMAP_TYPE_PCF )')),b=s.indexOf('#elif',a);
  if(a>0&&b>a)C[k]=s.slice(0,a)+`vec2 tx=vec2(1.)/shadowMapSize, st=shadowCoord.xy*shadowMapSize-.5, f=fract(st), b0=(floor(st)+.5)*tx;
    f=smoothstep(0.,1.,f); shadow=mix(mix(texture2DCompare(shadowMap,b0,shadowCoord.z),texture2DCompare(shadowMap,b0+vec2(tx.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,b0+vec2(0.,tx.y),shadowCoord.z),texture2DCompare(shadowMap,b0+tx,shadowCoord.z),f.x),f.y);
  `+s.slice(b); }
const FA=new THREE.Vector3(),FB=new THREE.Vector3(),FC=new THREE.Vector3();
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias:false, depth:false, stencil:false, alpha:false, powerPreference:'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.FogExp2('#052029', .016); s.background = new THREE.Color('#04161f');
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 160); this.camT = new THREE.Vector3(); this.zoom = 1; this.shake = 0;
    this.hemi = new THREE.HemisphereLight('#fff','#223', 1.5); s.add(this.hemi);
    const d = this.sun = new THREE.DirectionalLight('#fff', 2.4); d.castShadow = true; d.shadow.mapSize.set(2048,2048); const c=d.shadow.camera; c.left=c.bottom=-20;c.right=c.top=20;c.near=1;c.far=70; d.shadow.bias=-.0006; d.shadow.normalBias=.03; s.add(d,d.target);
    this.pl = new THREE.PointLight('#ffd9b0', 16, 10, 1.7); s.add(this.pl);
    this.flashes = Array.from({length:2},()=>{ const l=new THREE.PointLight('#fff',0,11,1.6); s.add(l); return {l,t:0,d:1,i:0}; });
    this.quality = 1; this.res = 1; this.grade = this.post = new Post(r,s,this.cam); r.shadowMap.autoUpdate=false; this.fr=0;
    this.room = new THREE.Group(); s.add(this.room); this.cells = new Uint8Array(N*N); this.obst = []; this.doors = []; this.flow = new Int16Array(N*N);
    this.env(); this.resize(); addEventListener('resize',()=>this.resize());
  }
  env(){ const s=new THREE.Scene(), add=(c,i,p,sc)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...sc),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);s.add(m);}; s.background=new THREE.Color('#0b0d1a'); add('#8fb4ff',5,[-8,9,-4],[6,.2,3]); add('#ffb890',4,[8,7,-6],[2,.2,8]); add('#ff7ac8',3,[0,8,8],[8,.2,1.5]); const p=new THREE.PMREMGenerator(this.r); this.scene.environment=p.fromScene(s,.03).texture; this.scene.environmentIntensity=.5; p.dispose(); }
  // quality 0 fast, 1 auto, 2 sharp. In fast/auto the 3D resolution also follows the frame rate (see pace()).
  resize(){ const w=innerWidth||800,h=innerHeight||600,q=this.quality,small=Math.min(w,h)<520; this.dpr=Math.min(devicePixelRatio||1,q===2?2:q===1?(small?1.6:1.25):(small?1.2:1)); this.r.setPixelRatio(this.dpr);this.r.setSize(w,h,false); this.post.size(w*this.dpr,h*this.dpr,this.res,q===0||(q===1&&this.res<.7)?0:4); this.cam.aspect=w/h;this.cam.fov=w<h?44:30;this.cam.updateProjectionMatrix(); }
  setQuality(q){ this.quality=q;this.res=q===0?.85:1;this.pc=null; const n=q===2?2048:q===1?1536:1024; if(this.sun.shadow.mapSize.x!==n){this.sun.shadow.mapSize.set(n,n);this.sun.shadow.map?.dispose();this.sun.shadow.map=null;} this.resize(); }
  // keep the frame rate up: lower the render resolution when frames run long, raise it again when there is room
  pace(ms){ if(this.quality===2)return; const c=this.pc??={n:0,t:0,good:0,fail:{},drops:0,wait:60,sk:0}; if(ms>100){if(++c.sk<4)return;}else c.sk=0; /* a lone hitch is not a slow device */ if(c.wait>0){c.wait--;return;} c.t+=ms;if(++c.n<40&&!(c.n>7&&c.t>1500))return; const avg=c.t/c.n;c.n=c.t=0; const S=[1,.85,.72,.6,.5],i=S.reduce((b,v,k)=>Math.abs(v-this.res)<Math.abs(S[b]-this.res)?k:b,0);
    if(c.before&&avg>c.before*.94&&avg>18.6){ if(++c.drops>=2){this.res=c.start;c.locked=1;this.resize();c.before=0;return;} } else if(avg<=18.6)c.drops=0; // resolution is not the limit (capped display or slow CPU): give the pixels back
    c.before=0; if(c.locked)return; if(avg>18.6&&i<S.length-1){if(!c.drops)c.start=this.res;c.fail[i]=(c.fail[i]||0)+1;c.before=avg;this.res=S[i+1];c.good=0;c.wait=12;this.resize();} else if(avg<17.4&&i>(this.quality?0:1)&&(c.fail[i-1]||0)<2){if(++c.good>=12){c.good=0;this.res=S[i-1];c.wait=12;this.resize();}} }
  // ---- grid ----
  ci(x){ return Math.floor(x/S+HALF); } cx(i){ return (i-HALF+.5)*S; }
  at(i,j){ return i>=0&&j>=0&&i<N&&j<N&&this.cells[j*N+i]===1; }
  walk(x,z){ return this.at(this.ci(x),this.ci(z)); }
  collide(p,r){
    const ci=this.ci(p.x), cj=this.ci(p.z);
    for(let k=0;k<2;k++) for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++) if(!this.at(i,j)){ const x0=(i-HALF)*S,z0=(j-HALF)*S,qx=Math.max(x0,Math.min(p.x,x0+S)),qz=Math.max(z0,Math.min(p.z,z0+S)),dx=p.x-qx,dz=p.z-qz,d=Math.hypot(dx,dz); if(d<r&&d>1e-5){p.x=qx+dx/d*r;p.z=qz+dz/d*r;} }
    for(const o of this.obst){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=r+o.r; if(d<m&&d>1e-5){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m;}}
    if(!this.walk(p.x,p.z)){ const n=this.nearest(p.x,p.z); p.x=n.x;p.z=n.z; }
  }
  nearest(x,z){ let b=null,bd=1e9; for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)){const X=this.cx(i),Z=this.cx(j),d=(X-x)**2+(Z-z)**2;if(d<bd){bd=d;b={x:X,z:Z};}} return b||{x:0,z:0}; }
  randomSpot(avoid,min=6){ let best=null,bd=-1; for(let k=0;k<30;k++){const i=rnd(N)|0,j=rnd(N)|0; if(!this.at(i,j))continue; const x=this.cx(i),z=this.cx(j); if(this.obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1))continue; const d=avoid?Math.hypot(avoid.x-x,avoid.z-z):99; if(d>min)return{x,z}; if(d>bd){bd=d;best={x,z};}} return best||this.nearest(0,0); }
  updateFlow(p){ const f=this.flow; f.fill(9999); const q=[this.ci(p.z)*N+this.ci(p.x)]; if(q[0]<0||q[0]>=N*N)return; f[q[0]]=0; for(let h=0;h<q.length;h++){const c=q[h],i=c%N,j=c/N|0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) if(this.at(i+a,j+b)){const n=(j+b)*N+i+a;if(f[n]>f[c]+1){f[n]=f[c]+1;q.push(n);}}} }
  los(a,b){ const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.8); for(let i=1;i<n;i++)if(!this.walk(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false; return true; }
  dir(p,t){ if(this.los(p,t)){const d=Math.hypot(t.x-p.x,t.z-p.z)||1;return[(t.x-p.x)/d,(t.z-p.z)/d];} const i=this.ci(p.x),j=this.ci(p.z);let b=9999,o=[0,0]; for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)if((a||c)&&this.at(i+a,j+c)&&this.at(i+a,j)&&this.at(i,j+c)){const f=this.flow[(j+c)*N+i+a];if(f<b){b=f;o=[this.cx(i+a)-p.x,this.cx(j+c)-p.z];}} const l=Math.hypot(...o)||1;return[o[0]/l,o[1]/l]; }
  // ---- layouts ----
  layout(kind){
    const c=this.cells; c.fill(0); const m=HALF|0, rect=(x0,z0,x1,z1,v=1)=>{for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)if(i>0&&j>0&&i<N-1&&j<N-1)c[j*N+i]=v;}, disc=(R,v=1,x=m,z=m)=>{for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++)if(Math.hypot(i-x,j-z)<R)c[j*N+i]=v;};
    if(kind==='boss'){disc(8.6);} else if(kind==='hub')rect(m-5,m-5,m+2,m+2); else if(kind==='gift'){disc(4.7);disc(1.9,1,m+4.5,m+4.5);} else if(kind==='rest'){disc(5.6);rect(m-2,m,m+2,m+7);}
    else { const k=rnd(7)|0; // hand-tuned families with random proportions
      if(k===0){rect(m-7,m-5,m+6,m+5);rect(m-7,m-5,m-5,m-3,0);rect(m+4,m+3,m+6,m+5,0);}
      else if(k===1){rect(m-3,m-8,m+3,m+8);rect(m-8,m-3,m+8,m+3);}
      else if(k===2){disc(7.7);disc(2.3,0);}
      else if(k===3){rect(m-8,m-7,m,m);rect(m-2,m-2,m+7,m+7);}
      else if(k===4){rect(m-8,m-4,m-2,m+4);rect(m+2,m-5,m+8,m+3);rect(m-2,m-3,m+2,m-1);rect(m-2,m+1,m+2,m+3);}
      else if(k===5){disc(7.2);disc(1.3,0,m-3,m-3);disc(1.3,0,m+3,m+3);}
      else {rect(m-7,m-7,m+6,m-1);rect(m-7,m-1,m-1,m+7);rect(m-1,m-1,m+2,m+2);} }
  }
  build(bi, kind='fight', doorN=2){
    this.clear(); this.layout(kind); const B=this.B=BIOMES[bi], R=this.room, s=this.scene; this.bi=bi;
    s.fog.color.set(B.fog); s.background.set(B.sky); this.hemi.color.set(B.hemi[0]); this.hemi.groundColor.set(B.hemi[1]); this.sun.color.set(B.sun); this.grade.uniforms.tint.value.set(B.hemi[0]).lerp(new THREE.Color('#fff'),.55);
    // floor
    const pos=[],uv=[],nor=[],idx=[]; let n=0; for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)){const x=(i-HALF)*S,z=(j-HALF)*S;for(const[a,b]of[[0,0],[0,1],[1,1],[1,0]]){pos.push(x+a*S,0,z+b*S);uv.push((x+a*S)/8,-(z+b*S)/8);nor.push(0,1,0);}idx.push(n,n+1,n+2,n,n+2,n+3);n+=4;}
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fg.setIndex(idx);
    const f=new THREE.Mesh(fg,this.floorMat(bi)); f.receiveShadow=true; f.renderOrder=.1; R.add(f);
    // edges
    const skirt=[],sc=[],si=[],suv=[]; let sn=0; const wallsA=[],wallsB=[],trims=[],cols=[],col=new THREE.Color(B.wall);
    const side=(x0,z0,x1,z1)=>{for(const[x,z,y,u]of[[x0,z0,0,0],[x0,z0,-9,0],[x1,z1,-9,1],[x1,z1,0,1]]){skirt.push(x,y,z);const k=y?0:.7;sc.push(col.r*k,col.g*k,col.b*k);suv.push(u*.25+(x+z)/8,y/8);}si.push(sn,sn+1,sn+2,sn,sn+2,sn+3);sn+=4;};
    const deep=(i,j,di,dj)=>{if(kind==='gift'&&i+j>2*HALF+2)return false;for(let k=1;k<7;k++)if(this.at(i+di*k,j+dj*k))return false;return true;};
    this.backs=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)){const x=(i-HALF)*S,z=(j-HALF)*S,X=x+S/2,Z=z+S/2;
      if(!this.at(i,j+1)){side(x,z+S,x+S,z+S);trims.push([X,z+S,0]);}
      if(!this.at(i+1,j)){side(x+S,z+S,x+S,z);trims.push([x+S,Z,1]);}
      if(!this.at(i,j-1)){ if(deep(i,j,0,-1)&&bi!==2){wallsA.push([X,z]);} else trims.push([X,z,0]); if(deep(i,j,0,-1))this.backs.push({x:X,z:z,a:0,i,j}); }
      if(!this.at(i-1,j)){ if(deep(i,j,-1,0)&&bi!==2){wallsB.push([x,Z]);} else trims.push([x,Z,1]); if(deep(i,j,-1,0))this.backs.push({x:x,z:Z,a:1,i,j}); } }
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(skirt,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(suv,2));sg.setIndex(si);sg.computeVertexNormals(); {const k=new THREE.Mesh(sg,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:this.wallTex(bi).brick}));k.renderOrder=.2;R.add(k);}
    // doors chosen before walls so wall panels make room
    this.doors=bi===3?[]:this.pickDoors(doorN); const near=(x,z)=>this.doors.some(d=>Math.hypot(d.x-x,d.z-z)<1.6);
    const wt=this.wallTex(bi), wm=new THREE.MeshLambertMaterial({map:wt.map,emissiveMap:wt.em,emissive:'#fff',emissiveIntensity:1.5}), top=new THREE.MeshLambertMaterial({color:B.wall}), wg=new THREE.BoxGeometry(S,5.4,.5);
    const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),inst=(g,m,list,f,sh)=>{if(!list.length)return;const I=new THREE.InstancedMesh(g,m,list.length);list.forEach((l,i)=>I.setMatrixAt(i,f(l)));I.castShadow=!!sh;I.receiveShadow=true;I.computeBoundingSphere();R.add(I);return I;};
    const W=[...wallsA.filter(a=>!near(...a)).map(a=>[...a,0]),...wallsB.filter(a=>!near(...a)).map(a=>[...a,1])];
    const at=(x,y,z,a,sc=[1,1,1])=>M.compose(new THREE.Vector3(x,y,z),Q.setFromAxisAngle(Y,a),new THREE.Vector3(...sc)).clone();
    inst(wg,[top,top,top,top,wm,wm],W,([x,z,a])=>at(x-(a?.25:0),2.7,z-(a?0:.25),a?Math.PI/2:0),true);
    const cap=new PB().add(G.box(2.02,.3,.8),B.wall,{}).add(G.box(2.02,.07,.1),B.trim,{p:[0,-.2,.36],glow:1}).geo(), capM=toon({rim:B.trim,rimK:.3}); inst(cap,capM,W,([x,z,a])=>at(x-(a?.2:0),5.45,z-(a?0:.2),a?Math.PI/2:0));
    const cg=new PB().add(G.cyl(.26,.3,4.6,12),B.wall,{p:[0,2.6,0]}).add(G.box(.86,.35,.86),B.wall,{p:[0,.17,0]}).add(G.lathe([[.3,0],[.34,.15],[.5,.5],[.52,.62],[0,.62]],8),B.wall,{p:[0,4.7,0]}).add(G.tor(.3,.035),B.trim,{p:[0,.62,0],r:[Math.PI/2,0,0],glow:1}).add(G.tor(.29,.035),B.trim,{p:[0,4.55,0],r:[Math.PI/2,0,0],glow:1}).geo();
    W.forEach(([x,z,a],k)=>{ if(a?(Math.round(z)%4===1||Math.round(z)%4===-3):(Math.round(x)%4===1||Math.round(x)%4===-3)) cols.push(a?[x+.15,z+1]:[x+1,z+.15]); }); inst(cg,capM,cols.filter(c=>!this.doors.some(d=>Math.hypot(d.x-c[0],d.z-c[1])<1.5)),([x,z])=>at(x,0,z,0),true);
    const tg=new PB().add(G.box(2.04,.22,.26),B.wall,{p:[0,.02,0]}).add(G.box(2.04,.05,.09),B.trim,{p:[0,.15,0],glow:1}).geo(); inst(tg,capM,trims,([x,z,a])=>at(x,0,z,a?Math.PI/2:0));
    if(bi===3)hubSet(this); else { this.decor(bi,kind,inst,at,capM); this.abyss(bi,inst,at); this.doorMeshes(); } dress(this,bi,kind); if(bi!==3)this.fuse();
    // entrance: walkable cell closest to camera
    let e=null,bd=-1e9; for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)&&this.at(i-1,j)&&this.at(i,j-1)){const v=i+j-Math.abs(i-j)*.6;if(v>bd){bd=v;e={x:this.cx(i)-.6,z:this.cx(j)-.6};}} this.entry=e;
    { let x=0,z=0,n=0; for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)){x+=this.cx(i);z+=this.cx(j);n++;} this.mid={x:x/n,z:z/n}; } return this;
  }
  // everything in the room that stands still and shares a material becomes one mesh: one draw instead of dozens
  fuse(){ const S=new Map(); for(const m of this.room.children){ if(!m.isMesh||m.isInstancedMesh||m.children.length||m.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||this.spin.includes(m)||Array.isArray(m.material))continue; const k=[m.material.uuid,m.renderOrder,m.castShadow,m.receiveShadow,Object.keys(m.geometry.attributes).sort(),!!m.geometry.index].join(); (S.get(k)||S.set(k,[]).get(k)).push(m); }
    for(const L of S.values()){ if(L.length<2)continue; const g=mergeGeometries(L.map(m=>{m.updateMatrix();const q=m.geometry.clone();q.applyMatrix4(m.matrix);q.attributes.sn?.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(m.matrix));return q;})); if(!g)continue; const a=L[0],n=new THREE.Mesh(g,a.material); n.renderOrder=a.renderOrder;n.castShadow=a.castShadow;n.receiveShadow=a.receiveShadow; for(const m of L){this.room.remove(m);if(!m.geometry.userData.keep)m.geometry.dispose();} this.room.add(n); } }
  clear(){ this.room.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();}); this.room.clear(); this.obst=[]; this.doors=[]; this.spin=[]; }
  floorMat(bi){ this.fm??={}; if(this.fm[bi])return this.fm[bi]; const B=BIOMES[bi]; let hub;
    const star=(g,x,y,r,k=8,q=.62)=>{g.beginPath();for(let i=0;i<k*2;i++){const a=i*Math.PI/k+Math.PI/k/2,R=i%2?r*q:r;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);}g.closePath();};
    const Z=1024, base=cv(Z,Z,g=>{g.fillStyle=B.floor2;g.fillRect(0,0,Z,Z);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*256+128,y=j*256+128;g.fillStyle=(i+j)%2?B.floor:B.floor2;g.fillRect(i*256+3,j*256+3,250,250);g.globalAlpha=.5;g.fillStyle=(i+j)%2?B.floor2:B.floor;star(g,x,y,112,8,.76);g.fill();g.globalAlpha=.55;g.fillStyle=B.wall;star(g,x,y,66,8,.7);g.fill();g.globalAlpha=1;}
      for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.09)';g.fillRect(Math.random()*Z,Math.random()*Z,1+Math.random()*4,1+Math.random()*3);} g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.6;for(let i=0;i<16;i++){let x=Math.random()*Z,y=Math.random()*Z;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=rnd(-34,34),y+=rnd(-34,34));g.stroke();}});
    const em=cv(Z,Z,g=>{g.fillStyle='#000';g.fillRect(0,0,Z,Z);g.strokeStyle='#fff';for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*512+256,y=j*512+256;g.globalAlpha=.75;g.lineWidth=5;star(g,x,y,168,8,.76);g.stroke();g.globalAlpha=.4;g.lineWidth=3;star(g,x,y,96,8,.6);g.stroke();for(let a=0;a<8;a++){const t=a*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(t)*168,y+Math.sin(t)*168);g.lineTo(x+Math.cos(t)*256*(a%2?1.414:1),y+Math.sin(t)*256*(a%2?1.414:1));g.stroke();}}});
    if(bi===3)hub=stageFloor(); const m=new THREE.MeshLambertMaterial({map:tex(hub?hub.base:base),emissiveMap:tex(hub?hub.em:em),emissive:B.line,emissiveIntensity:1}); m.userData.keep=1;
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uTime,uBeat;uniform vec3 uP;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float dd=distance(vW.xz,uP.xz);float ring=smoothstep(1.4,0.,abs(dd-(1.-uBeat)*16.))*uBeat;float ns=.5+.5*sin(vW.x*.7+uTime*.6)*sin(vW.z*.6-uTime*.5);totalEmissiveRadiance*=.2+ns*.28+ring*1.7+smoothstep(6.,0.,dd)*.22;`);};
    return this.fm[bi]=m; }
  wallTex(bi){ this.wt??={}; if(this.wt[bi])return this.wt[bi]; const B=BIOMES[bi]; const arch=(g,x,w,y0,y1)=>{g.beginPath();g.moveTo(x-w,y1);g.lineTo(x-w,y0+90);g.quadraticCurveTo(x-w,y0+30,x,y0);g.quadraticCurveTo(x+w,y0+30,x+w,y0+90);g.lineTo(x+w,y1);g.closePath();};
    const brickF=(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=-32;x<w;x+=64){const v=170+Math.random()*70|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x+(y/32%2)*32+2,y+2,60,28);}};
    const map=cv(256,692,(g,w,h)=>{g.fillStyle=B.wall;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=30)for(let x=-32;x<w;x+=64){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*.13})`;g.fillRect(x+(y/30%2)*32+1,y+1,62,28);}const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=q;g.fillRect(0,0,w,h);arch(g,128,88,130,610);g.fillStyle='rgba(0,0,0,.5)';g.fill();arch(g,128,70,165,610);const z=g.createLinearGradient(0,160,0,610);z.addColorStop(0,B.fog);z.addColorStop(1,B.trim);g.fillStyle=z;g.globalAlpha=.55;g.fill();g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,640,w,52);});
    const em=cv(256,692,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);arch(g,128,70,165,610);g.save();g.clip();const z=g.createLinearGradient(0,220,0,610);z.addColorStop(0,'#000');z.addColorStop(1,B.trim);g.fillStyle=z;g.globalAlpha=.3;g.fillRect(0,0,w,h);g.globalAlpha=.7;g.strokeStyle=B.trim;g.lineWidth=2.5;for(let y=170;y<640;y+=52)for(let x=24;x<256;x+=52){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R=i%2?13:25;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);}g.closePath();g.stroke();}g.restore();arch(g,128,88,130,610);g.strokeStyle=B.trim;g.lineWidth=5;g.globalAlpha=.9;g.stroke();});
    if(bi===3){const d=drapes(B);return this.wt[bi]={map:tex(d.map),em:tex(d.em),brick:tex(cv(256,256,brickF))};} return this.wt[bi]={map:tex(map),em:tex(em),brick:tex(cv(256,256,brickF))}; }
  pickDoors(n){ const b=this.backs.filter(d=>this.at(d.i+(d.a?1:0),d.j+(d.a?0:1))), out=[]; const mid=this.backs.reduce((a,d)=>[a[0]+d.x,a[1]+d.z],[0,0]).map(v=>v/this.backs.length); b.sort((p,q)=>Math.hypot(p.x-mid[0],p.z-mid[1])-Math.hypot(q.x-mid[0],q.z-mid[1])); const A=b.filter(d=>!d.a),Bk=b.filter(d=>d.a); const far=d=>out.every(o=>Math.hypot(o.x-d.x,o.z-d.z)>4.5); for(let k=0;out.length<n&&k<60;k++){const L=(k%2?Bk:A);const d=L.find(far);if(d)out.push(d);else if(k>4)break;} return out.map(d=>({x:d.x,z:d.z,a:d.a,open:false,reward:null})); }
  doorMeshes(){ const B=this.B; for(const d of this.doors){ const g=new THREE.Group(); g.position.set(d.x-(d.a?.1:0),0,d.z-(d.a?0:.1)); g.rotation.y=d.a?Math.PI/2:0; const p=new PB();
      for(const x of[-1,1]){p.add(G.cyl(.24,.3,3.5,12),B.wall,{p:[x*1.42,1.75,0]}).add(G.box(.72,.3,.72),B.trim,{p:[x*1.42,.15,0]}).add(G.lathe([[.24,0],[.42,.34],[.44,.46],[0,.46]],10),B.trim,{p:[x*1.42,3.4,0]}).add(G.tor(.26,.04,18),B.trim,{p:[x*1.42,.72,0],r:[1.57,0,0],glow:.9}).add(G.oct(.2),'#ffe2a6',{p:[x*1.42,4.2,0],glow:1,s:[1,1.5,1]});}
      p.add(G.tor(1.42,.24,30,Math.PI),B.wall,{p:[0,3.6,0]}).add(G.tor(1.2,.055,30,Math.PI),B.trim,{p:[0,3.6,.2],glow:1}).add(G.tor(1.64,.06,30,Math.PI),B.trim,{p:[0,3.6,.12]}).add(G.box(3.3,.12,1),B.wall,{p:[0,.04,.35]}).add(G.box(3,.05,.1),B.trim,{p:[0,.1,.84],glow:.8}).add(G.oct(.3),B.trim,{p:[0,5.22,.05],glow:.9,s:[1,1.4,.6]});
      const m=new THREE.Mesh(p.geo(),toon({rim:B.trim})),o=new THREE.Mesh(m.geometry,ink()); m.castShadow=true; g.add(m,o);
      d.u={o:{value:0},c:{value:new THREE.Color('#888')},cu:{value:0},gd:{value:0},T:{value:portraits()},uTime:uni.uTime,uBeat:uni.uBeat}; const v=new THREE.Mesh(new THREE.PlaneGeometry(2.4,4.8),new THREE.ShaderMaterial({transparent:true,uniforms:d.u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float o,uTime,uBeat,cu,gd;uniform vec3 c;uniform sampler2D T;
void main(){vec2 p=vec2((v.x-.5)*2.4,v.y*4.8);if(abs(p.x)>1.2||(p.y>3.6&&length(p-vec2(0.,3.6))>1.2))discard;float e=p.y>3.6?1.2-length(p-vec2(0.,3.6)):1.2-abs(p.x);
float t=uTime,sw=sin(p.y*3.-t*2.+sin(p.x*4.+t)*1.6)*.5+.5,rim=smoothstep(.42,0.,e);vec3 k=c*(.2+.3*sw+rim*1.5)+vec3(1.)*rim*rim*.5;
if(gd>.5){vec2 q=v;q.x+=sin(v.y*14.-t*2.4)*.006;vec3 a=texture2D(T,vec2(cu+clamp(q.x*.9+.05,.01,.99)/6.,q.y*.96+.03)).rgb;float l=dot(a,vec3(.3,.6,.1));a=mix(a,c*l*1.6,.18)*(.92+.12*uBeat);k=mix(a,k,clamp(rim*1.1+smoothstep(.24,.0,v.y)*.8,0.,1.));}
k=mix(vec3(.02,.015,.04)+c*0.,k,smoothstep(0.,1.,o*1.5-v.y*.5));k+=c*smoothstep(.12,.0,abs(o*1.5-.25-v.y))*(1.-o)*2.5;gl_FragColor=vec4(k,1.);}`})); v.position.set(0,2.4,.02); g.add(v);
      d.g=g; this.room.add(g);} }
  // coin: a dark medallion with a bright emblem, for things lying in the room; without it, the bare glowing sign
  iconTex(kind,coin){ this.it??={}; const id=kind+(coin?'@':''); if(this.it[id])return this.it[id]; const g0=GODS[kind], paths={coins:'M50 8a42 42 0 1 0 .1 0zM50 22a28 28 0 1 1-.1 0zM46 34h8v32h-8z',heart:'M50 90 14 52C-4 30 22 4 42 20l8 8 8-8C78 4 104 30 86 52z',remix:'M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z',shop:'M20 34h60l8 56H12zM34 34a16 20 0 0 1 32 0h-7a9 13 0 0 0-18 0z',rest:'M14 70h72v10H14zM30 66c-8-30 14-30 20-56 6 26 28 26 20 56z',boss:'M50 6C20 6 10 28 12 48l8 14 4 22h52l4-22 8-14C90 28 80 6 50 6zM34 40a10 12 0 1 0 .1 0zM66 40a10 12 0 1 0 .1 0z',door:'M50 10 84 50H62v40H38V50H16z'}; const c=cv(coin?256:192,coin?256:192,g=>{ if(coin){const c=g0?g0.col:kind==='heart'?'#ff5470':'#ffc850';g.shadowColor=c;g.shadowBlur=20;g.fillStyle='#120a22';g.beginPath();g.arc(128,128,96,0,7);g.fill();g.shadowBlur=8;g.lineWidth=7;g.strokeStyle=c;g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(128,128,86,0,7);g.stroke();g.translate(78,78);g.fillStyle='#fff';g.shadowColor=c;g.shadowBlur=26;const p=new Path2D(g0?g0.icon:paths[kind]||paths.door);g.fill(p,'evenodd');g.shadowBlur=0;g.globalAlpha=.42;g.fillStyle=c;g.fill(p,'evenodd');return;} g.translate(46,46);g.shadowColor=g0?g0.col:'#ffd36b';g.shadowBlur=22;g.fillStyle=g0?g0.col:kind==='heart'?'#ff5470':kind==='boss'?'#ff3355':'#ffd36b';const p=new Path2D(g0?g0.icon:paths[kind]||paths.door);g.fill(p,'evenodd');g.fill(p,'evenodd');}); return this.it[id]=tex(c,true,false); }
  // nearest cell with floor on every side
  open(x,z){ let b=null,bd=1e9; for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){ let ok=true; for(let a=-1;a<2&&ok;a++)for(let c=-1;c<2;c++)if(!this.at(i+a,j+c)){ok=false;break;} if(!ok)continue; const X=this.cx(i),Z=this.cx(j),d=(X-x)**2+(Z-z)**2+(this.obst.some(o=>Math.hypot(o.x-X,o.z-Z)<o.r+1.1)?99:0); if(d<bd){bd=d;b={x:X,z:Z};} } return b||this.nearest(x,z); }
  // would something of radius r standing here be in the way of a door, or between it and the camera?
  hides(x,z,r=.5){ return this.doors.some(d=>{ const a=x-d.x,b=z-d.z,out=d.a?a:b,side=Math.abs(d.a?b:a),f=(a+b)*.707,l=Math.abs(a-b)*.707; return (out>-.5&&out<5&&side<1.5+r)||(f>.2&&f<8&&l<1.3+r+f*.12); }); }
  openDoors(){ for(const d of this.doors){ d.open=true; const k=d.reward, god=!!GODS[k], c=GODS[k]?.col||(k==='heart'?'#ff5470':k==='boss'?'#ff2244':k==='rest'?'#ff9fc0':'#ffc850'); d.col=c; d.u.c.value.set(c); d.u.gd.value=god?1:0; if(god)d.u.cu.value=cell(k);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:this.iconTex(k),transparent:true,depthTest:false})); sp.userData.s=god?1.5:2.7; sp.position.set(0,god?5.7:2.6,.7); d.g.add(sp); d.sp=sp; const q=[d.x+(d.a?1.2:0),d.z+(d.a?0:1.2)]; d.lit=[pool(...q,2.7,c,.85,this.room)]; } }
  decor(bi,kind,inst,at,mat){
    const B=this.B, lampPos=[], put=(g,x,z,r,sc=1,ry=rnd(6.28))=>{const m=new THREE.Mesh(g,mat),o=new THREE.Mesh(g,this.deInk??=Object.assign(ink(),{userData:{keep:1}}));for(const q of[m,o]){q.position.set(x,0,z);q.rotation.y=ry;q.scale.setScalar(sc);this.room.add(q);}m.castShadow=true;m.receiveShadow=true;if(r)this.obst.push({x,z,r:r*sc});};
    const lamp=new PB().add(G.cyl(.05,.07,2.3,8),'#2a2238',{p:[0,1.15,0]}).add(G.cyl(.26,.32,.16,10),'#2a2238',{p:[0,.08,0]}).add(G.sph(.27,12),B.lamp,{p:[0,2.45,0],s:[1,1.2,1],glow:1}).add(G.cone(.2,.25,10),'#c79a4a',{p:[0,2.87,0]}).add(G.tor(.27,.03),'#c79a4a',{p:[0,2.45,0],r:[Math.PI/2,0,0]}).geo();
    const P0=[new PB().add(G.cyl(.5,.55,1.5,14),B.wall,{p:[0,.75,0]}).add(G.box(1.35,.3,1.35),B.wall,{p:[0,.15,0]}).add(G.tor(.52,.05),B.trim,{p:[0,.55,0],r:[1.57,0,0],glow:.8}).geo(),.75];
    const Pn = bi===0 ? P0 : [ (bi===1? new PB().add(G.box(1.2,1,1.2),'#7a4a2c',{p:[0,.5,0]}).add(G.box(1.26,.1,1.26),'#c79a4a',{p:[0,.95,0]}).add(G.box(1.26,.1,1.26),'#c79a4a',{p:[0,.1,0]}).add(G.sph(.3),'#2fd0c0',{p:[.2,1.25,.1],glow:.7}).add(G.sph(.22),'#ff5f8f',{p:[-.3,1.18,-.2],glow:.7}) : new PB().add(G.box(1.3,1.9,1),'#1b1b33',{p:[0,.95,0]}).add(G.cyl(.42,.42,.1,18),'#ff6ad5',{p:[0,.62,.5],r:[1.57,0,0],glow:.6}).add(G.cyl(.24,.24,.1,18),'#8a7dff',{p:[0,1.4,.5],r:[1.57,0,0],glow:.6})).geo(), .85];
    if(kind==='fight') for(let k=0;k<4;k++){const s=this.randomSpot(null); if(this.doors.every(d=>Math.hypot(d.x-s.x,d.z-s.z)>4)&&this.at(this.ci(s.x)+1,this.ci(s.z))&&this.at(this.ci(s.x),this.ci(s.z)+1)&&this.at(this.ci(s.x)-1,this.ci(s.z))&&this.at(this.ci(s.x),this.ci(s.z)-1)) put(Pn[0],s.x,s.z,Pn[1],rnd(.85,1.15),bi===2?Math.PI/4:rnd(6.28));}
    // lamps on back edges
    const bs=this.backs.filter((b,i)=>this.doors.every(d=>Math.hypot(d.x-b.x,d.z-b.z)>3)); for(let k=0;k<bs.length;k+=3){const b=bs[k];lampPos.push([b.x+(b.a?.6:0),b.z+(b.a?0:.6)]);} lampPos.forEach(([x,z])=>put(lamp,x,z,.3,1,0));
    // lamp light pools: painted glow instead of real point lights
    { const m=this.pools??=new THREE.MeshBasicMaterial({map:tex(cv(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);}),true,false),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}); (this.poolC??={})[bi]??=Object.assign(m.clone(),{color:new THREE.Color(B.lamp).multiplyScalar(.55)}); const P=[],U=[],h=4.25; for(const[lx,lz]of lampPos){const X=lx+.5-h,Z=lz+.5-h;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(this.at(i,j)){const x0=Math.max((i-HALF)*S,X),x1=Math.min((i-HALF+1)*S,X+2*h),z0=Math.max((j-HALF)*S,Z),z1=Math.min((j-HALF+1)*S,Z+2*h);if(x1<=x0||z1<=z0)continue;for(const[x,z]of[[x0,z0],[x0,z1],[x1,z1],[x0,z0],[x1,z1],[x1,z0]]){P.push(x,.03,z);U.push((x-X)/2/h,(z-Z)/2/h);}}}
      if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const I=new THREE.Mesh(g,this.poolC[bi]);I.renderOrder=2;this.room.add(I);} }
    if(bi===1){ // hanging mosaic lanterns
      const L=[]; for(const b of this.backs) for(let k=0;k<2;k++) if(Math.random()<.65){const x=b.x+(b.a?rnd(.3,1.6):rnd(-1,1)),z=b.z+(b.a?rnd(-1,1):rnd(.3,1.6));if(!this.hides(x,z,.3))L.push([x,rnd(3.4,5.6),z,rnd(.6,1.25)]);}
      ['#ff5f8f','#36e0d0','#ffc247','#8a7dff'].forEach((c,q)=>{const g=new PB().add(G.sph(.24,12),c,{glow:.9,s:[1,1.15,1]}).add(G.cone(.15,.16,8),'#c79a4a',{p:[0,.32,0]}).add(G.cyl(.012,.012,4,4),'#c79a4a',{p:[0,2.4,0]}).add(G.cone(.06,.22,6),'#c79a4a',{p:[0,-.36,0],r:[Math.PI,0,0]}).geo();inst(g,mat,L.filter((_,i)=>i%4===q),l=>at(l[0],l[1],l[2],0,[l[3],l[3],l[3]]));}); }
    if(bi===2){ const T=this.backs.filter((_,i)=>i%5===2).map(b=>[b.x-(b.a?.7:0),b.z-(b.a?0:.7),b.a]); const g=new PB().add(G.cyl(.08,.08,7,6),'#2a2a55',{p:[0,3.5,0]}).add(G.box(.7,.5,.5),'#1b1b33',{p:[0,6.8,.2],r:[.5,0,0]}).add(G.cyl(.2,.2,.1,14),'#ffd9f4',{p:[0,6.66,.5],r:[2,0,0],glow:1}).geo(); inst(g,mat,T,t=>at(t[0],0,t[1],t[2]?Math.PI/2:0)); 
      const bm=new THREE.MeshBasicMaterial({color:B.line,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}); T.forEach((t,i)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(1.9,8.5,20,1,true),bm);const p=new THREE.Group();p.position.set(t[0],6.7,t[1]);c.position.y=-4.2;p.add(c);p.userData={i,a:t[2]};this.room.add(p);this.spin.push(p);}); }
  }
  abyss(bi,put,at){ const B=this.B, inst=(...a)=>{const I=put(...a);if(I){I.receiveShadow=false;I.renderOrder=.5;}return I;};
    if(bi===0){ const m=new THREE.ShaderMaterial({uniforms:{...uni,a:{value:new THREE.Color(B.fog)},b:{value:new THREE.Color(B.trim)}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec3 w;uniform float uTime,uBeat;uniform vec3 a,b;float n(vec2 p){float v=0.;for(int i=0;i<4;i++){p=mat2(.8,.6,-.6,.8)*p*1.35+uTime*.12;v+=abs(sin(p.x)+cos(p.y));}return v*.25;}void main(){float k=pow(1.-clamp(n(w.xz*.33),0.,1.),2.2);float d=exp(-length(w.xz)*.035);gl_FragColor=vec4(a*.6+b*(k*1.1+.05)*d*(.65+uBeat*.3),1.);}`});const p=new THREE.Mesh(new THREE.PlaneGeometry(140,140),m);p.rotation.x=-Math.PI/2;p.position.y=-4.5;p.renderOrder=.9;this.room.add(p);
      const L=[];for(let x=-44;x<=44;x+=7)for(let z=-44;z<=44;z+=7){let ok=true;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(this.walk(x+i*2,z+j*2))ok=false;if(ok&&x+z<16)L.push([x,z]);} inst(new PB().add(G.cyl(.7,.8,14,12),B.wall,{p:[0,0,0]}).add(G.lathe([[.8,0],[1.5,1.2],[1.5,1.6],[0,1.6]],8),B.wall,{p:[0,6.6,0]}).add(G.tor(.86,.07),B.trim,{p:[0,-3.6,0],r:[1.57,0,0],glow:.8}).geo(),toon({rim:B.trim,rimK:.35}),L,([x,z])=>at(x,x+z>-6?-9:-3,z,0)); }
    else { const L=[],D=[],M=[];for(let x=-60;x<=52;x+=4.5)for(let z=-60;z<=52;z+=4.5){const h=rnd(4,bi===2?15:9),q=Math.random();(q<.12?D:q<.16&&bi===2?M:L).push([x+rnd(-1,1),z+rnd(-1,1),h]);}
      const win=(this.wins??={})[bi]??=tex(cv(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=20)for(let x=8;x<w;x+=20)if(Math.random()<.42){g.fillStyle=pick([B.lamp,B.line,'#ffd9a0','#ffd9a0']);g.globalAlpha=rnd(.35,1);g.fillRect(x,y,9,12);}})); const bm=new THREE.MeshLambertMaterial({color:B.floor2,emissiveMap:win,emissive:'#fff',emissiveIntensity:.95}); inst(new THREE.BoxGeometry(3.6,1,3.6),bm,L,([x,z,h])=>at(x,-24+h/2,z,0,[1,h,1]));
      const tm=toon({rim:B.trim,rimK:.4}); inst(new PB().add(G.box(3.8,6,3.8),B.wall,{p:[0,3,0]}).add(G.half(1.8,18),B.floor,{p:[0,6,0]}).add(G.cone(.12,1.2,6),'#ffd36b',{p:[0,8.3,0],glow:.8}).geo(),tm,D,([x,z])=>at(x,-22,z,0)); inst(new PB().add(G.cyl(.5,.6,13,10),B.wall,{p:[0,6.5,0]}).add(G.cyl(.85,.6,.5,10),B.trim,{p:[0,10.5,0],glow:.3}).add(G.cone(.55,3,10),B.floor,{p:[0,14.5,0]}).geo(),tm,M,([x,z])=>at(x,-23,z,0)); }
  }
  flash(x,y,z,col,i=40,d=.3){ const f=this.flashes.reduce((a,b)=>a.t<b.t?a:b); f.l.position.set(x,y,z); f.l.color.set(col); f.t=f.d=d; f.i=i; }
  frame(dt,target,lead){ uni.uTime.value+=dt; for(const f of this.flashes){f.t=Math.max(0,f.t-dt);f.l.intensity=f.i*(f.t/f.d)**2;}
    for(const p of this.spin||[]){const t=uni.uTime.value*.7+p.userData.i;if(p.userData.hub){p.rotation.set(.35+Math.sin(t)*.3,Math.PI/4,Math.cos(t*.8)*.5,'YXZ');continue;} p.rotation.set((p.userData.a?0:-.45)+Math.sin(t)*.25,0,(p.userData.a?.45:0)+Math.cos(t*1.3)*.25);}
    for(const d of this.doors){d.u.o.value+=((d.open?1:0)-d.u.o.value)*Math.min(1,dt*4);if(d.sp){const s=d.sp.userData.s*(1+Math.sin(uni.uTime.value*3)*.05)*Math.min(1,d.u.o.value*1.4);d.sp.scale.set(s,s,1);d.sp.visible=!(this.cl?.k>.25)&&!(this.hot&&d.sp.userData.s<2&&Math.hypot(this.hot.x-d.x,this.hot.z-d.z)<3);}}
    const g=this.grade.uniforms; g.t.value=uni.uTime.value%100; g.hit.value*=Math.exp(-dt*4); g.fl.value*=Math.exp(-dt*7); g.ab.value*=Math.exp(-dt*5);
    const tx=target.x+(lead?.x||0),tz=target.z+(lead?.z||0),k=1-Math.exp(-dt*(this.camK=Math.min(5.5,(this.camK??5.5)+dt*1.6))); this.camT.x+=(tx-this.camT.x)*k;this.camT.z+=(tz-this.camT.z)*k;
    this.zc=(this.zc||1)+((this.zoom)-(this.zc||1))*(1-Math.exp(-dt*3)); this.punch=Math.max(0,(this.punch||0)-dt*1.15); const D=27*this.zc*(1-.17*this.punch*this.punch*(3-2*this.punch)), s=this.shake=Math.max(0,this.shake-dt*2.2), q=s*s*.75*(this.shakeK??1), T=uni.uTime.value*38;
    this.cam.position.set(this.camT.x+D*.545+Math.sin(T)*q,D*.66,this.camT.z+D*.545+Math.cos(T*1.3)*q); this.cam.lookAt(this.camT.x+Math.sin(T*1.1)*q*.5,.6,this.camT.z+Math.cos(T*.9)*q*.5);
    { const f=this.focus,c=this.cl??={k:0,x:0,z:0}; if(f){c.x=f.x;c.z=f.z;c.d=f.d||1;c.s=(f.side||0)*.4;} c.k+=((f?1:0)-c.k)*(1-Math.exp(-dt*(f?3.2:4.5))); if(c.k>.002){ const e=c.k*c.k*(3-2*c.k),v=(innerWidth/innerHeight<1?1.45:1)*(c.d||1),h=(c.d||1)-1; this.cam.position.lerp(FA.set(c.x+2.45*v,2.86+h*.35,c.z+1.95*v),e); FB.set(this.camT.x,.6,this.camT.z).lerp(FC.set(c.x+.12+c.s,2.5-h*.55,c.z-.12-c.s),e); this.cam.lookAt(FB); } }
    this.sun.position.set(this.camT.x-7,25,this.camT.z+14); this.sun.target.position.set(this.camT.x,0,this.camT.z); this.pl.position.set(target.x+.8,3,target.z+.8);{const c=this.cl,e=c?.k||0; if(e>.4)this.pl.position.set(c.x+2.1,3.5,c.z+2.6); this.pl.intensity=e>.4?8*(e-.4)/.6:16*(1-e/.4); g.toneMappingExposure.value=1.25-.22*e;} // in a close-up the hero's lamp becomes a soft key beside the camera
    uni.uP.value.set(target.x,0,target.z); }
  render(){ if(this.quality||(this.fr++&1)===0)this.r.shadowMap.needsUpdate=true; this.post.render(); }
}
