import * as THREE from 'three';
import { World } from './world.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { prepare, godRig, setCast, KINDS } from './actors.js';
import { loadGoddesses } from './goddess.js';
import { GODS } from './data.js';
import { loadPhotos, loadArt } from './portraits.js';
import { giftSet } from './set.js';
const $=s=>document.querySelector(s);
// Build every model and compile every shader behind the loading screen, so nothing hitches during play.
async function warm(w,fx,g,say,cast){
  const s=w.scene, kinds=Object.keys(KINDS), show=[]; kinds.forEach(k=>prepare(s,k,KINDS[k].boss||KINDS[k].dummy?1:k==='mite'?6:4)); s.traverse(o=>{if(!o.visible){o.visible=true;show.push(o);}});
  for(const k in GODS){w.iconTex(k);w.iconTex(k,true);if(cast)cast[k].show(true);else godRig(s,k);} for(const k of['coins','heart','remix','shop','rest','boss','door'])w.iconTex(k);
  const extra=[]; for(let i=0;i<4;i++){ w.build(i,i===3?'hub':i?'fight':'gift',1); if(!i)giftSet(w,'mina').light.visible=true; g.mark.visible=true;g.mark.material.uniforms.k.value=1; for(const d of w.doors)d.reward='zoktay'; w.openDoors(); g.place(0,0); for(const t of[0,1,4])extra.push(fx.decal(0,0,1,1,'#fff',t)); fx.bolt({x:0,z:0},{x:2,z:2}); fx.bullet(3,3,0,1); fx.shotWarm?.(); const m=g.shot({t:'moon',x:0,z:0,a:0,sp:0,d:0,l:1}),v=g.shot({t:'disc',x:0,z:0,a:0,sp:0,d:0,l:1}); fx.update(.001,{x:99,z:99},w,()=>false); w.frame(.016,g.P); w.r.setRenderTarget(w.post.rt); await Promise.race([w.r.compileAsync(s,w.cam),new Promise(r=>setTimeout(r,6000))]); w.render(); g.shots.forEach(q=>g.kill(q));g.shots.length=0; fx.clearRoom(); say(`Tuning up… ${40+i*18}%`); await new Promise(r=>setTimeout(r)); }
  for(const o of show)o.visible=false; for(const k in GODS)(cast?cast[k]:godRig(s,k)).show(false);
  w.build(0,'fight',1); g.kind='title'; g.place(0,0);
}
async function boot(){
  let w; try{ w=new World($('#gl')); }catch(e){ $('#screen').innerHTML='<p class="load" style="padding:30px;text-align:center">This game needs WebGL 2. Turn on hardware acceleration in your browser, then reload.</p>'; console.error(e); return; }
  const fx=new FX(w,$('#ov')),au=new Audio(),inp=new Input($('#gl')),ui=new UI(),g=new Game(w,fx,au,inp,ui); inp.g=g;ui.bind(g); au.mv=g.sv.set.music;au.sv=g.sv.set.sfx;au.own.on=g.sv.set.own;au.own.cut=g.sv.set.novox;au.own.load().then(()=>au.own.refresh()); w.setQuality(g.sv.set.quality);
  let cast=null; const models=loadGoddesses().catch(()=>new Promise(r=>setTimeout(r,800)).then(()=>loadGoddesses())).catch(e=>{console.warn('Goddess models unavailable, using the simple dancers',e);return null;}); const say=t=>{const e=$('.load');if(e)e.textContent=t;}; say('Tuning up… 10%');
  await Promise.race([Promise.all([loadPhotos(),loadArt()]),new Promise(r=>setTimeout(r,8000))]);
  cast=await Promise.race([models,new Promise(r=>setTimeout(()=>r(null),9000))]); if(cast)setCast(w.scene,cast);
  await warm(w,fx,g,say,cast); ui.titleScreen();
  if(!cast)models.then(async c=>{ if(!c)return; for(const k in c)await w.r.compileAsync(c[k].root,w.cam,w.scene); setCast(w.scene,c); }); // slow connection: she joins from the next room on
  const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),-.9),v2=new THREE.Vector2(),hit=new THREE.Vector3(); let last=performance.now(),slow=0,n=0;
  const step=dt=>{ inp.poll(); if(inp.mode==='mouse'){v2.set(inp.px/innerWidth*2-1,1-inp.py/innerHeight*2);ray.setFromCamera(v2,w.cam);if(ray.ray.intersectPlane(pl,hit))g.mouse={x:hit.x,z:hit.z};} g.update(dt); ui.frame(); };
  const draw=dt=>{ w.render(); if(g.mode!=='title')fx.overlay(dt,g.E); else fx.cx.clearRect(0,0,1e4,1e4); };
  let still=0,fn=0,ft=0; const F=document.createElement('div'); F.id='fps'; F.hidden=true; document.body.append(F);
  const loop=t=>{ requestAnimationFrame(loop); if(window.__manual)return; const ms=t-last,raw=Math.min(.05,ms/1000);last=t; if(raw<=0)return; step(raw); if(g.mode==='title')return;
    if((g.mode==='ui'||g.mode==='paused')&&g.kind!=='finale'){ if(still++>2)return; } else still=0; // menus sit over a frozen frame: no need to redraw it
    draw(raw); if(g.mode==='play'&&!document.hidden&&!g.moving)w.pace(ms);
    if(g.sv.set.fps){fn++;ft+=ms;if(ft>500){F.hidden=false;F.textContent=`${Math.round(1000*fn/ft)} fps, ${Math.round(w.res*100)}% resolution`;fn=ft=0;}}else F.hidden=true; };
  addEventListener('resize',()=>still=0);
  requestAnimationFrame(loop); window.__game={g,w,fx,ui,step,draw}; // debug hook
}
boot();
