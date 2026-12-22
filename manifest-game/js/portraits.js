// Animated portraits: painted layers from art/ (made by tools/paint-portraits.js) plus live eyelids and motifs.
import { GODS } from './data.js';
const X0=-70,Y0=-70,VW=740,VH=910, src=(k,i)=>`art/${k}-${i}.webp`;
const LOOKS={ zoktay:{tilt:-3,skin:'#f0c6b4',es:1,et:-2,shadow:'#8a6f78'}, sueda:{tilt:5,skin:'#efbd9f',es:1.03,et:-4,shadow:'#9c5b50'}, mina:{tilt:4,skin:'#f1c3ae',es:.98,et:-2,shadow:'#9a6a5c'}, esin:{tilt:-4,skin:'#f4c1a8',es:.95,et:0,shadow:'#b27a68'}, hilal:{tilt:4,skin:'#e8b08e',es:1.05,et:-6,shadow:'#a99a94'}, lidya:{tilt:-5,skin:'#f6bdb0',es:1,et:-1,shadow:'#a78be0',wink:1} };
export const loadArt=()=>Promise.all(Object.keys(LOOKS).flatMap(k=>[0,1,2].map(i=>{const m=new Image();m.src=src(k,i);return m.decode().catch(()=>0);})));
// floating motifs in front of and behind each goddess
const PROP={
  zoktay:(c,a)=>`<path fill="${a}" d="M66 640l40-96-30 8 34-104-8 68 34-10-46 134z"/><path fill="${c}" d="M520 560l30-78-22 6 26-76-6 50 24-6-34 104z"/>`,
  sueda:(c)=>`<g fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"><path d="M80 470q-24 44 0 88M56 446q-38 68 0 136M520 420q24 44 0 88M544 396q38 68 0 136"/></g>`,
  mina:(c,a)=>[[76,470,1.2],[530,430,1.5],[548,620,.8],[52,640,.9]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${s>1.3?a:c}" d="M0-34l9 24 25 1-20 16 7 25-21-15-21 15 7-25-20-16 25-1z"/>`).join(''),
  esin:(c,a)=>[[74,470,1],[532,520,1.200],[540,380,.6]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="${s>1.1?a:c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">${[0,60,120].map(r=>`<path transform="rotate(${r})" d="M0-44V44M-12-36L0-24 12-36M-12 36L0 24 12 36"/>`).join('')}</g>`).join(''),
  hilal:(c,a)=>`<path fill="${c}" d="M556 420a62 62 0 1 0 6 108 50 50 0 1 1-6-108z"/><path fill="${a}" d="M70 480l8 22 23 1-18 14 6 23-19-13-19 13 6-23-18-14 23-1z"/>`,
  lidya:(c,a)=>[[74,560,1.700],[534,500,1.900],[548,350,.7]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" d="M2-52c4 20 24 28 24 54a26 28 0 0 1-52 0c0-16 10-22 12-34 8 4 10 10 12 16 6-10 6-22 4-36z"/><path fill="${a}" d="M0-10c2 12 12 14 12 24a12 13 0 0 1-24 0c0-10 10-12 12-24z"/></g>`).join(''),
};
export function portrait(k){ const f=LOOKS[k],g=GODS[k],im=i=>`<image href="${src(k,i)}" x="${X0}" y="${Y0}" width="${VW}" height="${VH}"/>`;
  const lid=(x,m)=>`<g transform="translate(${x} 285) scale(${m*f.es*1.04} ${f.es*.84}) rotate(${f.et})"><g class="lid${f.wink&&m<0?' wink':''}"><path d="M-34 6C-26 -16 -8 -24 10 -22C26 -20 36 -10 40 -5C30 11 14 17 0 17C-14 17 -26 12 -34 6z" fill="${f.skin}"/><path d="M-34 6C-26 -16 -8 -24 10 -22C26 -20 36 -10 40 -5C30 11 14 17 0 17C-14 17 -26 12 -34 6z" fill="${f.shadow}" opacity=".35"/><path d="M-32 6C-18 18 18 20 40 -5" fill="none" stroke="#1b0e11" stroke-width="5" stroke-linecap="round"/></g></g>`;
  return `<svg class="gp gp-${k}" viewBox="0 0 600 820" role="img" aria-label="Illustration of ${g.name}, ${g.title}"><g class="breath"><g class="head" style="--t:${f.tilt}deg"><g class="sway">${im(0)}</g></g>${im(1)}<g class="head" style="--t:${f.tilt}deg">${im(2).replace('/>',' class="hd"/>')}${lid(253,-1)}${lid(347,1)}</g></g><g class="float">${PROP[k](g.col,g.acc)}</g></svg>`; }
// optional: the player's own photo, shown exactly as supplied inside an animated frame
export const photos={};
let db; const open=()=>db??=new Promise((r,j)=>{const q=indexedDB.open('yanki',1);q.onupgradeneeded=()=>q.result.createObjectStore('photos');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
export async function loadPhotos(){ try{const d=await open();await Promise.all(Object.keys(GODS).map(k=>new Promise(r=>{const q=d.transaction('photos').objectStore('photos').get(k);q.onsuccess=()=>{if(q.result)photos[k]=q.result;r();};q.onerror=()=>r();})));}catch{} }
export async function setPhoto(k,file){ if(!file){delete photos[k];try{const d=await open();d.transaction('photos','readwrite').objectStore('photos').delete(k);}catch{}return;}
  const url=URL.createObjectURL(file),im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=()=>j(new Error('That file could not be read as an image.'));im.src=url;});const s=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);photos[k]=c.toDataURL('image/jpeg',.88);try{const d=await open();d.transaction('photos','readwrite').objectStore('photos').put(photos[k],k);}catch{} }
export const art=(k,id)=>photos[k]?`<div class="photo"><img src="${photos[k]}" alt="Your photo for ${GODS[k].name}"></div>`:portrait(k,id);
