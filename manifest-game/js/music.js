// The soundtrack: original dance-pop songs, one for each world, each boss and the finale, written for this game and played live by the synths below.
// Tunes are one string per bar, sixteen steps: a note is a scale degree (0-9, then a-e; A-G sit below 0), "-" holds it, "." rests.
const MIN=[0,2,3,5,7,8,10], HIJ=[0,1,4,5,7,8,10], MAJ=[0,2,4,5,7,9,11], HRM=[0,2,3,5,7,8,11];
export const SONGS={
  hub:{ name:'Stage Door', bpm:106, root:45, sc:MIN, lead:'keys', stab:'..x..x....x..x..', bass:'0..70.7.0..7.077',
    k:'x...x...x...x...', s:'....x.......x..o', h:'o.xoo.xoo.xoo.xo', o:'..x...x...x...x.', d:'x.....x.........', t:'..o.....o.o...o.',
    cv:[0,0,3,6], cp:[5,6,5,6], cc:[5,6,0,2],
    v:['4-4-3-2---0-2---','2-3-4-------7-6-','5-5-4-3---2-3---','6-----3---1-----'], p:['5-------7---5---','6-------8---6---','7-------9---7---','8---8---a-a-b-c-'],
    c:['7--7--9-7--5--7-','8--8--a-8---6---','b--9--7-9-------','9--b--9-7---6---'], e:'9--b--d-b---9-7-' },
  cistern:{ name:'Undertow', bpm:108, root:50, sc:HIJ, lead:'keys', stab:'x.....x.........', bass:'0-----0---0-1-0-', half:1,
    k:'x.....x...x.....', s:'........x.......', h:'x.o.x.o.x.ooxooo', o:'..............x.', d:'x..x....x.......', t:'..o..oo..o.oo.oo',
    cv:[0,0,1,0], cp:[3,3,1,1], cc:[0,1,6,0],
    v:['0--1--2-2-1-0---','4---2-1-0-2-----','1--3--5-5-4-3---','2-1-0-----------'], p:['5---5-7---5-----','7---5-7-7---a---','8---7-5---3-----','1-2-3-4-5-7-8-9-'],
    c:['7-7---8-7---4---','8-8---a-8---5---','a---8---6-8-----','9-8-7-----4-7---'], e:'9-8-7-----b-----' },
  bazaar:{ name:'Lantern Run', bpm:122, root:52, sc:HIJ, lead:'reed', stab:'...x..x....x..x.', bass:'0..0..4.0..0..7.',
    k:'x...x...x...x...', s:'...x..x....x..x.', h:'..x...x...x...x.', o:'................', d:'x.......x.......', t:'..xo..xoo.o.x.oo',
    cv:[0,0,3,1], cp:[6,6,1,1], cc:[3,1,0,0],
    v:['7-7-8-7-4---7---','4-5-4-2-2-1-0---','5-5-7-5-3---5---','8-7-5-3-1-------'], p:['6---8---a---8---','a---8---a-b-a-8-','8---5---8---a---','8-8-8-8-a-a-c---'],
    c:['a-a-a-c-a---7---','8-8-8-a-8---5---','7-8-9-b-9---7---','9-8-7-8-7-4-7---'], e:'9-8-7-8-9-b-e---' },
  rooftop:{ name:'Skyline', bpm:128, root:42, sc:MIN, lead:'saw', stab:'..x...x...x...x.', bass:'..0...0...0...07',
    k:'x...x...x...x...', s:'....x.......x...', h:'o.o.o.o.o.o.o.oo', o:'..x...x...x...x.', d:'x..x..x.........', t:'......o..o.o..o.',
    cv:[5,6,0,0], cp:[3,5,6,6], cc:[0,5,2,6],
    v:['7-7-5---7-7-9---','8-8-6---8-----6-','7---4---7-9-7-4-','2---4-----------'], p:['5-------7---5---','7-------9---7---','8-------a---8---','a-a-b-b-c-c-d-d-'],
    c:['b---b-c-b-9-7---','9---9-b-9-7-5---','b---b-d-b-9-b---','a---8---a-------'], e:'a---b---d-------' },
  // Boss songs. r: the brass riff that opens the fight, d: the chanted breakdown, kc: chorus kick, tk: war drums, br: brass stabs, hy: shouts, st: string figure
  conductor:{ name:'The Last Rest', bpm:132, root:38, sc:HRM, epic:1, vo:2, lead:'saw', stab:'................', bass:'0..00..00..0.0.7',
    k:'x..x..x...x..x..', kc:'x...x...x...x.x.', s:'....x.......x...', h:'x.xxx.xxx.xxx.xx', o:'..x...x...x...x.', d:'................', t:'................',
    tk:'x..x..x.x..x.xxx', br:'x..x..x.........', hy:'......x.......x.', st:[0,1,2,3,2,1,2,1],
    cr:[0,5,3,4], cv:[0,0,5,4], cp:[3,0,5,4], cc:[0,5,3,4],
    r:['0-0-2-0-4---2-0-','5-5-4-5-7---5---','3-3-5-3-7---5-3-','4-4-6-4-8---6-4-'], v:['4--4--3-2---0---','2-3-4-2---0-----','5--5--4-2---0---','1-1-2-1-4---6---'],
    p:['5---5-7-5---3---','4---4-7-4---2---','5---7-5-9---7---','8-8-8-8-b-b-d-d-'], c:['7---b---9-8-7---','9---c---9-b-9---','a---c---e---c-a-','b---d-b-8---b---'], e:'b---d---f-------',
    d2:['7-7-..7-9-9-..7-','7-7-..9-7-5-----','a-a-..a-c-c-..a-','b-b-..b-d---b---'] },
  gramophone:{ name:'Needle and Thorn', bpm:128, root:40, sc:HIJ, epic:1, vo:1, sw:.3, lead:'reed', stab:'..x...x...x...x.', bass:'0...7.0.0...7.4.',
    k:'x...x...x...x...', kc:'x...x...x...x.x.', s:'....x..x....x..x', h:'..xo..xo..xo..xo', o:'..x...x...x...x.', d:'x..x....x.x.....', t:'..xoxx.oxx.xooxx',
    tk:'x.....x...x.....', br:'x.....x...x.....', hy:'....x.......x...', st:[0,2,1,2,3,2,1,2],
    cr:[0,0,1,0], cv:[0,0,3,1], cp:[3,3,6,1], cc:[3,0,1,0],
    r:['0---4-3-2-1-0---','0-2-4-5-4---2-4-','5---8-7-5-4-3-1-','4-3-2-1-0-------'], v:['4-..4-5-4-..2---','4-..7---4-5-4-2-','5-..5-7-5-..3---','3-5-8---5-3-1---'],
    p:['7---5-7-a---7---','7---5-7-c---a---','8---6-8-a---d---','8-a-c-a-c-c-f-f-'], c:['c--a--c-e---c---','b--9--b-e---b---','c--a--8-c-a-8---','b-a-9-8-7-------'], e:'b-a-9-b-e-------',
    d2:['a-a-a-..c-c-a-..','9-9-9-..b-b-9-..','8-8-8-..a-a-8-..','7-7-9-9-b---e---'] },
  hush:{ name:'Before the Silence', bpm:140, root:36, sc:MIN, epic:1, vo:1, voices:1, lead:'saw', stab:'..x..x....x..x..', bass:'0.00.00.0.00.070',
    k:'x..x..x.x..x..x.', kc:'x...x...x...x.xx', s:'....x.......x..o', h:'x.x.x.x.x.x.x.xx', o:'..x...x...x...x.', d:'................', t:'................',
    tk:'x.xx..x.x.xx.xxx', br:'x.....x.....x...', hy:'....x...x...x.x.', st:[0,1,2,1,3,1,2,1],
    cr:[0,0,5,6], cv:[0,0,3,3], cp:[5,6,3,6], cc:[5,2,6,0],
    r:['0--0--0-2---4---','0--0--0-4---2---','0--0--0-5---7---','1--1--1-3---6---'], v:['4---2-4-7---4---','4---2-4-9---7---','5---3-5-7---a---','a---9---7---5---'],
    p:['5---7---9---7---','6---8---a---8---','7---a---c---a---','a-a-a-a-d-d-f-f-'], c:['c---c-b-9---7---','b---b-9-b---d---','d---d-c-a---8---','b-------9---7---'], e:'b---e-------g---',
    d2:['9-9-..9-9-7-..9-','b-b-..b-b-9-..b-','a-a-..a-a-8-..a-','b---9---7---b---'] },
  finale:{ name:'Six Voices', bpm:126, root:50, sc:MAJ, lead:'saw', stab:'..x...x...x..x..', bass:'0...0..70...0.77',
    k:'x...x...x...x...', s:'....x.......x..o', h:'o.o.o.o.o.o.o.oo', o:'..x...x...x...x.', d:'x.....x...x.....', t:'..o.o...o.o..oo.',
    cv:[5,3,0,4], cp:[3,4,3,4], cc:[0,4,5,3],
    v:['5-7-9---7---5---','3-5-7---5-------','4---2-4---7-----','6---6-7-8-------'], p:['5-------7-------','6-------8-------','7---7---a-------','8-8-9-9-b-b-d-d-'],
    c:['b-b-b-c-b---9---','b---8---b---d---','c-c-c-b-9---7---','a---7---a-b-c---'], e:'a---c---e-------' } };
