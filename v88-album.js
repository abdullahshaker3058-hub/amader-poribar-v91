/* v88 — ফ্যামিলি ফটো অ্যালবাম (ছবি এই ডিভাইসে IndexedDB-তে থাকে, ছোট করে সংরক্ষণ হয়) */
(function(){
'use strict';
const P=window.P88;if(!P)return;
const {esc,bn,today,dateBN,uid}=P;
const st=()=>P.S();
let cur=null;               /* খোলা অ্যালবামের id */
const urls=new Map();       /* ছবির id → blob URL */

/* ---------- IndexedDB ---------- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('v88album',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbDo=(mode,fn)=>idb().then(d=>new Promise((res,rej)=>{const tx=d.transaction('img',mode);const q=fn(tx.objectStore('img'));tx.oncomplete=()=>{d.close();res(q&&q.result)};tx.onerror=()=>{d.close();rej(tx.error)};tx.onabort=()=>{d.close();rej(tx.error)}}));
const put=(k,b)=>idbDo('readwrite',s=>s.put(b,k));
const get=k=>idbDo('readonly',s=>s.get(k));
const del=k=>idbDo('readwrite',s=>s.delete(k));

async function urlOf(id,thumb){
 const key=thumb?id+'_t':id;
 if(urls.has(key))return urls.get(key);
 let b=null;try{b=await get(key)}catch(e){}
 if(!b&&thumb)try{b=await get(id)}catch(e){}
 if(!b)return '';
 const u=URL.createObjectURL(b);urls.set(key,u);return u;
}
function revokeAll(){urls.forEach(u=>{try{URL.revokeObjectURL(u)}catch(e){}});urls.clear()}

/* ---------- ছবি ছোট করা ---------- */
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};i.src=u})}
async function shrink(file,max,q){
 let bmp;
 try{bmp=window.createImageBitmap?await createImageBitmap(file,{imageOrientation:'from-image'}):await loadImg(file)}catch(e){bmp=await loadImg(file)}
 const w0=bmp.width||bmp.naturalWidth,h0=bmp.height||bmp.naturalHeight;
 const sc=Math.min(1,max/Math.max(w0,h0));const w=Math.max(1,Math.round(w0*sc)),h=Math.max(1,Math.round(h0*sc));
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(bmp,0,0,w,h);
 if(bmp.close)try{bmp.close()}catch(e){}
 return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',q));
}

const album=id=>st().albums.find(a=>a.id===id);

