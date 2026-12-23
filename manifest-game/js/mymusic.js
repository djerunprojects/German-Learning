// The player's own songs. Files are read and played in this browser only: nothing is uploaded, nothing ships with the game.
let db; const open=()=>db??=new Promise((r,j)=>{const q=indexedDB.open('yanki-music',1);q.onupgradeneeded=()=>q.result.createObjectStore('songs',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
const store=async(m,f)=>{const d=await open();return new Promise((r,j)=>{const t=d.transaction('songs',m),q=f(t.objectStore('songs'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error);});};

export class MyMusic {
  constructor(){ this.list=[];this.i=-1;this.on=true;this.cut=true;this.kept=true;this.tag=0; }
  async load(){ try{this.list=(await store('readonly',s=>s.getAll())).sort((a,b)=>a.id-b.id);}catch{this.kept=false;} }
  async add(files){ let id=Math.max(Date.now(),...this.list.map(s=>s.id+1)); for(const f of files){const s={id:id++,name:f.name.replace(/\.[^.]+$/,''),blob:f};this.list.push(s);try{await store('readwrite',q=>q.put(s));}catch{this.kept=false;}} this.refresh(); }
  async remove(k){ const[s]=this.list.splice(k,1); if(k<this.i)this.i--; else if(k===this.i){this.i--;this.stop();} try{await store('readwrite',q=>q.delete(s.id));}catch{} this.refresh(); }
  get active(){ return this.on&&this.list.length>0; }
  // c: audio context, out: the music channel
  attach(c,out){ this.c=c; const g=(v,to)=>{const n=c.createGain();n.gain.value=v;if(to)n.connect(to);return n;},f=(type,hz,to)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=hz;n.connect(to);return n;};
    this.out=g(1.5,out); this.dry=g(1,this.out); this.wet=g(0,this.out); this.inp=g(1); this.inp.connect(this.dry);
    // A singer sits in the middle of a stereo mix. Left minus right removes the middle; the bass, kick and air that live there too are put back from the sum.
    const sp=c.createChannelSplitter(2),side=g(1.25,this.wet),L=g(1,side),R=g(-1,side),mid=g(.5),air=g(.4,this.wet); side.channelCount=mid.channelCount=1;side.channelCountMode=mid.channelCountMode='explicit';
    this.inp.connect(sp);sp.connect(L,0);sp.connect(R,1);sp.connect(mid,0);sp.connect(mid,1); mid.connect(f('lowpass',150,f('lowpass',150,this.wet)));mid.connect(f('highpass',8500,air)); this.refresh(); }
  refresh(){ if(!this.c)return; if(!this.active){this.stop();return;} this.mix(); if(!this.src&&!this.busy)this.play(this.i+1); }
  mix(){ const w=this.cut&&!this.mono?1:0,t=this.c.currentTime; this.wet.gain.setTargetAtTime(w,t,.05);this.dry.gain.setTargetAtTime(1-w,t,.05); }
  stop(){ this.tag++;this.busy=false; if(this.src){this.src.onended=null;try{this.src.stop();}catch{}this.src.disconnect();this.src=null;} this.now=null;this.grid=null; }
  next(){ this.stop();this.play(this.i+1); }
  async play(i,tries=0){ if(!this.active||!this.c)return; this.stop(); const tag=this.tag,s=this.list[this.i=i%this.list.length]; this.busy=true; let b;
    try{ b=await this.c.decodeAudioData(await s.blob.arrayBuffer()); s.bad=false; }catch{ if(tag!==this.tag)return; s.bad=true;this.busy=false;this.said?.(); if(tries+1<this.list.length)this.play(i+1,tries+1); return; }
    if(tag!==this.tag)return; this.mono=centred(b); this.mix(); const q=this.src=this.c.createBufferSource(); q.buffer=b;q.connect(this.inp);q.onended=()=>{this.src=null;q.disconnect();this.play(this.i+1);}; q.start(this.t0=this.c.currentTime+.05); this.busy=false;this.now=s;this.said?.();
    const g=await pulse(b); if(tag===this.tag)this.grid=g; }
  // is a real song playing now (as opposed to every file being unreadable)?
  get playing(){ return this.active&&(this.src||this.busy); }
  beat(){ const g=this.grid; if(!g||!this.src)return null; return Math.max(0,(this.c.currentTime-this.t0-g.at)*g.bpm/60+4); }
}
// a mono file has nothing left once the middle is removed
export function centred(b){ if(b.numberOfChannels<2)return true; const L=b.getChannelData(0),R=b.getChannelData(1); let s=0,m=0; for(let i=0;i<L.length;i+=101){s+=(L[i]-R[i])**2;m+=(L[i]+R[i])**2;} return s<m*.002; }
// tempo and position of the beat, so that dancers, lights and enemies keep time with the song
export async function pulse(b){ const R=b.sampleRate,H=R/100|0,L=b.getChannelData(0),N=Math.floor(Math.min(L.length,R*150)/H),o=new Float32Array(N); let lo=0,p=0,mean=0; const k=1-Math.exp(-2*Math.PI*160/R), rest=()=>new Promise(r=>setTimeout(r));
  for(let n=0;n<N;n++){ let e=0; for(let i=n*H,z=i+H;i<z;i++){lo+=k*(L[i]-lo);e+=lo*lo;} const v=Math.log(1e-5+e/H); o[n]=n?Math.max(0,v-p):0; p=v; if(n%1500===0)await rest(); }
  for(const v of o)mean+=v/N; for(let n=0;n<N;n++)o[n]-=mean;
  const dt=H/R, at=(bpm,M=N)=>{ const w=2*Math.PI*bpm/60*dt,c=Math.cos(w),s=Math.sin(w); let x=1,y=0,re=0,im=0; for(let n=0;n<M;n++){re+=o[n]*x;im-=o[n]*y;const q=x*c-y*s;y=x*s+y*c;x=q;} return[re,im]; }, mag=(q,M)=>{const[a,b]=at(q,M);return Math.hypot(a,b);};
  let best=120,bv=-1,M=Math.min(N,3000),j=0; for(let q=80;q<=165;q+=.5){ const v=(mag(q,M)+.5*mag(q*2,M))*(1-.25*Math.abs(Math.log2(q/120))); if(v>bv){bv=v;best=q;} if(++j%24===0)await rest(); }
  let c0=best;bv=-1; for(let q=c0-.8;q<=c0+.8;q+=.02){ const v=mag(q,N); if(v>bv){bv=v;best=q;} if(++j%12===0)await rest(); }
  const[re,im]=at(best),t=-Math.atan2(im,re)/(2*Math.PI*best/60); return{bpm:best,at:t}; }