// a signature for each goddess, in the key of whatever is playing
export const MOTIF={ zoktay:['saw','7.b.e...b-------'], sueda:['voice','4---7---9-------'], mina:['keys','7-7-9-b-9-b-e---'], esin:['bell','e---b---9-7-----'], hilal:['reed','4-----5-7-------'], lidya:['saw','4-7-8-7-b---9---'] };
const krate=n=>{try{n.frequency.automationRate='k-rate';}catch{}return n;}; // filter sweeps need not be recalculated for every sample
const FORM=['v','v','p','c','c','v','b','c','c'], FIGHT=[['r','v','p','c','c','r','v','p','c','c','d'],['c','c','d','p','c','c','r','p'],['c','c','c','p']], KEY=[0,2,3], // boss songs: a form and a key change for each stage of the fight
   deg=ch=>ch>='0'&&ch<='9'?+ch:ch>='a'?ch.charCodeAt(0)-87:ch.charCodeAt(0)-72, on=(s,i)=>s[i]==='x'?1:s[i]==='o'?.45:0;

export class Music {
  // out: where the music goes; rv: shared reverb input
  constructor(c,out,rv){ this.c=c;this.rv=rv;this.id='hub';this.song=SONGS.hub;this.n=0;this.level=0;this.up=0;this.round=0;
    const g=(v,to)=>{const q=c.createGain();q.gain.value=v;if(to)q.connect(to);return q;}; this.bus=g(1,out); this.orcBus=g(2,this.bus); this.duck=g(1,this.bus); this.dr=g(.95,this.bus); this.ld=g(1.75,this.bus); this.rs=g(.5,rv);
    const d=this.dl=c.createDelay(1),f=g(.32,d),w=g(.26,this.bus),l=c.createBiquadFilter();l.type='bandpass';l.frequency.value=1900;l.Q.value=.5;d.connect(l);l.connect(f);l.connect(w);w.connect(rv);
    // the wordless singer: every note she sings goes through this one set of vowel filters
    this.mouth=g(1); for(const[hz,q,k]of[[780,5,1],[1180,7,.7],[2850,9,.38]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=hz;b.Q.value=q;this.mouth.connect(b);b.connect(g(k,this.ld));b.connect(g(k,this.rs));b.connect(g(k*.32,d));}
    this.kit(); this.tempo(); this.ph=1;this.gap=0;this.hush=0; this.orchestra().catch(()=>{}); }
  tempo(){ this.spb=60/this.song.bpm; this.dl.delayTime.value=this.spb*.75; }
  // home: the song to go back to once a boss is beaten
  set(id,home){ this.want=[id,home]; }
  lvl(L){ if(L&&!this.level)this.kickIn=1; else if(!L&&this.level&&this.song.epic&&!this.want)this.fin=this.won?1:2; this.level=L; }
  win(){ this.won=1; } // the boss fell, not the player; read when the level next drops
  phase(p){ if(this.song.epic&&this.level&&p>this.ph&&!(this.toPh>=p))this.toPh=p; }
  // ---- drum kit, computed once
  kit(){ const c=this.c,R=c.sampleRate,mk=(dur,f)=>{const b=c.createBuffer(1,dur*R|0,R),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=f(i/R,i);const e=Math.min(200,d.length);for(let i=0;i<e;i++)d[d.length-1-i]*=i/e;return b;};
    const nz=()=>Math.random()*2-1, bp=(f,q)=>{let a=0,b=0;const k=2*Math.sin(Math.PI*f/R);return x=>{b+=k*a;const h=x-b-a/q;a+=k*h;return a;};}, hp=()=>{let p=0,q=0,r=0;return x=>{const y=x-p;p=x;const z=y-q;q=y;return z*.5;};}, S=Math.sin,E=Math.exp,T=Math.PI*2;
    const s1=bp(1900,.9),c1=bp(1500,1.1),t1=bp(3100,2.2),t2=bp(700,.8),b1=bp(240,.6),rz=(()=>{let a=0,b=0;return(x,f)=>{const k=2*Math.sin(Math.PI*f/R);b+=k*a;const h=x-b-a/1.4;a+=k*h;return a;};})(),h1=hp(),h2=hp(),h3=hp();
    this.K={ k:mk(.42,t=>Math.tanh(1.7*S(T*(47*t+165/36*(1-E(-36*t))))*E(-t*7.5)+.35*nz()*E(-t*300))*.9),
      s:mk(.3,t=>.75*s1(nz())*E(-t*17)+.42*S(T*(178*t+3*(1-E(-40*t))))*E(-t*24)), c:mk(.34,t=>{const e=t<.012?E(-t*160):t<.024?E(-(t-.012)*160):E(-(t-.024)*19);return 1.15*c1(nz())*e;}),
      h:mk(.07,t=>h1(nz())*E(-t*75)), o:mk(.32,t=>h2(nz())*E(-t*13)), x:mk(1.9,t=>h3(nz())*E(-t*2.4)*.8),
      T:mk(1.1,t=>Math.tanh(1.5*S(T*(54*t+60/26*(1-E(-26*t))))*E(-t*5)+.5*t2(nz())*E(-t*42)+.25*S(T*131*t)*E(-t*13))*.9), B:mk(2.6,t=>Math.tanh(1.8*S(T*(31*t+62/7*(1-E(-7*t))))*E(-t*1.9)+1.1*b1(nz())*E(-t*3.4)+.5*nz()*E(-t*60))*.85),
      R:mk(1.9,(t)=>{const x=t/1.9;return (rz(nz(),500+5200*x*x)*(.12+.88*x*x)+.1*S(T*(220*t+190*t*t))*x)*.8;}),
      d:mk(.36,t=>S(T*(82*t+95/30*(1-E(-30*t))))*E(-t*11)), t:mk(.13,t=>(.8*t1(nz())+.4*S(T*690*t)*E(-t*30))*E(-t*36)) }; }
  hit(k,t,v,o={}){ const q=this.c.createBufferSource(),g=this.c.createGain();q.buffer=this.K[k];if(o.r)q.playbackRate.value=o.r;g.gain.value=v;q.connect(g);let p;q.onended=()=>{q.disconnect();g.disconnect();p?.disconnect();};if(o.pan&&this.c.createStereoPanner){p=this.c.createStereoPanner();p.pan.value=o.pan;g.connect(p);p.connect(this.dr);}else g.connect(this.dr);if(o.rv)g.connect(this.rs);q.start(t); }
  // ---- instruments
  hz(d,o=0){ const s=this.song.sc;return 440*2**((this.song.root+this.up+o*12+s[((d%7)+7)%7]+12*Math.floor(d/7)-69)/12); }
  voice(list,t,a,len,rel,v,out,o={}){ // several oscillators through one filter and one envelope
    const c=this.c,g=c.createGain(),all=[g],end=t+Math.max(len,a+.01); let n=g; g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.dec)g.gain.setTargetAtTime(v*(o.sus??.5),t+a,o.dec);g.gain.setTargetAtTime(0,end,rel/4); g.connect(out);if(o.rv)g.connect(this.rs);if(o.dl){const s=c.createGain();s.gain.value=o.dl;g.connect(s);s.connect(this.dl);all.push(s);}
    const stop=end+rel*1.4; if(o.lp){ const l=krate(c.createBiquadFilter());l.type='lowpass';l.Q.value=o.q??.8;l.frequency.setValueAtTime(o.lp,t);if(o.lp2)l.frequency.setTargetAtTime(o.lp2,t+(o.fa||0),o.ft??.12);l.connect(g);n=l;all.push(l); }
    let vib; if(o.vib){const L=c.createOscillator();vib=c.createGain();L.frequency.value=5.6;vib.gain.setValueAtTime(0,t);vib.gain.linearRampToValueAtTime(o.vib*list[0][1]*.000578,t+Math.min(.45,len));L.connect(vib);all.push(L,vib);L.start(t);L.stop(stop);}
    for(const[type,f,det=0,k=1]of list){ const q=c.createOscillator();q.type=type;q.frequency.setValueAtTime(o.from?f*o.from:f,t);if(o.from)q.frequency.exponentialRampToValueAtTime(f,t+(o.gl||.05));q.detune.value=det;if(f===list[0][1])vib?.connect(q.frequency); let m=q;if(k!==1){m=c.createGain();m.gain.value=k;q.connect(m);all.push(m);} m.connect(n); all.push(q); q.start(t);q.stop(stop); }
    all[all.length-1].onended=()=>{for(const x of all)x.disconnect();}; } // let go of everything the note used
  note(i,f,t,len,v){ const L=this.ld;
    if(i==='keys')this.voice([['triangle',f],['sine',f*2,3,.45],['square',f,-4,.12]],t,.004,Math.min(len,.5),.3,v*1.15,L,{dec:.16,sus:.3,lp:5200,lp2:1500,rv:1,dl:.35});
    else if(i==='bell')this.voice([['sine',f],['sine',f*2.01,0,.4],['sine',f*3.98,0,.18]],t,.002,.1,1.1,v,L,{dec:.3,sus:.2,rv:1,dl:.5});
    else if(i==='reed')this.voice([['sawtooth',f,-5,.6],['square',f,5,.5]],t,.018,len*.94,.09,v*.95,L,{lp:3400,lp2:2300,q:3.2,vib:16,from:.944,gl:.06,rv:1,dl:.3});
    else if(i==='voice')this.voice([['sawtooth',f,-7],['sawtooth',f,7],['triangle',f,0,.8]],t,.03,len*.92,.16,v*1.5,this.mouth,{vib:13,from:.965,gl:.07});
    else this.voice([['sawtooth',f,-9],['sawtooth',f,8],['square',f/2,0,.35]],t,.006,len*.9,.12,v*.62,L,{lp:5600,lp2:2600,q:1.1,ft:.2,vib:7,rv:1,dl:.34}); }
  tune(bar,s,t,inst,v,o=0){ const ch=bar[s]; if(ch==='-'||ch==='.')return; let n=1;while(s+n<16&&bar[s+n]==='-')n++; this.note(inst,this.hz(deg(ch),o),t,n*this.spb/4,v); }
  motif(k,t){ const M=MOTIF[k];if(!M)return; for(let s=0;s<16;s++)this.tune(M[1],s,t+s*this.spb/4,M[0],.17,2-(this.song.root>=50?1:0)); }
  // ---- one sixteenth
  play16(t){ let s=this.n%16;
    if(this.want&&s%4===0){ const[id,home]=this.want;this.want=null;this.home=home; if(id!==this.id||SONGS[id].epic){this.id=id;this.up=0;this.ph=1;this.toPh=this.gap=this.hush=this.fin=this.won=0;this.song=SONGS[id];this.bus.gain.setTargetAtTime(this.song.epic?1.25:1,t,.05);this.n=s=0;this.t0=t;this.tempo();this.kickIn=this.level?1:0;if(this.level)this.hit('x',t,.3,{rv:1});} }
    if(this.song.epic&&this.stage(t,s))return; s=this.n%16;
    if(this.kickIn&&s===0&&!this.song.epic){ this.kickIn=0; this.n=(this.round++%2?3:0)*64; this.hit('x',t,.34,{rv:1}); } // a fight opens on the verse, the next one straight on the chorus
    const S=this.song,L=this.level,bar=this.n>>4,F=S.epic?FIGHT[this.ph-1]:FORM,sec=F[(bar>>2)%F.length],b=bar%4,q=this.spb/4,full=L>0,C=sec==='c',brk=sec==='b',P=sec==='p',late=(bar>>2)%F.length,rf=sec==='r',dr=sec==='d'; t+=s%2?q*(S.sw||.07):0; const E=C||rf||dr?1:P?.88:S.epic?.86:.76; // verses hold back so the chorus can arrive
    const ch=(C||dr?S.cc:rf?S.cr:P||brk?S.cp:S.cv)[b],lift=S.root<44?1:0, chord=[0,2,4].map(i=>{let d=ch+i;while(d>8)d-=7;return d;}), D=this.duck;
    // chords
    const orc=S.epic&&full&&this.orc; // the orchestra takes over from the synth chords
    if(s===0&&!(orc&&sec!=='v'))this.voice(chord.flatMap(d=>[['sawtooth',this.hz(d,1),-11],['sawtooth',this.hz(d,1),10]]),t,full?.12:.5,this.spb*3.7,.5,(full?(C?.052:.032):.034)*(S.epic?.7:1),D,{lp:full?(C?3200:1300):800,lp2:P?3600:C?2200:900,ft:P?1.2:.8,rv:1});
    if(full&&!brk&&on(S.stab,s))this.voice(chord.flatMap(d=>[['sawtooth',this.hz(d,1),-6],['square',this.hz(d,2),6,.3]]),t,.004,.09,.14,C?.085:.05,D,{dec:.05,sus:.3,lp:C?4800:2600,lp2:700,ft:.07,rv:1});
    // bass
    if(full&&!brk){ const x=S.bass[s]; if(x!=='.'&&x!=='-'){ let n=1;while(s+n<16&&S.bass[s+n]==='-')n++; let d=ch>4?ch-7:ch; const f=this.hz(d+ +x,lift?0:-1); if(!(P&&b===3&&s>7))this.voice([['sine',f,0,.85],['sawtooth',f,-4,.62],['square',f*2,5,.16]],t,.005,n*q*.82,.05,(S.epic?.135:.21)*E,D,{lp:C||L>1?2100:1300,lp2:240,ft:.09,q:2.2}); } }
    else if(!full&&s===0)this.voice([['sine',this.hz(ch>4?ch-7:ch,lift?0:-1)]],t,.06,this.spb*2.6,.5,.14,D,{});
    // drums
    if(full){ const roll=P&&b===3, k=dr?(s===0||s===10?1:0):on(C&&S.kc||S.k,s)*(brk?0:1); if(k&&!(roll&&s>7)){ this.hit('k',t,(S.epic?.44:.56)*k*E); D.gain.cancelScheduledValues(t);D.gain.setValueAtTime(.42,t);D.gain.linearRampToValueAtTime(1,t+Math.min(.26,this.spb*.55)); }
      const sn=dr?(s===8?1:0):on(S.s,s)*(brk?0:1); if(sn){ this.hit('s',t,.52*sn*E,{rv:sn>.9}); if(C||L>1)this.hit('c',t,.46*sn,{rv:1}); else if(sn>.9)this.hit('c',t,.22); }
      if(roll&&(s>7||s%2===0))this.hit('s',t,.07+s*.014,{r:1+s*.02}); if(brk&&b===3&&s>3)this.hit('s',t,.05+s*.014,{r:1+s*.025});
      if(!brk){ const h=on(S.h,s)||(L>1&&s%2?.35:0); if(h)this.hit('h',t,.5*h*E*(.85+Math.random()*.3),{pan:.25}); if((C||L>1)&&on(S.o,s))this.hit('o',t,.26,{pan:-.2}); }
      if(C&&b===0&&s===0)this.hit('x',t,.3,{rv:1}); }
    { const m=full?1:.75, d=on(S.d,s),k=on(S.t,s); if(d)this.hit('d',t,.3*d*m*(brk?1.25:1)); if(k&&(full||bar%2||s<9))this.hit('t',t,.42*k*m*(.8+Math.random()*.4),{pan:-.35,r:.94+Math.random()*.1,rv:brk}); }
    // tune
    const o=S.epic?1:(S.root<40?2:1)-(S.root>=50?1:0), line=C?(b===3&&(S.epic?F[(late+1)%F.length]!=='c':late===4||late===8)?S.e:S.c[b]):rf?S.r[b]:dr?S.d2[b]:P?S.p[b]:brk?S.c[b]:S.v[b];
    if(S.epic&&full)this.epic(S,sec,b,s,ch,chord,line,t,q);
    if(full){ if(rf)this.tune(line,s,t,S.lead,.06,o+1); else if(dr)this.tune(line,s,t,'voice',.12,o); else if(C){ this.tune(line,s,t,'voice',.12,o);this.tune(line,s,t,S.lead,.075,o); if(L>1)this.tune(line,s,t,'saw',.035,o+1); }
      else if(brk)this.tune(line,s,t,'voice',.13,o); else if(P)this.tune(line,s,t,'voice',.1,o); else if(S.epic){ this.tune(line,s,t,'voice',.11,S.vo);this.tune(line,s,t,S.lead,.05,S.vo); } else { this.tune(line,s,t,S.lead,.12,o); if(late===5)this.tune(line,s,t,'voice',.05,o+1); } }
    else if((bar>>2)%2===0||C)this.tune(C?S.c[b]:S.v[b],s,t,this.lead?'bell':'keys',.075,o);
    // sparkle: broken chords above the tune
    if(!orc&&(full?(C||P||L>1)&&s%2===1||(C&&s%4===2):s%4===2))this.voice([['triangle',this.hz(chord[(s*5+bar)%3]+(s%3?7:0),2-(S.root>=50?1:0))]],t,.003,.05,.18,full?.032:.036,this.ld,{rv:1,dl:.5});
    this.n++; }
  // ---- boss songs
  // Choir, brass, strings and shouts are rendered once, off the main thread, then played back as samples: a full orchestra for the price of a few drums.
  async orchestra(){ const R=this.c.sampleRate,O=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext; const L=[]; let T=0; const add=(k,ms,d)=>{for(const m of ms){L.push([k,m,T,d]);T+=d+.05;}};
    add('choir',[48,55,62,69],2.9);add('brass',[36,43,50,57,64],2.1);add('str',[52,59,66,73],.55);add('hey',[60],.5);
    const c=new O(2,Math.ceil(T*R),R),g=(v,to)=>{const n=c.createGain();n.gain.value=v;n.connect(to);return n;},bq=(ty,f,q,to)=>{const n=c.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;n.connect(to);return n;}, nb=c.createBuffer(1,R,R);{const d=nb.getChannelData(0);for(let i=0;i<R;i++)d[i]=Math.random()*2-1;}
    const pan=(p,to)=>{if(!c.createStereoPanner)return to;const n=c.createStereoPanner();n.pan.value=p;n.connect(to);return n;}, osc=(ty,f,det,t,d,to,vib=0,rate=5)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=rate;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(vib,t+.7);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+d);}o.connect(to);o.start(t);o.stop(t+d);return o;}, noise=(t,d,to)=>{const n=c.createBufferSource();n.buffer=nb;n.loop=true;n.connect(to);n.start(t);n.stop(t+d);};
    for(const[k,m,t,d]of L){ const f=440*2**((m-69)/12),A=g(0,c.destination),e=A.gain; e.setValueAtTime(0,t);
      if(k==='choir'){ e.linearRampToValueAtTime(1,t+.11);e.setValueAtTime(1,t+d-.25);e.linearRampToValueAtTime(0,t+d-.01); for(let v=0;v<7;v++){ const p=pan((v-3)/3.6,A),s=.92+v*.028,M=g(1,p); M.disconnect(); for(const[h,q,w]of[[740*s,6,1],[1120*s,8,.75],[2700*s,10,.42],[3500,10,.2]])M.connect(bq('bandpass',h,q,g(w,p))); osc('sawtooth',f,(v-3)*6.5,t,d,M,14+v*2,4.7+v*.23); if(!v)noise(t,d,g(.05,M)); } }
      else if(k==='brass'){ e.linearRampToValueAtTime(1,t+.035);e.setTargetAtTime(.72,t+.05,.2);e.setValueAtTime(.72,t+d-.3);e.linearRampToValueAtTime(0,t+d-.01); const sh=c.createWaveShaper(),cu=new Float32Array(257);for(let i=0;i<257;i++)cu[i]=Math.tanh((i/128-1)*2.2);sh.curve=cu;sh.connect(A); const lp=bq('lowpass',500,1.4,sh); lp.frequency.setValueAtTime(380,t);lp.frequency.exponentialRampToValueAtTime(Math.min(5200,f*14),t+.07);lp.frequency.setTargetAtTime(Math.min(2600,f*7),t+.09,.22); for(let v=0;v<5;v++)osc('sawtooth',f*(v===4?.5:1),(v-1.5)*8,t,d,pan(v===4?0:(v-1.5)/2.4,g(.22,lp)),v===4?0:8,5.2); }
      else if(k==='str'){ e.linearRampToValueAtTime(1,t+.008);e.setTargetAtTime(0,t+.05,.09); const lp=bq('lowpass',4200,.7,A); lp.frequency.setTargetAtTime(1300,t+.03,.08); for(let v=0;v<6;v++)osc('sawtooth',f,(v-2.5)*8,t,d,pan((v-2.5)/3,g(.2,lp))); noise(t,.04,g(.12,lp)); }
      else { e.linearRampToValueAtTime(1,t+.02);e.setTargetAtTime(0,t+.13,.055); [1,1.19,1.5,.79,1.26,.94].forEach((r,v)=>{const p=pan((v-2.5)/2.8,A),M=g(1,p);M.disconnect();const a=bq('bandpass',620,4,g(1,p)),b=bq('bandpass',1700,6,g(.9,p));a.frequency.linearRampToValueAtTime(440,t+.16);b.frequency.setValueAtTime(1600,t);b.frequency.linearRampToValueAtTime(2250,t+.14);M.connect(a);M.connect(b);M.connect(bq('bandpass',3100,8,g(.4,p)));const o=osc('sawtooth',f*r,v*3,t,d,M);o.frequency.setValueAtTime(f*r*1.12,t);o.frequency.exponentialRampToValueAtTime(f*r*.86,t+.3);noise(t,.06,g(.25,M));}); } }
    const buf=await c.startRendering(),D=buf.getChannelData(0),map={}; for(const[k,m,t,d]of L){let p=.001;for(let i=t*R|0,z=(t+d)*R|0;i<z;i+=3)p=Math.max(p,Math.abs(D[i]));(map[k]??=[]).push({m,t,d,g:1/p});} this.orc={buf,map}; }
  // one orchestral note: k section, m pitch as a midi number
  play(k,m,t,len,v,o={}){ const B=this.orc;if(!B)return; const c=this.c,S=B.map[k].reduce((a,b)=>Math.abs(b.m-m)<Math.abs(a.m-m)?b:a),r=2**((m-S.m)/12),q=c.createBufferSource(),g=c.createGain(),d=Math.min(len+(o.rel??.12),S.d/r-.01); q.buffer=B.buf;q.playbackRate.value=r; const a=o.a||.002; g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*S.g,t+a);g.gain.setValueAtTime(v*S.g,t+Math.max(a,d-(o.rel??.12)));g.gain.linearRampToValueAtTime(0,t+d); q.connect(g);g.connect(o.duck?this.duck:this.orcBus);if(!o.dry)g.connect(this.rs); q.onended=()=>{q.disconnect();g.disconnect();}; q.start(t,S.t,S.d);q.stop(t+d+.01); }
  mid(d,o=0){ const s=this.song.sc;return this.song.root+this.up+o*12+s[((d%7)+7)%7]+12*Math.floor(d/7); }
  // the moments a fight turns on: the boss lands, reaches half health, is nearly beaten, falls. Returns true when the song itself should hold its breath.
  stage(t,s){ const q=this.spb/4,tri=(o,len,v,k)=>[0,2,4,7].forEach(d=>this.play(k,this.mid(d,o),t,len,v,{rel:.5}));
    if(this.fin===2){ this.fin=0;this.hush=1e9; this.hit('B',t,.8,{rv:1});[0,2,4].forEach(d=>this.play('choir',this.mid(d,0),t,2.6,.07,{rel:1.4,a:.1})); } // lost: one low chord, then nothing until the next song
    if(this.fin){ this.fin=0; this.hit('B',t,1,{rv:1});this.hit('x',t,.5,{rv:1}); tri(1,2.4,.1,'choir');tri(0,1.9,.09,'brass');tri(1,1.6,.06,'brass'); this.hush=40; }
    if(this.hush){ if(--this.hush===0){this.want=[this.home||'cistern'];} this.n++;if(this.want)this.n=0; return true; }
    if(this.kickIn){ this.kickIn=0;this.n=0;this.hit('B',t,.95,{rv:1});this.hit('x',t,.45,{rv:1});tri(1,1.6,.075,'choir'); return false; }
    if(this.toPh&&s===0){ this.ph=this.toPh;this.toPh=0;this.up=KEY[this.ph-1];this.gap=16;this.n=0; this.hit('B',t,.9,{rv:1});this.hit('R',t,.4,{r:1.9/(16*q)}); [4,6,8].forEach(d=>this.play('choir',this.mid(d,1),t,q*15,.09,{a:q*8})); }
    if(this.gap){ const i=16-this.gap--; if(i&&i%4===0)this.play('hey',60,t,.4,.16+i*.008); if(i>3)this.hit('s',t,.08+i*.022,{r:.95+i*.02}); if(i>7)this.hit('T',t,.12+i*.022); if(!this.gap){this.kickEnd=1;} return true; }
    if(this.kickEnd){ this.kickEnd=0;this.hit('B',t,.85,{rv:1});this.hit('x',t,.5,{rv:1}); }
    return false; }
  epic(S,sec,b,s,ch,chord,line,t,q){ const C=sec==='c',P=sec==='p',R=sec==='r',D=sec==='d',V=sec==='v',X=this.ph, low=ch>3?ch-7:ch, tn=(k,o,v,x)=>{const c=line[s];if(c==='-'||c==='.')return;let n=1;while(s+n<16&&line[s+n]==='-')n++;this.play(k,this.mid(deg(c),o),t,n*q*.95,v,x);};
    // war drums
    const tk=on(S.tk,s); if(P?s%2===0||b===3:tk&&(!V||s<9))this.hit('T',t,(P?.1+(b*16+s)*.003:V?.17:.26)*(s%4?.8:1),{pan:s%3?.22:-.22,r:s%4?1.16:1,rv:s===0});
    if(s===0&&b===0&&!V)this.hit('B',t,D?.42:.26,{rv:1}); if(P&&b===2&&s===0)this.hit('R',t,.34,{r:1.9/(32*q)});
    // strings: a running figure over the chord
    if(!D&&(V?s%2===0:true)){ const i=S.st[(s+(b%2)*2)%8]; this.play('str',this.mid(ch+[0,2,4,7][i],ch>3?1:2),t,q,(V?.075:P?.08+b*.02:.11)*(s%4?.8:1.15),{rel:.2,duck:1}); }
    // brass: the riff in octaves, then stabs and a floor under the chorus
    if(R){ tn('brass',1,.085);tn('brass',0,.085); } else if(C||D){ if(D?s===0||s===10:on(S.br,s))for(const d of[0,2,4])this.play('brass',this.mid(low+d,1),t,q*1.5,.055); if(s===0)this.play('brass',this.mid(low,0),t,q*14,.16,{duck:1}); } else if(P&&s===0)for(const d of[0,4])this.play('brass',this.mid(low+d,1),t,q*15,.03+b*.012,{a:q*6});
    // choir: held chords, the chant, and in the last stand the tune itself
    if((C||P)&&s===0)for(const d of chord)this.play('choir',this.mid(d>5?d-7:d,2),t,q*15.5,(C?.052:.022+b*.01),{a:C?.03:.25,rel:.25}); if(R&&(s===0||s===8))for(const d of[0,2,4])this.play('choir',this.mid(low+d,1),t,q*3,.055,{rel:.3}); if(D)for(const o of[0,1])tn('choir',o,.085); if(C&&X===3)tn('choir',1,.1);
    if((C||D||R&&b===3)&&on(S.hy,s))this.play('hey',60,t,.4,D?.2:.13,{rel:.1});
    // Lord Hush: once he weakens, the six come back one by one
    if(S.voices&&X>1&&C&&s===0&&(ch===0||ch===5))this.motif(Object.keys(MOTIF)[(this.six=(this.six??-1)+1)%6],t); }
}
