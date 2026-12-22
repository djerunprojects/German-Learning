// One lean post chain: scene (MSAA) -> small bloom pyramid -> a single final pass to the screen
// that does bloom, tone mapping, colour grade and screen effects together.
import * as THREE from 'three';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const M=(fragmentShader,uniforms,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false,...o});
export class Post{
  constructor(r,scene,cam){ this.r=r;this.scene=scene;this.cam=cam;this.samples=4;this.scale=1; const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)); this.q=new THREE.Mesh(g);this.q.frustumCulled=false;this.qs=new THREE.Scene();this.qs.add(this.q);this.qs.matrixWorldAutoUpdate=false;this.qc=new THREE.Camera();
    this.down=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 a=texture2D(t,v+px*vec2(-1.,-1.)).rgb,b=texture2D(t,v+px*vec2(1.,-1.)).rgb,c=texture2D(t,v+px*vec2(-1.,1.)).rgb,d=texture2D(t,v+px).rgb;vec3 s=(a+b+c+d)*.25;if(first>.5){s=min(s,vec3(6.));float l=max(s.r,max(s.g,s.b));s*=smoothstep(.85,1.15,l);}gl_FragColor=vec4(s,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}});
    this.up=M(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/16.*k,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},k:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
    this.uniforms={ tDiffuse:{value:null}, tBloom:{value:null}, toneMappingExposure:{value:1.25}, t:{value:0}, hit:{value:0}, low:{value:0}, ab:{value:0}, fl:{value:0}, fc:{value:new THREE.Color('#fff')}, tint:{value:new THREE.Color('#fff')}, mute:{value:0} };
    this.final=M(`#include <tonemapping_pars_fragment>
varying vec2 v;uniform sampler2D tDiffuse,tBloom;uniform float t,hit,low,ab,fl,mute;uniform vec3 fc,tint;
void main(){vec2 d=v-.5;float r=dot(d,d);vec3 c=texture2D(tDiffuse,v).rgb;if(ab>.03){vec2 o=d*ab*.02;c.r=texture2D(tDiffuse,v+o).r;c.b=texture2D(tDiffuse,v-o).b;}
c+=texture2D(tBloom,v).rgb*.34;c=ACESFilmicToneMapping(c);c=sRGBTransferOETF(vec4(c,1.)).rgb;
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.18-mute*1.1);c=mix(c,c*c*(3.-2.*c),.35);c=mix(c*tint,c,smoothstep(0.,.75,l));
float vg=smoothstep(.62,.12,r);c*=mix(.42,1.,vg);c=mix(c,vec3(.9,.05,.12)*(l+.25),clamp((1.-vg)*(hit+low*(.55+.25*sin(t*5.))),0.,.9));
c+=fc*fl;c+=(fract(sin(dot(v*999.+t,vec2(12.9898,78.233)))*43758.5)-.5)*.02;gl_FragColor=vec4(c,1.);}`,this.uniforms);
    this.lv=[]; }
  size(w,h,scale,samples){ w=Math.max(8,Math.round(w*scale));h=Math.max(8,Math.round(h*scale)); if(this.rt&&this.rt.width===w&&this.rt.height===h&&this.rt.samples===samples)return; this.rt?.dispose();this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples,stencilBuffer:false}); this.lv.forEach(l=>l.dispose());this.lv=[]; let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.lv.push(new THREE.WebGLRenderTarget(a,b,{type:THREE.HalfFloatType,depthBuffer:false}));} }
  pass(m,t){ this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.qs,this.qc); }
  render(){ const r=this.r,L=this.lv,ac=r.autoClear; r.setRenderTarget(this.rt);r.render(this.scene,this.cam); r.shadowMap.needsUpdate=false; r.autoClear=false;
    let src=this.rt;const d=this.down.uniforms,u=this.up.uniforms; L.forEach((l,i)=>{d.t.value=src.texture;d.px.value.set(1/src.width,1/src.height);d.first.value=i?0:1;this.pass(this.down,l);src=l;}); for(let i=L.length-1;i>0;i--){u.t.value=L[i].texture;u.px.value.set(1/L[i].width,1/L[i].height);u.k.value=.8;this.pass(this.up,L[i-1]);}
    this.uniforms.tDiffuse.value=this.rt.texture;this.uniforms.tBloom.value=L[0].texture;this.pass(this.final,null);r.autoClear=ac; }
}