/* ---------- রেন্ডার ---------- */
function fillImages(root){
 root.querySelectorAll('img[data-pid]').forEach(async im=>{
  const u=await urlOf(im.dataset.pid,im.dataset.t==='1');
  if(u&&im.isConnected){im.src=u;im.classList.add('ld')}
 });
}
function renderList(b){
 const s=st();
 b.innerHTML='<div class="p88-row between"><h3 class="p88-h3 m0">আমাদের অ্যালবাম</h3><div class="p88-row"><button class="p88-btn ghost sm" data-a="export">⬇ ব্যাকআপ</button><label class="p88-btn ghost sm" style="cursor:pointer">⬆ ফিরিয়ে আনুন<input type="file" accept="application/json,.json" data-a-file="import" hidden></label><button class="p88-btn sm" data-a="newalbum">＋ নতুন অ্যালবাম</button></div></div>'+
 (s.albums.length?'<div class="p88-albums">'+s.albums.map(a=>{
  const cover=a.cover||(a.photos[0]&&a.photos[0].id);
  return '<button type="button" class="p88-album" data-a="open" data-id="'+a.id+'"><div class="cv">'+(cover?'<img data-pid="'+cover+'" data-t="1" alt="">':'<span>🖼</span>')+'<em>'+bn(a.photos.length)+' ছবি</em></div><b>'+esc(a.title)+'</b><small>'+dateBN(a.date||today())+'</small></button>'}).join('')+'</div>':
  '<div class="p88-empty"><div class="p88-empty-ic">🖼</div><b>এখনো কোনো অ্যালবাম নেই</b><p>ঈদ, ভ্রমণ, জন্মদিন—প্রতিটি স্মরণীয় মুহূর্তের জন্য আলাদা অ্যালবাম বানিয়ে ছবি রাখুন।</p><button class="p88-btn" data-a="newalbum">প্রথম অ্যালবাম বানান</button></div>')+
 '<p class="p88-note">ℹ️ ছবিগুলো ছোট (কম্প্রেস) করে শুধু <b>এই ডিভাইসের ব্রাউজারে</b> সংরক্ষিত হয়—ক্লাউডে যায় না। ব্রাউজারের ডেটা মুছলে ছবি হারাতে পারেন, তাই মাঝেমধ্যে “ব্যাকআপ” নিয়ে রাখুন।</p>';
 fillImages(b);
}
function renderAlbum(b){
 const a=album(cur);if(!a){cur=null;return renderList(b)}
 b.innerHTML='<div class="p88-row between"><button class="p88-btn ghost sm" data-a="back">← সব অ্যালবাম</button><div class="p88-row"><button class="p88-btn ghost sm" data-a="rename">✎ নাম</button><button class="p88-btn ghost sm danger" data-a="delalbum">🗑</button><label class="p88-btn sm" style="cursor:pointer">＋ ছবি যোগ<input type="file" accept="image/*" multiple data-a-file="add" hidden></label></div></div>'+
 '<div class="p88-albumhead"><h3>'+esc(a.title)+'</h3><p class="p88-muted">'+bn(a.photos.length)+'টি ছবি • '+dateBN(a.date||today())+'</p></div><div id="p88-prog" class="p88-prog" hidden></div>'+
 (a.photos.length?'<div class="p88-photos">'+a.photos.map((p,i)=>'<button type="button" class="p88-ph" data-a="lb" data-i="'+i+'" aria-label="'+esc(p.cap||'ছবি '+(i+1))+'"><img data-pid="'+p.id+'" data-t="1" alt="'+esc(p.cap||'')+'" loading="lazy"></button>').join('')+'</div>':'<div class="p88-empty"><div class="p88-empty-ic">📷</div><b>এই অ্যালবামে এখনো ছবি নেই</b><p>“ছবি যোগ” চেপে একসাথে অনেক ছবি বেছে নিন।</p></div>');
 fillImages(b);
}

/* ---------- ছবি যোগ ---------- */
async function addFiles(files){
 const a=album(cur);if(!a||!files.length)return;
 const list=Array.from(files).filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)).slice(0,40);
 if(!list.length)return P.toast('ছবির ফাইল বেছে নিন।','warn');
 const prog=document.getElementById('p88-prog');let ok=0,bad=0;
 for(let i=0;i<list.length;i++){
  if(prog){prog.hidden=false;prog.textContent='ছবি সংরক্ষণ হচ্ছে… '+bn(i+1)+'/'+bn(list.length)}
  try{
   if(list[i].size>40*1024*1024)throw new Error('big');
   const id=uid('ph');
   const full=await shrink(list[i],1600,.82),th=await shrink(list[i],420,.78);
   await put(id,full);await put(id+'_t',th);
   a.photos.push({id,cap:'',date:today(),by:(P.me()||{}).u||''});ok++;
  }catch(e){bad++;console.warn('album add',e)}
 }
 if(!a.cover&&a.photos[0])a.cover=a.photos[0].id;
 P.save();
 P.toast(ok?bn(ok)+'টি ছবি যোগ হয়েছে।'+(bad?' '+bn(bad)+'টি যোগ হয়নি।':''):'ছবি যোগ করা যায়নি (ফরম্যাট বা জায়গার সমস্যা)।',ok?'ok':'warn');
 P.rerender();
}

