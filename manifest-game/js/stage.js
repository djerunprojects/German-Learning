// Living portraits. One small WebGL2 renderer bends each goddess's painted layers (hair in the wind, blinking,
// eyes that follow the pointer, head turns, breathing) over her own animated scene, then copies the result
// into whichever <canvas class="gp"> is on screen. Nothing here runs during combat.
import { ATLAS } from './atlas.js';
const KEYS=['zoktay','sueda','mina','esin','hilal','lidya'], DIR={zoktay:1,sueda:1,mina:1,esin:-1,hilal:-1,lidya:-1}, TILT={zoktay:.05,sueda:.12,mina:-.07,esin:-.06,hilal:.1,lidya:-.12};
const COL={zoktay:[.18,.62,1],sueda:[.1,.85,.5],mina:[1,.72,.12],esin:[.6,.42,1],hilal:[.72,.78,1],lidya:[1,.3,.66]}, SEQ=['arms','back','body','face','sclera','iris','lash','closed','front','hand'];
const lin=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}`;
const VS=`#version 300 es
in vec2 a;uniform vec4 B,U,MB,MU,V;uniform float t,tilt,dir;uniform vec2 turn,look,blink;uniform int L;out vec2 u,m;out float hide;
void main(){vec2 p=B.xy+a*B.zw,o=p;u=U.xy+a*U.zw;m=vec2(0);hide=0.;float br=sin(t*1.6);
bool eye=L>=4&&L<=6;float bl=(o.x-12.*dir)*dir<0.?blink.x:blink.y;
if(L==5){vec2 q=o+look;p+=look;m=MU.xy+(q-MB.xy)/MB.zw*MU.zw;}
if(eye){p.y=13.+(p.y-13.)*mix(1.,.08,bl);hide=step(.6,bl);}if(L==7)hide=1.-step(.6,bl);
vec2 h=p;float b=max(0.,1.-pow(o.x/120.,2.)-pow((o.y-10.)/185.,2.)),d=L==1?-.35:L==8?mix(.55,1.05,smoothstep(120.,-120.,o.y)):.35+.75*b;
if(L==1||L==8){float s=clamp((o.y-70.)/520.,0.,1.);s=s*sqrt(s);h.x+=s*(24.*sin(t*1.35+o.y*.0075+o.x*.004)+9.*sin(t*2.9+o.y*.017)-dir*14.*(1.+sin(t*.6)));h.y+=s*9.*sin(t*1.9+o.x*.011);h.x-=turn.x*s*16.;}
h+=turn*vec2(17.,10.)*d;float g=tilt+.022*sin(t*.85)+turn.x*.035,c=cos(g),s=sin(g);h-=vec2(0,190);h=vec2(c*h.x-s*h.y,s*h.x+c*h.y)+vec2(0,190.-br*3.2);
vec2 y=p;y.y-=br*4.5*smoothstep(760.,260.,o.y);y.x+=br*o.x*.006-turn.x*3.;
float w=L==0?smoothstep(170.,-70.,o.y):(L==2||L==9)?0.:1.;if(L==9)y+=vec2(sin(t*1.7)*5.,-br*4.)*smoothstep(520.,60.,o.y);
p=mix(y,h,w);gl_Position=vec4((p*V.xy+V.zw)*vec2(1,-1),0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;in vec2 u,m;in float hide;uniform sampler2D T;uniform int L;uniform vec4 fx;out vec4 o;
void main(){if(hide>.5)discard;vec4 c=texture(T,u);if(L==5)c*=texture(T,m).a;float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb+=fx.rgb*fx.a*(l*.8+.1*c.a);o=c;}`;
const QS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*2.-1.;gl_Position=vec4(v,0,1);}`;
// scene behind (P=0) and sparks in front (P=1). w is in painting units with the head at the origin.
const SS=`#version 300 es
precision highp float;in vec2 v;uniform vec4 V;uniform float t;uniform int K,P;uniform vec3 C;uniform vec2 turn;out vec4 o;
${NOISE}
float ring(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
float star(vec2 p,float n,float k){float a=atan(p.y,p.x),s=6.2832/n;a=abs(mod(a+s*.5,s)-s*.5);return length(p)*cos(a-k*step(.0,a))+a*length(p)*k;}
vec3 drops(vec2 w,float cell,vec2 vel,float size,float seed){vec2 q=w/cell+vel*t+seed*17.3,i=floor(q),f=fract(q)-.5;float r=h1(i+seed);vec2 c=(vec2(h1(i+3.1+seed),h1(i+7.7+seed))-.5)*.6;c.x+=.12*sin(t*1.5+r*20.);return vec3(length((f-c))*cell/size,r,step(.45,r));}
void main(){vec2 w=(v*vec2(1,-1)-V.zw)/V.xy;w+=turn*vec2(9.,6.)*(P==0?1.:-3.);vec2 q=w-vec2(0,-45);float r=length(q),a=atan(q.y,q.x);vec3 c=vec3(0);float A=1.;
if(P==1){A=0.;
 if(K==0){for(int i=0;i<2;i++){vec3 d=drops(w,170.,vec2(.1,.35),3.+float(i)*2.,float(i));float s=d.z*smoothstep(1.,0.,d.x)*step(.4,fract(t*3.+d.y*9.));c+=(vec3(.6,.9,1.)+C)*s;}}
 if(K==1){for(int i=0;i<2;i++){vec3 d=drops(w,210.,vec2(0.,.22),6.,float(i)+2.);c+=C*1.6*d.z*(smoothstep(1.,.2,d.x)+.5*ring(d.x,2.4+sin(t*3.+d.y*9.)*.8,.5));}}
 if(K==2){for(int i=0;i<3;i++){vec3 d=drops(w,150.+float(i)*60.,vec2(.05,-.28),7.+float(i)*2.,float(i)+4.);vec3 k=d.y>.8?vec3(1.,.35,.5):d.y>.65?vec3(.4,.8,1.):vec3(1.,.85,.35);c+=k*d.z*smoothstep(1.,.5,d.x)*(.55+.45*sin(t*7.+d.y*40.));}}
 if(K==3){for(int i=0;i<4;i++){float k=float(i);vec3 d=drops(w,110.+k*55.,vec2(.1+.05*k,-.2-.06*k),3.+k*2.4,k+7.);c+=vec3(.93,.9,1.)*d.z*smoothstep(1.,.1,d.x)*(1.-k*.13);}}
 if(K==4){for(int i=0;i<2;i++){vec3 d=drops(w,190.,vec2(-.06,.1),5.,float(i)+12.);float s=smoothstep(1.,0.,d.x);c+=vec3(.85,.9,1.)*d.z*s*(.4+.6*sin(t*2.5+d.y*30.));}}
 if(K==5){for(int i=0;i<3;i++){float k=float(i);vec3 d=drops(w+vec2(sin(t*1.3+w.y*.01)*14.,0),130.+k*45.,vec2(.04,.4+.12*k),3.6+k*2.,k+15.);c+=mix(vec3(1.,.25,.6),vec3(1.,.8,.55),d.y)*1.5*d.z*smoothstep(1.,.1,d.x);}}
 o=vec4(c,0.);return;}
float g=smoothstep(900.,60.,r);
if(K==0){float n=fb(w*.0042+vec2(t*.05,-t*.02)),n2=fb(w*.009+n*2.-t*.04);c=mix(vec3(.01,.02,.09),vec3(.04,.24,.62),n*1.2)+vec3(.1,.5,.9)*pow(n2,3.)*1.2;float F=0.;for(int i=0;i<3;i++){float k=float(i),e=floor(t*1.1+k*.37),x0=(h1(vec2(e,k))-.5)*820.,life=fract(t*1.1+k*.37);float x=x0+(fb(vec2(w.y*.011+e,k*9.))-.5)*330.+(ns(vec2(w.y*.06,e))-.5)*36.;float b=exp(-life*7.)*(.6+.4*sin(life*90.));c+=vec3(.75,.93,1.)*b*(3./(abs(w.x-x)+2.5)+.0+smoothstep(130.,0.,abs(w.x-x))*.35);F+=b;}c+=vec3(.12,.3,.55)*F*.3;float jag=250.+(ns(vec2(cos(a),sin(a))*9.+floor(t*9.)*vec2(7.3,3.1))-.5)*46.;c+=vec3(.5,.85,1.)*ring(r,jag,5.)*.9+C*ring(r,jag,46.)*.4;}
if(K==1){float n=fb(vec2(w.x*.004+t*.05,w.y*.0014));c=mix(vec3(.0,.05,.07),vec3(.02,.34,.27),n);c+=vec3(.12,.95,.55)*pow(n,2.6)*smoothstep(500.,-400.,w.y)*1.5;for(int i=0;i<5;i++){float k=float(i),R=200.+k*78.+sin(t*2.+k)*6.,amp=(9.+k*3.)*(.5+.5*sin(t*1.7-k));float rr=r+amp*sin(a*14.+t*3.*(mod(k,2.)*2.-1.))*sin(a*5.-t*2.);c+=mix(C,vec3(.85,1.,.9),.35)*ring(rr,R,3.4)*(1.-k*.15)+C*ring(rr,R,24.)*.18;}float bx=floor(w.x/34.),hh=70.+190.*fb(vec2(bx*.6,t*1.6))*(.6+.4*sin(t*4.+bx));float bar=step(abs(fract(w.x/34.)-.5),.36)*step(560.-hh,w.y);c+=C*bar*.55*smoothstep(330.,640.,w.y);}
if(K==2){c=mix(vec3(.13,.03,.1),vec3(.5,.18,.05),smoothstep(-400.,700.,w.y)*.6+g*.45);for(int i=0;i<5;i++){float k=float(i);vec2 s=vec2((k-2.)*230.,-640.);float A2=(2.-k)*.17+sin(t*.7+k*1.7)*.22;vec2 d=w-s;float an=atan(d.x,d.y)-A2;c+=mix(vec3(1.,.75,.25),vec3(1.,.45,.55),mod(k,2.)*.7)*smoothstep(.13,.0,abs(an))*.5*smoothstep(1500.,100.,length(d));}for(int i=0;i<3;i++){vec3 d=drops(w,240.+float(i)*70.,vec2(.02,.03),34.+float(i)*14.,float(i)+30.);c+=vec3(1.,.7,.3)*d.z*(smoothstep(1.,.86,d.x)*.13+ring(d.x,.94,.06)*.12);}float A3=a+t*.12;float sd=r*(1.-.24*abs(fract(A3*5./6.2832)*2.-1.));c+=vec3(1.,.86,.4)*ring(sd,226.,5.)*1.1+C*ring(sd,226.,60.)*.35;}
if(K==3){float n=fb(vec2(w.x*.003-t*.03,w.y*.001+t*.02)),n2=fb(vec2(w.x*.009+t*.06,w.y*.0016));c=mix(vec3(.05,.03,.16),vec3(.25,.16,.56),g*.8);c+=mix(vec3(.5,.25,1.),vec3(.3,.9,1.),n2)*pow(n2,2.)*smoothstep(420.,-420.,w.y)*1.25*smoothstep(.2,.7,n);float s=a+t*.07;float f=abs(fract(s*6./6.2832)-.5)*6.2832/6.;vec2 pp=vec2(cos(f),sin(f))*r;float arm=smoothstep(5.,1.5,pp.y)*step(150.,r)*step(r,330.);for(int i=0;i<3;i++){float R=205.+float(i)*44.;vec2 b2=pp-vec2(R,0);float br2=abs(b2.y-b2.x*1.2);arm=max(arm,smoothstep(6.,1.5,br2)*step(0.,b2.x)*step(b2.x,38.-float(i)*7.));}c+=vec3(.86,.82,1.)*arm*.95+C*smoothstep(150.,0.,abs(r-250.))*.32;}
if(K==4){vec2 mq=w-vec2(46.,-120.);float mr=length(mq);c=mix(vec3(.015,.02,.075),vec3(.1,.13,.34),smoothstep(600.,-500.,w.y)*.5+smoothstep(700.,200.,mr)*.6);vec2 sg=floor(w/26.);float sr=h1(sg);vec2 sf=fract(w/26.)-.5;c+=vec3(.9,.93,1.)*step(.93,sr)*smoothstep(.13,.0,length(sf))*(.5+.5*sin(t*2.+sr*90.));float disc=smoothstep(292.,288.,mr);float cr=fb(mq*.011+4.)*.6+fb(mq*.03)*.3;vec3 mo=mix(vec3(.62,.67,.86),vec3(1.,.99,.95),smoothstep(.25,.62,cr))*(1.02-.35*smoothstep(-100.,330.,mq.x*-.6+mq.y*.5));c=mix(c,mo,disc*.96);c+=vec3(.7,.78,1.)*smoothstep(230.,0.,mr-288.)*(1.-disc)*.55;float cl=fb(vec2(w.x*.0035+t*.035,w.y*.011));c=mix(c,vec3(.13,.16,.36),smoothstep(.45,.75,cl)*.78*smoothstep(-420.,420.,w.y));}
if(K==5){vec2 f=vec2(w.x*.0062,w.y*.0042+t*.62);float n=fb(f+fb(f*1.7)*.9),hgt=smoothstep(-560.,640.,w.y);c=mix(vec3(.1,.01,.12),vec3(.42,.03,.3),hgt);float fl=smoothstep(.22,.95,n*.85+hgt*.62-.22);c=mix(c,vec3(1.,.13,.5),fl);c=mix(c,vec3(1.,.55,.45),smoothstep(.55,1.,fl*(.55+n*.7)));c=mix(c,vec3(1.,.93,.7),smoothstep(.82,1.1,fl*(.55+n*.75)));float R=242.+(fb(vec2(cos(a),sin(a))*2.4+vec2(3.,t*1.1))-.5)*70.*(1.+.6*sin(a*3.));float fr=smoothstep(52.,0.,r-R)*smoothstep(-16.,8.,r-R);c+=vec3(1.,.5,.6)*fr*.9+vec3(1.,.9,.7)*ring(r,R,7.)*.8;}
c*=mix(.5,1.,g*.9+.25);o=vec4(pow(clamp(c,0.,1.),vec3(.92)),1.);}`;
let gl,cv,pr,ps,grid,quad,uP={},uS={},N=0; const S={}; // per goddess state
function prog(v,f,u){ const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k);}return p; }
function init(){ if(gl)return true; cv=document.createElement('canvas');cv.width=cv.height=16;gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});if(!gl)return false;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;for(const k in S){S[k].tex=S[k].full=null;}setTimeout(()=>{if(init())for(const k of KEYS)half(k);},400);});
  pr=prog(VS,FS,uP);ps=prog(QS,SS,uS);const X=14,Y=20,v=[],ix=[];for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)v.push(i/X,j/Y);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const q=j*(X+1)+i;ix.push(q,q+X+1,q+1,q+1,q+X+1,q+X+2);}N=ix.length;
  const mk=(d,I)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);if(I){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);}return a;};grid=mk(v,ix);quad=mk([0,0,2,0,0,2]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true; }
