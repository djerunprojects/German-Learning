import * as THREE from 'three';
import { World } from './world.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { loadPhotos, paintAll } from './portraits.js';
const $=s=>document.querySelector(s);
async function boot(){
  let w; try{ w=new World($('#gl')); }catch(e){ $('#screen').innerHTML='<p class="load" style="padding:30px;text-align:center">This game needs WebGL 2. Turn on hardware acceleration in your browser, then reload.</p>'; console.error(e); return; }
  const fx=new FX(w,$('#ov')),au=new Audio(),inp=new Input($('#gl')),ui=new UI(),g=new Game(w,fx,au,inp,ui); inp.g=g;ui.bind(g); au.mv=g.sv.set.music;au.sv=g.sv.set.sfx; w.setQuality(g.sv.set.quality);
  await Promise.race([loadPhotos(),new Promise(r=>setTimeout(r,1500))]);
  await Promise.race([document.fonts?.load('900 100px "Alegreya Sans"').catch(()=>0),new Promise(r=>setTimeout(r,1500))]); await paintAll();
  w.build(0,'fight',1);g.kind='title';g.place(0,0); ui.titleScreen();
  const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),-.9),v2=new THREE.Vector2(),hit=new THREE.Vector3(); let last=performance.now(),slow=0,n=0;
  const step=dt=>{ inp.poll(); if(inp.mode==='mouse'){v2.set(inp.px/innerWidth*2-1,1-inp.py/innerHeight*2);ray.setFromCamera(v2,w.cam);if(ray.ray.intersectPlane(pl,hit))g.mouse={x:hit.x,z:hit.z};} g.update(dt); ui.frame(); };
  const draw=dt=>{ w.render(); if(g.mode!=='title')fx.overlay(dt,g.E); else fx.cx.clearRect(0,0,1e4,1e4); };
  const loop=t=>{ requestAnimationFrame(loop); if(window.__manual)return; const raw=Math.min(.05,(t-last)/1000);last=t; if(raw<=0)return; step(raw); if(g.mode==='title'&&document.querySelector('#title'))return; draw(raw);
    if(g.mode==='play'&&!document.hidden){n++;slow=slow*.98+raw*.02; if(n>240&&slow>.026&&w.quality>0){n=0;w.setQuality(w.quality-1);} } };
  requestAnimationFrame(loop); window.__game={g,w,fx,ui,step,draw}; // debug hook
}
boot();
