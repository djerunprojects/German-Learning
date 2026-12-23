const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:900,height:506}});const E=[];p.on('pageerror',e=>E.push(e.message));await p.goto('http://localhost:8123/');await p.waitForSelector('#title');
const cost=async(n)=>console.log(n,await p.evaluate(async()=>{const m=await import('./js/stage.js');return m.stageInfo()}));
await p.waitForTimeout(4000);await cost('title');await p.click('.btn.go');await p.waitForTimeout(3000);
for(let i=0;i<6&&!(await p.evaluate(()=>__game.g.mode==='play'));i++){await p.evaluate(()=>document.querySelector('#ov button.go, #ov [data-f]')?.click());await p.waitForTimeout(1200);}
console.log('mode',await p.evaluate(()=>__game.g.mode));await p.evaluate(()=>{const P=__game.g.P;P.lives=0;P.inv=0;P.hp=0;__game.g.fall();});
for(let i=0;i<20;i++){await p.waitForTimeout(1000);const t=await p.evaluate(()=>document.querySelector('.end')?.textContent.slice(0,120));if(t){console.log('end screen after',i+1,'s:',t);break;}}
console.log('errors',E);await b.close();})();
