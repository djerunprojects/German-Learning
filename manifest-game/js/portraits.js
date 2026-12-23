// Portrait markup (drawn live by stage.js) and the player's own photo store.
import { GODS } from './data.js';
export { loadArt } from './stage.js';
// id: t title, b blessing, g gallery, s speech bubble, c cut-in
export const portrait=(k,id)=>`<canvas class="gp" data-k="${k}" data-v="${id}" role="img" aria-label="Illustration of ${GODS[k].name}, ${GODS[k].title}"></canvas>`;
// optional: the player's own photo, shown exactly as supplied inside an animated frame
export const photos={};
let db; const open=()=>db??=new Promise((r,j)=>{const q=indexedDB.open('yanki',1);q.onupgradeneeded=()=>q.result.createObjectStore('photos');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
export async function loadPhotos(){ try{const d=await open();await Promise.all(Object.keys(GODS).map(k=>new Promise(r=>{const q=d.transaction('photos').objectStore('photos').get(k);q.onsuccess=()=>{if(q.result)photos[k]=q.result;r();};q.onerror=()=>r();})));}catch{} }
export async function setPhoto(k,file){ if(!file){delete photos[k];try{const d=await open();d.transaction('photos','readwrite').objectStore('photos').delete(k);}catch{}return;}
  const url=URL.createObjectURL(file),im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=()=>j(new Error('That file could not be read as an image.'));im.src=url;});const s=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);photos[k]=c.toDataURL('image/jpeg',.88);try{const d=await open();d.transaction('photos','readwrite').objectStore('photos').put(photos[k],k);}catch{} }
export const art=(k,id)=>photos[k]?`<div class="photo"><img src="${photos[k]}" alt="Your photo for ${GODS[k].name}"></div>`:portrait(k,id);
