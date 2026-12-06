/* v90 স্বয়ংক্রিয় দৈনিক ব্যাকআপ — নির্বাচিত ফোল্ডারে তারিখসহ ফাইল */
(function(){'use strict';
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false}),META='ap89_meta',SUP=typeof window.showDirectoryPicker==='function';
const M=()=>{try{return JSON.parse(localStorage.getItem(META)||'{}')}catch(e){return{}}},SM=o=>localStorage.setItem(META,JSON.stringify(Object.assign(M(),o)));
const IDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('ap89',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const hget=async()=>{try{const d=await IDB();return await new Promise(r=>{const q=d.transaction('h').objectStore('h').get('dir');q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}};
const hset=async v=>{const d=await IDB();return new Promise(r=>{const t=d.transaction('h','readwrite');v?t.objectStore('h').put(v,'dir'):t.objectStore('h').delete('dir');t.oncomplete=r;t.onerror=r})};
const day=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const ver=()=>{try{return APP_VERSION}catch(e){return''}};
let H=null,busy=0;
const SLOT={m:{h:9,n:'সকাল',i:'☀️',f:'morning'},e:{h:21,n:'রাত',i:'🌙',f:'evening'}};
const cur=()=>{const h=new Date().getHours();return h>=SLOT.e.h?'e':h>=SLOT.m.h?'m':null};
const hm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')};
/* ছবি ও এলার্মের গান (IndexedDB) — ব্যাকআপে অন্তর্ভুক্ত */
const IDBS=[{n:'life86',s:'img',kp:null},{n:'u72music',s:'m',kp:'id'}];
const b2d=bl=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(bl)});
const d2b=u=>fetch(u).then(r=>r.blob());
const enc=async v=>{if(v instanceof Blob)return{__b:1,t:v.type,d:await b2d(v)};if(v&&typeof v==='object'&&!(v instanceof ArrayBuffer)){const o=Array.isArray(v)?[]:{};for(const k in v)o[k]=await enc(v[k]);return o}if(v instanceof ArrayBuffer)return{__b:1,t:'application/octet-stream',d:await b2d(new Blob([v]))};return v};
const dec=async v=>{if(v&&v.__b)return d2b(v.d);if(v&&typeof v==='object'){const o=Array.isArray(v)?[]:{};for(const k in v)o[k]=await dec(v[k]);return o}return v};
const openDB=(n,s,kp,create)=>new Promise((res,rej)=>{const q=indexedDB.open(n,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(s))kp?q.result.createObjectStore(s,{keyPath:kp}):q.result.createObjectStore(s)};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
async function idbDump(){const out={};for(const d of IDBS){try{const db=await openDB(d.n,d.s,d.kp);const rq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});const st=db.transaction(d.s,'readonly').objectStore(d.s);const [ks,vs]=await Promise.all([rq(st.getAllKeys()),rq(st.getAll())]);const rows=ks.map((kk,i)=>[kk,vs[i]]);
 if(rows.length){out[d.n]={s:d.s,kp:d.kp,rows:[]};for(const [k,v] of rows)out[d.n].rows.push([k,await enc(v)])}db.close()}catch(e){}}return out}
async function idbRestore(o){for(const d of IDBS){const x=o[d.n];if(!x)continue;const db=await openDB(d.n,d.s,d.kp);const rows=[];for(const [k,v] of x.rows)rows.push([k,await dec(v)]);
 await new Promise((res,rej)=>{const t=db.transaction(d.s,'readwrite'),s=t.objectStore(d.s);rows.forEach(([k,v])=>d.kp?s.put(v):s.put(v,k));t.oncomplete=res;t.onerror=rej});db.close()}}