const upload=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t;};
const half=k=>{const im=S[k].im,c=document.createElement('canvas');c.width=im.width>>1;c.height=im.height>>1;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);S[k].tex=upload(c);};
export async function loadArt(){ if(!init())return; await Promise.all(KEYS.map(async(k,i)=>{const im=new Image();im.src=`art/${k}.webp`;await im.decode();S[k]={im,ph:i*2.3,bl:2+i*.7,b:[0,0],wink:4+i,tx:0,ty:0,gaze:0};half(k);})); for(const k of KEYS){S[k].still={};for(const[id,w,h]of[['s',220,220],['c',760,460]]){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c,k,id,1.2+S[k].ph,w,h);S[k].still[id]=c;}} }
// framing: painting units to pixels, and where the eyes land
const FRAME={ t:(w,h)=>[Math.max(w/400,h/1230),.5,.35], b:(w,h)=>w>h*1.05?[h/600,.5,.46]:[Math.min(h/960,w/600),.5,.36], g:(w,h)=>[Math.max(h/560,w/520),.5,.47], s:(w,h)=>[h/400,.5,.5], c:(w,h)=>[h/520,.42,.52] };
function paint(out,k,id,t,w,h,o={}){ const s=S[k],[sc,fx,fy]=FRAME[id](w,h),V=[2*sc/w,2*sc/h,fx*2-1,fy*2-1],tx=s.full||s.tex,A=ATLAS[k];if(!gl||!tx)return; if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h);}
  gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT); const scene=id!=='s'&&id!=='c',turn=o.turn||[DIR[k]*.15,0],K=KEYS.indexOf(k);
  const bg=P=>{gl.useProgram(ps);gl.bindVertexArray(quad);gl.uniform4fv(uS.V,V);gl.uniform1f(uS.t,t);gl.uniform1i(uS.K,K);gl.uniform1i(uS.P,P);gl.uniform3fv(uS.C,COL[k]);gl.uniform2fv(uS.turn,turn);gl.drawArrays(gl.TRIANGLES,0,3);};
  if(scene)bg(0); gl.useProgram(pr);gl.bindVertexArray(grid);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(uP.T,0);gl.uniform4fv(uP.V,V);gl.uniform1f(uP.t,t);gl.uniform1f(uP.tilt,TILT[k]);gl.uniform1f(uP.dir,DIR[k]);gl.uniform2fv(uP.turn,turn);gl.uniform2fv(uP.look,o.look||[0,0]);gl.uniform2fv(uP.blink,o.blink||[0,0]);
  const e=t*1.1,fl=K===0?Math.exp(-(e%1)*7)*.26:K===5?.1+.06*Math.sin(t*9)*Math.sin(t*5.3):K===2?.08+.06*Math.sin(t*1.4):.05;gl.uniform4f(uP.fx,...COL[k],scene?fl:0);
  gl.uniform4fv(uP.MB,A.sclera.slice(0,4));gl.uniform4fv(uP.MU,A.sclera.slice(4)); SEQ.forEach((n,i)=>{const q=A[n];if(!q)return;gl.uniform1i(uP.L,i);gl.uniform4fv(uP.B,q.slice(0,4));gl.uniform4fv(uP.U,q.slice(4));gl.drawElements(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,0);}); if(scene)bg(1);
  const x=out.getContext('2d');if(out.width!==w||out.height!==h){out.width=w;out.height=h;}else x.clearRect(0,0,w,h);x.drawImage(cv,0,cv.height-h,w,h,0,0,w,h); }
