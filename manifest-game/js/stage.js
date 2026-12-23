// Living portraits. One small WebGL2 renderer brings each painted goddess to life: hair in the wind, blinking, breathing
// and depth that follows the pointer, between her painted backdrop and live light effects. It then copies the result
// into whichever <canvas class="gp"> is on screen. Nothing here runs during combat.
import { ART } from './atlas.js';
const KEYS=['zoktay','sueda','mina','esin','hilal','lidya'];
const COL={zoktay:[.18,.62,1],sueda:[.1,.85,.5],mina:[1,.72,.12],esin:[.6,.42,1],hilal:[.72,.78,1],lidya:[1,.3,.66]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}`;
// The painting. Space: the point between the eyes is 0,0 and a face is about 210 units wide.
const VS=`#version 300 es
in vec2 a;uniform vec4 B,V;out vec2 u;void main(){u=a;gl_Position=vec4(((B.xy+a*B.zw)*V.xy+V.zw)*vec2(1,-1),0,1);}`;
// M: red = loose hair, green = nearness, blue = head. E: the same eyes, closed.
const FS=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D T,M,E;uniform vec4 B,ER,fx;uniform vec2 turn,blink,face,lid;uniform float t;out vec4 o;
void main(){vec3 m=texture(M,u).rgb;float br=sin(t*1.6),as=B.w/B.z;vec2 d=turn*vec2(.017,.008)*(m.g-.42);
d.x+=m.r*(.0105*sin(t*1.3+u.y*8.+u.x*4.)+.0042*sin(t*2.7+u.y*19.)+.004*sin(t*.6));d.y+=m.r*.0042*sin(t*1.9+u.x*11.);d.y-=br*.0016*(1.-.4*m.b);d.x+=br*(u.x-face.x)*.0045*(1.-m.b);
vec2 q=u-d,p=face+vec2(0,.13);float g=m.b*(.011*sin(t*.85)+turn.x*.016);vec2 r=(q-p)*vec2(1,as);q=p+vec2(r.x*cos(g)-r.y*sin(g),r.x*sin(g)+r.y*cos(g))/vec2(1,as);
vec4 c=texture(T,q);vec2 e=(q-ER.xy)/ER.zw;if(all(greaterThan(e,vec2(0)))&&all(lessThan(e,vec2(1)))){vec4 k=texture(E,e);bool L=q.x<face.x;float d=clamp(e.y-(L?lid.x:lid.y)+.14,0.,.3)*2.,b=smoothstep(d,d+.09,(L?blink.x:blink.y)*.8);c=c*(1.-k.a*b)+k*b;}
c.rgb+=fx.rgb*fx.a*(dot(c.rgb,vec3(.3,.6,.1))*.8+.1*c.a);o=c;}`;
const QS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*2.-1.;gl_Position=vec4(v,0,1);}`;
// light and weather over the painted backdrop (P=0), and sparks in front (P=1). w is in painting units with the eyes at the origin.
const SS=`#version 300 es
precision highp float;in vec2 v;uniform vec4 V;uniform float t;uniform int K,P;uniform vec3 C;uniform vec2 turn;uniform vec4 B;uniform sampler2D G;out vec4 o;
${NOISE}
float ring(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
vec3 drops(vec2 w,float cell,vec2 vel,float size,float seed){vec2 q=w/cell+vel*t+seed*17.3,i=floor(q),f=fract(q)-.5;float r=h1(i+seed);vec2 c=(vec2(h1(i+3.1+seed),h1(i+7.7+seed))-.5)*.6;c.x+=.12*sin(t*1.5+r*20.);return vec3(length((f-c))*cell/size,r,step(.45,r));}
void main(){vec2 w=(v*vec2(1,-1)-V.zw)/V.xy;w+=turn*vec2(9.,6.)*(P==0?1.:-3.);vec2 q=w-vec2(0,-45);float r=length(q),a=atan(q.y,q.x);vec3 c=vec3(0);float A=1.;
if(P==1){A=0.;
 if(K==0){for(int i=0;i<2;i++){vec3 d=drops(w,170.,vec2(.1,.35),3.+float(i)*2.,float(i));float s=d.z*smoothstep(1.,0.,d.x)*step(.4,fract(t*3.+d.y*9.));c+=(vec3(.6,.9,1.)+C)*s;}}
 if(K==1){for(int i=0;i<2;i++){vec3 d=drops(w,210.,vec2(0.,.22),6.,float(i)+2.);c+=C*1.6*d.z*(smoothstep(1.,.2,d.x)+.5*ring(d.x,2.4+sin(t*3.+d.y*9.)*.8,.5));}}
 if(K==2){for(int i=0;i<3;i++){vec3 d=drops(w,150.+float(i)*60.,vec2(.05,-.28),7.+float(i)*2.,float(i)+4.);vec3 k=d.y>.8?vec3(1.,.35,.5):d.y>.65?vec3(.4,.8,1.):vec3(1.,.85,.35);c+=k*d.z*smoothstep(1.,.5,d.x)*(.55+.45*sin(t*7.+d.y*40.));}}
 if(K==3){for(int i=0;i<4;i++){float k=float(i);vec3 d=drops(w,110.+k*55.,vec2(.1+.05*k,-.2-.06*k),3.+k*2.4,k+7.);c+=vec3(.93,.9,1.)*d.z*smoothstep(1.,.1,d.x)*(1.-k*.13);}}
 if(K==4){for(int i=0;i<2;i++){vec3 d=drops(w,190.,vec2(-.06,.1),5.,float(i)+12.);float s=smoothstep(1.,0.,d.x);c+=vec3(.85,.9,1.)*d.z*s*(.4+.6*sin(t*2.5+d.y*30.));}}
 if(K==5){for(int i=0;i<3;i++){float k=float(i);vec3 d=drops(w+vec2(sin(t*1.3+w.y*.01)*14.,0),130.+k*45.,vec2(.04,.4+.12*k),3.6+k*2.,k+15.);c+=mix(vec3(1.,.25,.6),vec3(1.,.8,.55),d.y)*1.5*d.z*smoothstep(1.,.1,d.x);}}
 o=vec4(c*mix(.12,1.,smoothstep(80.,190.,length(w-vec2(0,35.)))),0.);return;}
vec2 b=(w-B.xy)/B.zw;b=(b-.5)*.95+.5;float up=smoothstep(.75,.0,b.y);
if(K==5)b+=vec2(ns(vec2(w.x*.012,w.y*.01+t*1.7))-.5,ns(vec2(w.x*.011+9.,w.y*.012+t*1.5))-.5)*vec2(.022,.03);
if(K==3)b.x+=(ns(vec2(w.x*.004+t*.12,w.y*.003))-.5)*.03*up;if(K==4)b.x+=(ns(vec2(w.y*.012,t*.13))-.5)*.008;
c=texture(G,b).rgb;float lum=dot(c,vec3(.3,.5,.2));
if(K==0){float F=0.;for(int i=0;i<2;i++){float k=float(i),e=floor(t*.75+k*.43),x0=(h1(vec2(e,k))-.5)*900.,life=fract(t*.75+k*.43),x=x0+(fb(vec2(w.y*.011+e,k*9.))-.5)*330.+(ns(vec2(w.y*.06,e))-.5)*36.,l=exp(-life*8.)*(.6+.4*sin(life*90.));c+=vec3(.75,.93,1.)*l*(3./(abs(w.x-x)+2.5)+smoothstep(130.,0.,abs(w.x-x))*.3);F+=l;}c+=(vec3(.10,.26,.5)+c*.5)*F*.35;}
if(K==1){c*=1.+.22*sin(t*3.6)*lum;for(int i=0;i<4;i++){float k=float(i),R=mod(k*170.+t*95.,680.),A2=smoothstep(680.,200.,R)*smoothstep(90.,220.,R),rr=r+(6.+R*.02)*sin(a*14.+t*2.)*sin(a*5.-t*2.);c+=C*(ring(rr,R,3.)*.55+ring(rr,R,26.)*.12)*A2;}}
if(K==2){for(int i=0;i<4;i++){float k=float(i);vec2 d=w-vec2((k-1.5)*300.,-820.);float an=atan(d.x,d.y)-(1.5-k)*.2-sin(t*.55+k*1.7)*.2;c+=vec3(1.,.72,.3)*smoothstep(.12,.0,abs(an))*.2*smoothstep(1700.,200.,length(d));}c*=1.+.1*sin(t*2.2);}
if(K==3){float n2=fb(vec2(w.x*.009+t*.08,w.y*.0016));c+=mix(vec3(.5,.25,1.),vec3(.3,.9,1.),n2)*pow(n2,2.4)*up*.75;}
if(K==4){vec2 sg=floor(w/30.);float sr=h1(sg);c+=vec3(.9,.94,1.)*step(.93,sr)*smoothstep(.12,.0,length(fract(w/30.)-.5))*(.5+.5*sin(t*2.+sr*90.))*up*smoothstep(.55,.2,lum);c*=1.+.07*sin(t*.9);}
if(K==5){c*=1.+.3*(ns(vec2(t*5.,w.y*.004))-.4)*smoothstep(.1,.6,lum);}
o=vec4(clamp(c,0.,1.),1.);}`;
let gl,cv,pr,ps,box,uP={},uS={}; const S={}; // per goddess state
function prog(v,f,u){ const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k);}return p; }
function init(){ if(gl)return true; cv=document.createElement('canvas');cv.width=cv.height=16;gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!gl)return false;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;for(const k in S){const s=S[k];s.tex=s.full=s.map=s.eye=s.bg=null;}setTimeout(()=>{if(init())for(const k in S)textures(k);},400);});
  pr=prog(VS,FS,uP);ps=prog(QS,SS,uS);box=gl.createVertexArray();gl.bindVertexArray(box);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true; }
const upload=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t;};
const textures=k=>{const s=S[k],im=s.im,c=document.createElement('canvas');c.width=im.width>>1;c.height=im.height>>1;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);s.tex=upload(c);s.map=upload(s.mapI);s.eye=upload(s.eyeI);s.bg=upload(s.bgI);};
const load=async n=>{const im=new Image();im.src=`art/${n}.webp`;await im.decode();return im;};
export async function loadArt(){ if(!init())return; await Promise.all(KEYS.map(async(k,i)=>{const[im,mapI,eyeI,bgI]=await Promise.all([k,k+'_m',k+'_e',k+'_b'].map(load)),A=ART[k];S[k]={im,mapI,eyeI,bgI,ph:i*2.3,bl:2+i*.7,wink:3,tx:0,ty:0,box:[-A.x*A.s,-A.y*A.s,A.w*A.s,A.h*A.s]};textures(k);})); for(const k of KEYS){S[k].still={};for(const[id,w,h]of[['s',220,220],['c',760,460]]){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c,k,id,1.2+S[k].ph,w,h);S[k].still[id]=c;}} }
// framing: painting units to pixels, and where the eyes land. fit() then keeps the painting covering its frame.
const FRAME={ t:(w,h)=>[Math.max(w/400,h/1230),.5,.31], b:(w,h)=>w>h*1.05?[h/600,.5,.46]:[Math.min(h/960,w/600),.5,.36], g:(w,h)=>[Math.max(h/520,w/520),.5,.45], s:(w,h)=>[h/360,.5,.47], c:(w,h)=>[h/470,.42,.5] };
function fit(id,w,h,B){ let[sc,x,y]=FRAME[id](w,h);sc=Math.max(sc,w/B[2]*1.03,h/B[3]*1.03);const at=(p,L,b,l)=>{const m=l*sc*.013;return clamp(p*L,L-(b+l)*sc+m,-b*sc-m)/L;};return[sc,at(x,w,B[0],B[2]),at(y,h,B[1],B[3])]; }
const bind=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);};
function paint(out,k,id,t,w,h,o={}){ const s=S[k],A=ART[k];if(!gl||!s?.tex)return; const B=s.box,[sc,fx,fy]=fit(id,w,h,B),V=[2*sc/w,2*sc/h,fx*2-1,fy*2-1]; if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h);}
  gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(box); const scene=id!=='s'&&id!=='c',turn=o.turn||[0,0],K=KEYS.indexOf(k);
  const bg=P=>{gl.useProgram(ps);bind(0,s.bg);gl.uniform1i(uS.G,0);gl.uniform4fv(uS.B,B);gl.uniform4fv(uS.V,V);gl.uniform1f(uS.t,t);gl.uniform1i(uS.K,K);gl.uniform1i(uS.P,P);gl.uniform3fv(uS.C,COL[k]);gl.uniform2fv(uS.turn,turn);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
  if(scene)bg(0); gl.useProgram(pr);bind(0,s.full||s.tex);bind(1,s.map);bind(2,s.eye);gl.uniform1i(uP.T,0);gl.uniform1i(uP.M,1);gl.uniform1i(uP.E,2);gl.uniform4fv(uP.B,B);gl.uniform4fv(uP.V,V);gl.uniform4fv(uP.ER,A.eye);gl.uniform2f(uP.face,A.x/A.w,A.y/A.h);gl.uniform2f(uP.lid,...A.lid);gl.uniform1f(uP.t,t);gl.uniform2fv(uP.turn,turn);gl.uniform2fv(uP.blink,o.blink||[0,0]);
  const e=t*.75,fl=K===0?(Math.exp(-(e%1)*8)+Math.exp(-((e+.43)%1)*8))*.14:K===5?.05+.04*Math.sin(t*9)*Math.sin(t*5.3):K===2?.04+.04*Math.sin(t*2.2):.03;gl.uniform4f(uP.fx,...COL[k],scene?fl:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4); if(scene)bg(1);
  const x=out.getContext('2d');if(out.width!==w||out.height!==h){out.width=w;out.height=h;}else x.clearRect(0,0,w,h);x.drawImage(cv,0,cv.height-h,w,h,0,0,w,h); }
// a still of the full poster view, for banners and doors in the 3D world
export function poster(k,w,h){ if(!gl||!S[k]?.tex)return null; const c=document.createElement('canvas');c.width=w;c.height=h;paint(c,k,'t',1.2+S[k].ph,w,h);return c; }
const live=document.getElementsByClassName('gp'); // When the device is slow, portraits first take turns to redraw (every nth frame) and only then lose resolution, so they stay crisp.
const LEVELS=[[1,1],[1,2],[1,3],[.85,3],[.85,4],[.7,6]]; let ptr=null,lv=0,slow=0,last=0,fast=0,drops=0,frame=0; const calm=matchMedia('(prefers-reduced-motion:reduce)');
addEventListener('pointermove',e=>{ptr=[e.clientX,e.clientY,performance.now()];},{passive:true});
function full(k){ const s=S[k];s.used=performance.now();if(s.full||s.busy)return;s.busy=1;createImageBitmap(s.im,{premultiplyAlpha:'premultiply'}).then(b=>{s.busy=0;if(gl&&!s.full)s.full=upload(b);b.close?.();}).catch(()=>{s.busy=0;}); }
function tick(now){ requestAnimationFrame(tick); const ms=now-last;last=now; if(!gl||document.hidden)return; const[q,nth]=LEVELS[lv],dt=Math.min(.12,Math.min(.05,ms/1000)*nth); let any=0,turn=frame++;
  for(const c of live){ const k=c.dataset.k,id=c.dataset.v,s=S[k];if(!s?.still?.c)continue; if(id==='s'||id==='c'){if(!c._d){c._d=1;const im=s.still[id];c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);}continue;}
    if(calm.matches&&c._d)continue; const b=c.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight||c.clientWidth<4)continue; const d=Math.min(devicePixelRatio||1,id==='b'?2:1.75)*q,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d); any=1; if(turn++%nth&&c._d)continue;
    if(fit(id,w,h,s.box)[0]*s.box[2]>s.im.width*.56)full(k);
    // blink, wink, gaze
    s.bl-=dt;if(s.bl<0){s.bl=Math.random()<.2?.32:2.2+Math.random()*3;s.bt=.22;} s.bt=Math.max(0,(s.bt||0)-dt);const bk=s.bt?Math.sin(Math.min(1,s.bt/.22)*Math.PI):0; let wk=0;if(k==='lidya'){s.wink-=dt;if(s.wink<0)s.wink=6.5;wk=clamp(Math.min(s.wink,1.25-s.wink)*9,0,1);if(s.wink>1.25)wk=0;}
    let gx,gy;if(ptr&&now-ptr[2]<4000){gx=clamp((ptr[0]-b.left-b.width/2)/420,-1,1);gy=clamp((ptr[1]-b.top-b.height*.36)/420,-1,1);}else{const u=now/1000+s.ph;gx=Math.sin(u*.43)*.6;gy=Math.sin(u*.31)*.3;} const e=1-Math.exp(-dt*4.5);s.tx+=(gx-s.tx)*e;s.ty+=(gy-s.ty)*e;
    paint(c,k,id,now/1000+s.ph,w,h,{turn:[s.tx,s.ty],blink:[Math.max(bk,wk),bk]});c._d=1; }
  if(any){slow=slow*.95+Math.min(ms,100)*.05;if(slow>24&&lv<LEVELS.length-1){lv++;slow=16;fast=0;drops++;}else if(slow<17.5&&lv&&drops<8&&++fast>240){lv--;fast=0;}} for(const k in S){const s=S[k];if(s.full&&now-s.used>9000){gl.deleteTexture(s.full);s.full=null;}} }
requestAnimationFrame(tick);
export const stageInfo=()=>({lv,full:KEYS.filter(k=>S[k]?.full),slow});