/* ---------- লাইটবক্স ---------- */
let lbIdx=0;
function lbClose(){const o=document.getElementById('p88-lb');if(o)o.remove();document.removeEventListener('keydown',lbKey);document.body.classList.remove('p88-lock')}
function lbKey(e){if(e.key==='Escape')lbClose();else if(e.key==='ArrowRight')lbGo(1);else if(e.key==='ArrowLeft')lbGo(-1)}
function lbGo(n){const a=album(cur);if(!a)return;lbIdx=(lbIdx+n+a.photos.length)%a.photos.length;lbDraw()}
async function lbDraw(){
 const a=album(cur);if(!a||!a.photos.length)return lbClose();
 const p=a.photos[lbIdx];let o=document.getElementById('p88-lb');
 if(!o){
  o=document.createElement('div');o.id='p88-lb';o.className='p88-lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<button class="lbx" data-l="close" aria-label="বন্ধ করুন">×</button><button class="lbn prev" data-l="prev" aria-label="আগের ছবি">‹</button><button class="lbn next" data-l="next" aria-label="পরের ছবি">›</button><figure><img alt=""><figcaption></figcaption></figure><div class="lbbar"></div>';
  o.addEventListener('click',e=>{const t=e.target.closest('[data-l]');if(t){const k=t.dataset.l;if(k==='close')lbClose();else if(k==='prev')lbGo(-1);else if(k==='next')lbGo(1);else lbAct(k)}else if(e.target===o||e.target.tagName==='FIGURE')lbClose()});
  let sx=null;o.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)lbGo(dx<0?1:-1)},{passive:true});
  document.body.appendChild(o);document.body.classList.add('p88-lock');document.addEventListener('keydown',lbKey);
 }
 const im=o.querySelector('img');im.removeAttribute('src');im.classList.remove('ld');
 const u=await urlOf(p.id,false);if(u){im.src=u;im.onload=()=>im.classList.add('ld')}
 o.querySelector('figcaption').textContent=(p.cap||'')+(p.cap?'  ':'')+'';
 o.querySelector('.lbbar').innerHTML='<span>'+bn(lbIdx+1)+' / '+bn(a.photos.length)+'</span><button data-l="cap">✎ ক্যাপশন</button><button data-l="cover">⭐ কভার</button><button data-l="dl">⬇ ডাউনলোড</button><button data-l="rm" class="danger">🗑</button>';
}
async function lbAct(k){
 const a=album(cur);const p=a&&a.photos[lbIdx];if(!p)return;
 if(k==='cap'){
  const v=prompt('ছবির ক্যাপশন লিখুন',p.cap||'');if(v===null)return;p.cap=v.trim().slice(0,200);P.save();lbDraw();
 }else if(k==='cover'){a.cover=p.id;P.save();P.toast('কভার ছবি ঠিক হয়েছে।','ok')}
 else if(k==='dl'){
  try{const b=await get(p.id);if(!b)return;const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=(a.title||'photo')+'-'+(lbIdx+1)+'.jpg';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},500)}catch(e){P.toast('ডাউনলোড হয়নি।','warn')}
 }else if(k==='rm'){
  if(!confirm('এই ছবিটি মুছে ফেলবেন?'))return;
  try{await del(p.id);await del(p.id+'_t')}catch(e){}
  a.photos.splice(lbIdx,1);if(a.cover===p.id)a.cover=a.photos[0]?a.photos[0].id:'';
  P.save();
  if(!a.photos.length){lbClose();P.rerender();return}
  lbIdx=Math.min(lbIdx,a.photos.length-1);lbDraw();P.rerender();
 }
}