function body(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k===META||/_auto_backups$/.test(k))continue;o[k]=localStorage.getItem(k)}return o}
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h+':'+s.length};
async function perm(h,ask){if(!h)return'none';const o={mode:'readwrite'};let p=await h.queryPermission(o);if(p!=='granted'&&ask)p=await h.requestPermission(o);return p}
async function run(manual){if(busy)return;busy=1;try{
 const b=body(),raw=JSON.stringify(b),sig=hash(raw),m=M(),sl=manual?'x':cur(),name='amader-poribar-backup-'+day()+'-'+(manual?'manual-'+hm():SLOT[sl]&&SLOT[sl].f)+'.json';
 if(!manual&&(!sl||m['s_'+sl]===day()))return;
 const txt=JSON.stringify({app:'amader-poribar',version:ver(),date:day(),savedAt:new Date().toISOString(),localStorage:b,idb:await idbDump()});
 if(SUP&&H){const p=await perm(H,manual);if(p!=='granted'){SM({need:1});return ui()}
  const sub=await H.getDirectoryHandle(day(),{create:true}),f=await sub.getFileHandle(name,{create:true}),w=await f.createWritable();await w.write(txt);await w.close();SM({mode:'dir',need:0,err:''})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);SM({mode:'dl'})}
 if(sl!=='x')SM({['s_'+sl]:day()});SM({sig,day:day(),last:new Date().toISOString(),name,count:(m.count||0)+1,err:''})
}catch(e){SM({err:String(e&&e.message||e).slice(0,120)})}finally{busy=0;ui()}}
async function pick(){try{const h=await window.showDirectoryPicker({mode:'readwrite',id:'ap-backup'});H=h;await hset(h);SM({mode:'dir',need:0,folder:h.name,sig:''});await run(true)}catch(e){if(e&&e.name!=='AbortError')alert('ফোল্ডার নির্বাচন করা যায়নি: '+e.message)}}
async function clear(){H=null;await hset(null);SM({mode:'',folder:'',need:0});ui()}
async function doRestore(text){try{const j=JSON.parse(text);if(j.app!=='amader-poribar'||!j.localStorage)throw 0;if(!confirm('ব্যাকআপের তারিখ: '+bd(j.date)+'\nরিস্টোর করলে বর্তমান তথ্য এই ব্যাকআপ দিয়ে প্রতিস্থাপিত হবে। এগিয়ে যাবেন?'))return;
 localStorage.setItem('ap89_pre_restore',JSON.stringify(body()));Object.entries(j.localStorage).forEach(([k,v])=>localStorage.setItem(k,v));try{if(j.idb)await idbRestore(j.idb)}catch(e){}location.reload()}catch(e){alert('এটি সঠিক ব্যাকআপ ফাইল নয়')}}