const live=document.getElementsByClassName('gp'); let ptr=null,q=1,slow=0,last=0,fast=0,drops=0; const calm=matchMedia('(prefers-reduced-motion:reduce)');
addEventListener('pointermove',e=>{ptr=[e.clientX,e.clientY,performance.now()];},{passive:true});
function full(k){ const s=S[k];s.used=performance.now();if(s.full||s.busy)return;s.busy=1;createImageBitmap(s.im,{premultiplyAlpha:'premultiply'}).then(b=>{s.busy=0;if(gl&&!s.full)s.full=upload(b);b.close?.();}).catch(()=>{s.busy=0;}); }
function tick(now){ requestAnimationFrame(tick); const ms=now-last;last=now; if(!gl||document.hidden)return; const dt=Math.min(.05,ms/1000); let any=0;
  for(const c of live){ const k=c.dataset.k,id=c.dataset.v,s=S[k];if(!s?.tex)continue; if(id==='s'||id==='c'){if(!c._d){c._d=1;const im=s.still[id];c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);}continue;}
    if(calm.matches&&c._d)continue; const b=c.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight||c.clientWidth<4)continue; const d=Math.min(devicePixelRatio||1,id==='b'?1.75:1.35)*q,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d); any=1;
    if(FRAME[id](w,h)[0]>.8)full(k);
    // blink, wink, gaze
    s.bl-=dt;if(s.bl<0){s.bl=Math.random()<.2?.32:2.2+Math.random()*3;s.bt=.22;} s.bt=Math.max(0,(s.bt||0)-dt);const bk=s.bt?Math.sin(Math.min(1,s.bt/.22)*Math.PI):0; let wk=0;if(k==='lidya'){s.wink-=dt;if(s.wink<0)s.wink=6.5;wk=clamp(Math.min(s.wink,1.25-s.wink)*9,0,1);if(s.wink>1.25)wk=0;}
    let gx,gy;if(ptr&&now-ptr[2]<4000){gx=clamp((ptr[0]-b.left-b.width/2)/420,-1,1);gy=clamp((ptr[1]-b.top-b.height*.36)/420,-1,1);}else{const u=now/1000+s.ph;gx=DIR[k]*.25+Math.sin(u*.43)*.55;gy=Math.sin(u*.31)*.3;} const e=1-Math.exp(-dt*4.5);s.tx+=(gx-s.tx)*e;s.ty+=(gy-s.ty)*e;
    paint(c,k,id,now/1000+s.ph,w,h,{turn:[s.tx,s.ty],look:[s.tx*5.5,s.ty*3.4],blink:[Math.max(bk,wk),bk]});c._d=1; }
  if(any){slow=slow*.95+Math.min(ms,100)*.05;if(slow>24&&q>.5){q*=.85;slow=16;fast=0;drops++;}else if(slow<17.5&&q<1&&drops<6&&++fast>240){q=Math.min(1,q/.85);fast=0;}} for(const k in S){const s=S[k];if(s.full&&now-s.used>9000){gl.deleteTexture(s.full);s.full=null;}} }
requestAnimationFrame(tick);
export const stageInfo=()=>({q,full:KEYS.filter(k=>S[k]?.full),slow});