/* ---------- ব্যাকআপ ---------- */
const toDataURL=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function exportAll(){
 const s=st();if(!s.albums.length)return P.toast('ব্যাকআপ নেওয়ার মতো অ্যালবাম নেই।','warn');
 P.toast('ব্যাকআপ তৈরি হচ্ছে…');
 try{
  const images={};
  for(const a of s.albums)for(const p of a.photos){const b=await get(p.id);if(b)images[p.id]=await toDataURL(b)}
  const blob=new Blob([JSON.stringify({app:'amader-poribar-v88-album',version:1,exportedAt:new Date().toISOString(),albums:s.albums,images})],{type:'application/json'});
  const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download='family-album-backup-'+today()+'.json';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},800);
  P.toast('ব্যাকআপ ডাউনলোড হয়েছে।','ok');
 }catch(e){P.toast('ব্যাকআপ তৈরি হয়নি।','warn')}
}
async function importFile(f){
 if(!f)return;
 try{
  const j=JSON.parse(await f.text());
  if(!j||j.app!=='amader-poribar-v88-album'||!Array.isArray(j.albums))return P.toast('এটা সঠিক অ্যালবাম ব্যাকআপ নয়।','warn');
  const s=st();let na=0,np=0;
  for(const a of j.albums){
   if(!a||typeof a.id!=='string'||!Array.isArray(a.photos))continue;
   let dst=s.albums.find(x=>x.id===a.id);
   if(!dst){dst={id:a.id,title:String(a.title||'অ্যালবাম').slice(0,80),date:a.date||today(),cover:a.cover||'',photos:[]};s.albums.push(dst);na++}
   for(const p of a.photos){
    if(!p||!/^ph_[a-z0-9_]+$/i.test(p.id)||dst.photos.some(x=>x.id===p.id))continue;
    const data=(j.images||{})[p.id];if(typeof data!=='string'||data.indexOf('data:image/')!==0)continue;
    const full=await (await fetch(data)).blob();
    let th=full;try{th=await shrink(full,420,.78)}catch(e){}
    await put(p.id,full);await put(p.id+'_t',th);
    dst.photos.push({id:p.id,cap:String(p.cap||'').slice(0,200),date:p.date||today(),by:p.by||''});np++;
   }
  }
  P.save();P.toast(bn(na)+'টি অ্যালবাম, '+bn(np)+'টি ছবি ফিরে এসেছে।','ok');P.rerender();
 }catch(e){P.toast('ফাইল পড়া যায়নি।','warn')}
}

/* ---------- ক্রিয়া ---------- */
const A={
 newalbum(){
  const o=P.modal('<h3 class="p88-h3">নতুন অ্যালবাম</h3>'+P.field('al-title','অ্যালবামের নাম','text','','placeholder="যেমন: ঈদ ২০২৬, কক্সবাজার ভ্রমণ" maxlength="80"')+P.field('al-date','তারিখ','date',today())+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="al-ok">তৈরি করুন</button></div>');
  o.querySelector('#al-ok').onclick=()=>{const t=P.val('al-title');if(!t)return P.toast('অ্যালবামের নাম দিন।','warn');const a={id:uid('al'),title:t,date:P.val('al-date')||today(),cover:'',photos:[]};st().albums.unshift(a);P.save();P.close();cur=a.id;P.rerender()};
 },
 open(d){cur=d.id;P.rerender()},
 back(){cur=null;P.rerender()},
 rename(){const a=album(cur);if(!a)return;const o=P.modal('<h3 class="p88-h3">অ্যালবামের নাম</h3>'+P.field('al-title','নাম','text',a.title,'maxlength="80"')+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="al-ok">সংরক্ষণ</button></div>');o.querySelector('#al-ok').onclick=()=>{const t=P.val('al-title');if(!t)return;a.title=t;P.save();P.close();P.rerender()}},
 delalbum(){const a=album(cur);if(!a)return;P.confirm('“'+a.title+'” অ্যালবাম ও এর '+bn(a.photos.length)+'টি ছবি মুছে ফেলবেন? এটি ফেরানো যাবে না।','মুছুন',async()=>{for(const p of a.photos){try{await del(p.id);await del(p.id+'_t')}catch(e){}}const s=st();s.albums=s.albums.filter(x=>x.id!==a.id);cur=null;P.save();P.rerender()})},
 lb(d){lbIdx=Number(d.i)||0;lbDraw()},
 export(){exportAll()}
};
P.reg({id:'v88album',ic:'🖼',t:'ফটো অ্যালবাম',short:'ফটো অ্যালবাম',d:'পারিবারিক স্মৃতির ছবি অ্যালবাম করে সাজিয়ে রাখুন—ইন্টারনেট ছাড়াই দেখা যায়।',eyebrow:'স্মৃতি',
 render(b){
  revokeAll();
  (cur?renderAlbum:renderList)(b);
  b.onclick=e=>{const x=e.target.closest('[data-a]');if(x&&A[x.dataset.a])A[x.dataset.a](x.dataset,x)};
  b.onchange=e=>{const f=e.target.closest('[data-a-file]');if(!f)return;const files=f.files;if(f.dataset.aFile==='add')addFiles(files);else if(f.dataset.aFile==='import')importFile(files[0]);f.value=''};
 }});
})();