function restore(el){const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>doRestore(r.result);r.readAsText(f);el.value=''}
const bd=s=>{const d=new Date(s+'T00:00:00');return isNaN(d)?String(s):d.toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'})};
async function fromDay(d){try{if(await perm(H,true)!=='granted')return alert('ফোল্ডারের অনুমতি দিন');const sub=await H.getDirectoryHandle(d);const fs=[];for await(const [n,e] of sub.entries()){if(e.kind==='file'&&/\.json$/.test(n))fs.push([n,e])}fs.sort((a,b)=>a[0]<b[0]?1:-1);if(fs.length)return doRestore(await (await fs[0][1].getFile()).text());alert('এই তারিখের ফোল্ডারে ফাইল পাওয়া যায়নি')}catch(e){alert('ফাইল পড়া যায়নি: '+e.message)}}
async function fill(){const el=document.getElementById('b89l');if(!el||!SUP||!H)return;try{if(await perm(H,false)!=='granted'){el.innerHTML='<p class="muted">পুরোনো ব্যাকআপের তালিকা দেখতে ফোল্ডারের অনুমতি দিন ("এখনই ব্যাকআপ" চাপুন)</p>';return}
 const a=[];for await(const [n,e] of H.entries()){if(e.kind==='directory'&&/^\d{4}-\d{2}-\d{2}$/.test(n))a.push(n)}a.sort().reverse();
 el.innerHTML='<h4 style="margin:14px 0 8px;color:#1f3a4d!important;-webkit-text-fill-color:#1f3a4d;opacity:1">📂 ফোল্ডারে থাকা ব্যাকআপ ('+bn(a.length)+'টি তারিখ)</h4>'+(a.slice(0,30).map(d=>'<div class="p88row"><b>📅 '+bd(d)+'</b><button class="secondary" onclick="AP89.fromDay(\''+d+'\')">♻️ রিস্টোর</button></div>').join('')||'<p class="muted">এখনও কোনো ব্যাকআপ নেই</p>')}catch(e){}}
const fmt=s=>{if(!s)return'—';const d=new Date(s);return d.toLocaleDateString('bn-BD')+' '+d.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'})};
function card(){const m=M();return`<section class="p88c b89card" id="b89"><h3>🛡 স্বয়ংক্রিয় ব্যাকআপ — দিনে ২ বার</h3>
<div class="b89st ${m.need?'warn':m.err?'bad':m.last?'ok':''}">${m.need?'⚠️ ফোল্ডারের অনুমতি দরকার — "এখনই ব্যাকআপ" চাপুন':m.err?'❌ '+m.err:m.last?'✅ চালু আছে':'⏸ এখনও চালু হয়নি'}</div>
<p class="muted">📁 ফোল্ডার: <b>${m.mode==='dir'?m.folder||'নির্বাচিত':m.mode==='dl'?'ডাউনলোড ফোল্ডার (ব্রাউজার)':'নির্বাচন করা হয়নি'}</b><br>🕒 সর্বশেষ ব্যাকআপ: <b>${fmt(m.last)}</b>${m.day?'<br>📅 আজকের ব্যাকআপ ফোল্ডার: <b>'+bd(m.day)+'</b>'+(m.mode==='dir'?' (নাম: '+m.day.split('-').join('‑')+')':''):''}<br>🔢 মোট সফল ব্যাকআপ: <b>${bn(m.count||0)}</b></p>
<div class="b89slots">${['m','e'].map(k=>{const ok=m['s_'+k]===day(),S=SLOT[k];return'<div class="b89slot '+(ok?'done':'')+'"><span>'+S.i+'</span><b>'+S.n+' ব্যাকআপ</b><small>'+bn(S.h>12?S.h-12:S.h)+':০০ '+(S.h>=12?'রাত':'সকাল')+'</small><em>'+(ok?'✅ সম্পন্ন':'⏳ অপেক্ষায়')+'</em></div>'}).join('')}</div>
<div class="p88add">${SUP?'<button class="primary" onclick="AP89.pick()">📁 ফোল্ডার বাছুন</button>':''}<button class="primary" onclick="AP89.run(true)">💾 এখনই ব্যাকআপ</button><label class="p88up" style="margin:0">♻️ ফাইল থেকে রিস্টোর<input type="file" accept=".json,application/json" hidden onchange="AP89.restore(this)"></label>${m.mode==='dir'?'<button class="secondary" onclick="AP89.clear()">ফোল্ডার সরান</button>':''}</div>
<div id="b89l"></div><p class="muted" style="font-size:12px">${SUP?'প্রতিদিনের জন্য আপনার বাছা ফোল্ডারের ভেতরে তারিখের নামে আলাদা ফোল্ডার (যেমন 2026‑11‑30) তৈরি হয়, ভেতরে ব্যাকআপ ফাইল থাকে। ':''}${SUP?'অ্যাপ খোলা থাকলে প্রতিদিন দুইবার — সকাল ৯টায় ও রাত ৯টায় — নতুন ব্যাকআপ ফাইল তৈরি হয় (সব তথ্যসহ)। অ্যাপ বন্ধ থাকলে ব্রাউজার ব্যাকআপ নিতে পারে না — পরের বার খুললেই নেওয়া হবে। ব্যাকআপে পাসওয়ার্ডসহ সব তথ্য থাকে, ফাইল নিরাপদ রাখুন।':'এই ব্রাউজারে ফোল্ডার নির্বাচন সমর্থিত নয় (কম্পিউটারে Chrome/Edge ও HTTPS লাগে)। তাই সকাল ও রাতের নির্ধারিত সময়ের পর অ্যাপ খুললে ফাইল স্বয়ংক্রিয়ভাবে ডাউনলোড হবে।'}</p></section>`}
const onBk=()=>{const c=document.getElementById('content');return c&&!c.querySelector('.p88g')&&/ব্যাকআপ ও ডেটা/.test((c.querySelector('h1,h2,.pageTitle,.hero')||c).textContent.slice(0,200)+c.textContent.slice(0,120))?c:null};
function ui(){const c=onBk(),o=document.getElementById('b89');if(c){if(o)o.outerHTML=card();else c.insertAdjacentHTML('beforeend',card());fill()}else if(o)o.remove();
 const w=document.querySelector('.dashWelcome58'),m=M(),s=document.getElementById('b89s');
 const want=m.need?'⚠️ ব্যাকআপ ফোল্ডারের অনুমতি দিতে ট্যাপ করুন':(!m.mode&&!m.skip&&SUP)?'🛡 দৈনিক অটো-ব্যাকআপ চালু করুন — ট্যাপ করুন':'';
 if(w&&want&&!s)w.insertAdjacentHTML('afterend','<div id="b89s" class="b89strip" onclick="AP89.tap()">'+want+'</div>');else if(s&&!want)s.remove()}
window.AP89={idbDump,idbRestore,run,pick,clear,restore,fromDay,tap(){M().need?run(true):(typeof show==='function'&&show('backup'))},setHandle:h=>{H=h}};
let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if((onBk()&&!document.getElementById('b89'))||(!onBk()&&document.getElementById('b89'))||(document.querySelector('.dashWelcome58')&&!document.getElementById('b89s')))ui()})}).observe(document.documentElement,{childList:true,subtree:true});
(async()=>{if(SUP)H=await hget();if(H){try{SM({mode:'dir',folder:H.name,need:(await perm(H,false))!=='granted'?1:0})}catch(e){}}
 setTimeout(()=>{if(!/login/.test(document.getElementById('app')?.style.display||'')&&document.getElementById('app')?.style.display!=='none')run(false)},4000);
 setInterval(()=>{if(document.getElementById('app')?.style.display!=='none')run(false)},6e4);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)run(false)})})();
})();
