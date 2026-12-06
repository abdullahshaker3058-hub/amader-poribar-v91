/* Amader Poribar v86 — জীবন-সহায়ক: ডকুমেন্ট ভল্ট, জরুরি কার্ড, ঋণ, সম্পদ, ইনভয়েস, বাড়ি, যানবাহন, স্বাস্থ্য,
   মিল, অভ্যাস, ভ্রমণ, কন্টাক্ট, এনক্রিপ্টেড পাসওয়ার্ড ভল্ট, অ্যাপ লক ও অফলাইন তথ্যভান্ডার */
(function(){
'use strict';
const MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const DAYS=['শনিবার','রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const dd=(a,b)=>Math.round((new Date(a+'T00:00:00')-new Date(b+'T00:00:00'))/864e5);
const dateBN=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return bn(d)+'/'+bn(m)+'/'+bn(y)};
const tk=n=>'৳'+bn(Math.round(Number(n)||0));
const uid=p=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sv=()=>{if(typeof window.save==='function')window.save()};
const num=v=>Number(v)||0;

/* ---------- বিভাগের সংজ্ঞা ---------- */
const BLOOD=['জানা নেই','A+','A-','B+','B-','O+','O-','AB+','AB-'];
const SEC=[
{id:'docs',ic:'🪪',t:'ডকুমেন্ট ভল্ট',d:'NID, পাসপোর্ট, লাইসেন্স, বীমা, জমির কাগজ',dates:[{k:'expiry',l:'মেয়াদ',past:3650}],f:[
 {k:'name',l:'ডকুমেন্টের নাম',req:1},{k:'type',l:'ধরন',t:'select',o:['NID','জন্মনিবন্ধন','পাসপোর্ট','ড্রাইভিং লাইসেন্স','বীমা','জমির কাগজ','সার্টিফিকেট','অন্যান্য']},{k:'no',l:'নম্বর'},{k:'owner',l:'কার'},{k:'expiry',l:'মেয়াদ শেষের তারিখ',t:'date'},{k:'photo',l:'ছবি',t:'image'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'emerg',ic:'🚑',t:'জরুরি তথ্য কার্ড',d:'রক্তের গ্রুপ, অ্যালার্জি, ওষুধ, জরুরি নম্বর',f:[
 {k:'person',l:'কার তথ্য',req:1},{k:'blood',l:'রক্তের গ্রুপ',t:'select',o:BLOOD},{k:'allergy',l:'অ্যালার্জি'},{k:'cond',l:'দীর্ঘমেয়াদি রোগ'},{k:'meds',l:'নিয়মিত ওষুধ'},{k:'c1',l:'জরুরি যোগাযোগ ১ (নাম ও নম্বর)'},{k:'c2',l:'জরুরি যোগাযোগ ২'},{k:'doctor',l:'ডাক্তার / হাসপাতাল'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'debts',ic:'🤝',t:'ঋণ ও কিস্তি',d:'কার কাছে পাওনা, কাকে দেনা, কিস্তির তারিখ',dates:[{k:'due',l:'তারিখ',past:365}],skip:r=>num(r.paid)>=num(r.amount),
 calc:r=>'বাকি '+tk(Math.max(0,num(r.amount)-num(r.paid))),
 sum:rs=>{const a=rs.filter(r=>/^আমি পাব/.test(r.dir)).reduce((x,r)=>x+Math.max(0,num(r.amount)-num(r.paid)),0),b=rs.filter(r=>/^আমি দেব/.test(r.dir)).reduce((x,r)=>x+Math.max(0,num(r.amount)-num(r.paid)),0);return [['মোট পাওনা বাকি',tk(a)],['মোট দেনা বাকি',tk(b)]]},f:[
 {k:'who',l:'কার সাথে',req:1},{k:'dir',l:'ধরন',t:'select',o:['আমি পাব (পাওনা)','আমি দেব (দেনা)']},{k:'amount',l:'মোট টাকা',t:'number',m:1,req:1},{k:'paid',l:'এ পর্যন্ত পরিশোধ',t:'number',m:1},{k:'due',l:'পরের তারিখ',t:'date'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'assets',ic:'🏠',t:'সম্পদ তালিকা',d:'জমি, গয়না, যন্ত্রপাতি, ওয়ারেন্টি',dates:[{k:'warranty',l:'ওয়ারেন্টি',past:30}],
 sum:rs=>[['মোট আনুমানিক মূল্য',tk(rs.reduce((x,r)=>x+num(r.value),0))]],f:[
 {k:'name',l:'সম্পদের নাম',req:1},{k:'type',l:'ধরন',t:'select',o:['জমি / ফ্ল্যাট','গয়না','যানবাহন','ইলেকট্রনিক্স','আসবাব','বিনিয়োগ','অন্যান্য']},{k:'value',l:'আনুমানিক মূল্য',t:'number',m:1},{k:'bought',l:'কেনার তারিখ',t:'date'},{k:'warranty',l:'ওয়ারেন্টি শেষ',t:'date'},{k:'photo',l:'ছবি',t:'image'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'inv',ic:'🧾',t:'ইনভয়েস ও ক্লায়েন্ট পেমেন্ট',d:'কাজের বিল, পাওয়া ও বাকি টাকা',dates:[{k:'due',l:'পাওনার তারিখ',past:365}],skip:r=>r.status==='পরিশোধিত'||num(r.received)>=num(r.amount),
 calc:r=>'বাকি '+tk(Math.max(0,num(r.amount)-num(r.received))),act:[{l:'🖨 বিল',fn:'bill'}],
 sum:rs=>[['মোট বাকি পাওনা',tk(rs.filter(r=>r.status!=='পরিশোধিত').reduce((x,r)=>x+Math.max(0,num(r.amount)-num(r.received)),0))],['মোট পাওয়া',tk(rs.reduce((x,r)=>x+num(r.received),0))]],f:[
 {k:'client',l:'ক্লায়েন্ট',req:1},{k:'work',l:'কাজের বিবরণ',req:1},{k:'amount',l:'মোট টাকা',t:'number',m:1,req:1},{k:'received',l:'পেয়েছি',t:'number',m:1},{k:'date',l:'কাজের তারিখ',t:'date'},{k:'due',l:'টাকা পাওয়ার তারিখ',t:'date'},{k:'status',l:'অবস্থা',t:'select',o:['অপেক্ষমাণ','আংশিক','পরিশোধিত']}]},
{id:'util',ic:'💡',t:'বাড়িভাড়া ও ইউটিলিটি',d:'ভাড়া, বিদ্যুৎ, গ্যাস, পানি, ইন্টারনেট',sum:rs=>[['বাকি আছে',tk(rs.filter(r=>r.paid==='বাকি').reduce((x,r)=>x+num(r.amount),0))],['এ মাসের মোট',tk(rs.filter(r=>r.month===today().slice(0,7)).reduce((x,r)=>x+num(r.amount),0))]],f:[
 {k:'kind',l:'ধরন',t:'select',o:['বাড়িভাড়া','বিদ্যুৎ','গ্যাস','পানি','ইন্টারনেট','মোবাইল','অন্যান্য'],req:1},{k:'month',l:'মাস',t:'month'},{k:'amount',l:'টাকা',t:'number',m:1,req:1},{k:'reading',l:'মিটার রিডিং'},{k:'paid',l:'অবস্থা',t:'select',o:['বাকি','পরিশোধিত']},{k:'note',l:'নোট',t:'textarea'}]},
{id:'repair',ic:'🔧',t:'মেরামত ও সার্ভিস লগ',d:'ঘর ও যন্ত্রপাতির মেরামত',dates:[{k:'next',l:'পরের সার্ভিস',past:30}],sum:rs=>[['মোট খরচ',tk(rs.reduce((x,r)=>x+num(r.cost),0))]],f:[
 {k:'item',l:'কী মেরামত',req:1},{k:'date',l:'তারিখ',t:'date'},{k:'cost',l:'খরচ',t:'number',m:1},{k:'by',l:'কে করেছে'},{k:'next',l:'পরের সার্ভিস',t:'date'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'vehicle',ic:'🏍',t:'গাড়ি / বাইক',d:'সার্ভিস, তেল, কাগজপত্রের মেয়াদ',dates:[{k:'next',l:'পরের সার্ভিস',past:30},{k:'papers',l:'কাগজের মেয়াদ',past:3650}],f:[
 {k:'vehicle',l:'গাড়ি / বাইকের নাম',req:1},{k:'plate',l:'নম্বর প্লেট'},{k:'odo',l:'কত কিমি চলেছে',t:'number'},{k:'last',l:'শেষ সার্ভিস',t:'date'},{k:'next',l:'পরের সার্ভিস',t:'date'},{k:'papers',l:'কাগজপত্রের মেয়াদ',t:'date'},{k:'fuel',l:'তেল খরচ',t:'number',m:1},{k:'note',l:'নোট',t:'textarea'}]},
{id:'health',ic:'💉',t:'ডাক্তার, টিকা ও রিপোর্ট',d:'অ্যাপয়েন্টমেন্ট, টিকা, পরীক্ষার ছবি',dates:[{k:'date',l:'তারিখ',past:0}],f:[
 {k:'person',l:'কার',req:1},{k:'kind',l:'ধরন',t:'select',o:['ডাক্তারের অ্যাপয়েন্টমেন্ট','টিকা','রিপোর্ট / পরীক্ষা','অন্যান্য']},{k:'title',l:'বিবরণ'},{k:'date',l:'তারিখ',t:'date'},{k:'place',l:'ডাক্তার / জায়গা'},{k:'photo',l:'রিপোর্টের ছবি',t:'image'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'meds',ic:'💊',t:'ওষুধ',d:'কে কোন ওষুধ কখন খাচ্ছে',dates:[{k:'until',l:'ওষুধ শেষ',past:0}],f:[
 {k:'name',l:'ওষুধের নাম',req:1},{k:'person',l:'কার'},{k:'dose',l:'ডোজ (ডাক্তারের লেখা অনুযায়ী)'},{k:'times',l:'কখন খাবে'},{k:'until',l:'কত তারিখ পর্যন্ত',t:'date'},{k:'note',l:'নোট',t:'textarea'}]},
{id:'meal',ic:'🍽',t:'মিল প্ল্যানার',d:'সপ্তাহের খাবারের পরিকল্পনা',f:[
 {k:'menu',l:'কী রান্না',req:1},{k:'day',l:'বার',t:'select',o:DAYS},{k:'meal',l:'বেলা',t:'select',o:['সকাল','দুপুর','বিকেল','রাত']},{k:'note',l:'নোট',t:'textarea'}]},
{id:'shop',ic:'🛒',t:'বাজারের তালিকা',d:'কেনাকাটার তালিকা',check:1,sum:rs=>[['বাকি আনুমানিক খরচ',tk(rs.filter(r=>!r.done).reduce((x,r)=>x+num(r.price),0))]],f:[
 {k:'item',l:'কী কিনবেন',req:1},{k:'qty',l:'পরিমাণ'},{k:'price',l:'আনুমানিক দাম',t:'number',m:1}]},
{id:'habit',ic:'✅',t:'অভ্যাস ট্র্যাকার',d:'ঘুম, ব্যায়াম, নামাজ, পানি—প্রতিদিনের অভ্যাস',habit:1,f:[{k:'name',l:'অভ্যাসের নাম',req:1}]},
{id:'travel',ic:'🧳',t:'ভ্রমণ পরিকল্পনা',d:'গন্তব্য, বাজেট, প্যাকিং তালিকা',dates:[{k:'from',l:'যাত্রা',past:0}],sum:rs=>[['মোট বাজেট',tk(rs.reduce((x,r)=>x+num(r.budget),0))],['মোট খরচ',tk(rs.reduce((x,r)=>x+num(r.spent),0))]],f:[
 {k:'dest',l:'গন্তব্য',req:1},{k:'from',l:'যাত্রার তারিখ',t:'date'},{k:'to',l:'ফেরার তারিখ',t:'date'},{k:'budget',l:'বাজেট',t:'number',m:1},{k:'spent',l:'খরচ হয়েছে',t:'number',m:1},{k:'list',l:'প্যাকিং / পরিকল্পনা',t:'textarea'}]},
{id:'contact',ic:'📒',t:'কন্টাক্ট বই',d:'নাম, ফোন, ঠিকানা',f:[
 {k:'name',l:'নাম',req:1},{k:'phone',l:'ফোন',t:'tel'},{k:'rel',l:'সম্পর্ক / পেশা'},{k:'addr',l:'ঠিকানা'},{k:'note',l:'নোট',t:'textarea'}]}
];
const bySec=id=>SEC.find(s=>s.id===id);

/* ---------- ডেটা ---------- */
function store(){
 if(typeof db==='undefined'||!db)return null;
 const s=db.life86=(db.life86&&typeof db.life86==='object')?db.life86:{};
 if(!s.data||typeof s.data!=='object')s.data={};
 SEC.forEach(x=>{if(!Array.isArray(s.data[x.id]))s.data[x.id]=[]});
 return s;
}
const rowsOf=(id,del)=>store().data[id].filter(r=>!!r.deleted===!!del);

/* ---------- ছবি (IndexedDB, অফলাইনে চলে) ---------- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('life86',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbDo=(mode,fn)=>idb().then(d=>new Promise((res,rej)=>{const tx=d.transaction('img',mode);const q=fn(tx.objectStore('img'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)}));
const imgPut=(id,b)=>idbDo('readwrite',s=>s.put(b,id));
const imgGet=id=>idbDo('readonly',s=>s.get(id));
const imgDel=id=>idbDo('readwrite',s=>s.delete(id)).catch(()=>{});
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);b?res(b):rej(new Error('ছবি তৈরি হয়নি'))},'image/jpeg',.75)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('ছবি পড়া যায়নি'))};im.src=u})}
async function loadImgs(){
 for(const el of document.querySelectorAll('#app .l86 img[data-img]')){
  try{const b=await imgGet(el.dataset.img);if(b)el.src=URL.createObjectURL(b);else el.alt='ছবি পাওয়া যায়নি (এই ডিভাইসে নেই)'}catch(e){}
 }
}

/* ---------- ক্রিপ্টো (লক ও ভল্ট) ---------- */
const C=(typeof crypto!=='undefined'&&crypto.subtle)?crypto.subtle:null;
const b64=a=>{const u=new Uint8Array(a);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function baseKey(p){return C.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits','deriveKey'])}
async function pinHash(pin,salt){const bits=await C.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},await baseKey(pin),256);return b64(bits)}
async function aesKey(pass,salt){return C.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},await baseKey(pass),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}

/* ---------- অবস্থা ---------- */
const L={view:'hub',q:'',edit:null,form:false,active:false,vk:null,vsalt:null,vdata:null,vtimer:null,hq:''};
window.L86=L;
const R=()=>render();

function render(){
 const c=document.getElementById('content');if(!c)return;
 const st=store();
 if(!st){c.innerHTML='<div class="w85 l86"><div class="w85-card">ডেটা লোড হয়নি। পেজ রিফ্রেশ করুন।</div></div>';return}
 let body,title='জীবন-সহায়ক';
 const sec=bySec(L.view);
 if(L.view==='hub')body=vHub(st);
 else if(sec){title=sec.t;body=sec.habit?vHabit(sec):vSection(sec)}
 else if(L.view==='vault'){title='পাসওয়ার্ড ভল্ট';body=vVault()}
 else if(L.view==='info'){title='তথ্যভান্ডার (অফলাইন)';body=vInfo()}
 else if(L.view==='settings'){title='লক, ব্যাকআপ ও অফলাইন';body=vSettings(st)}
 else body=vHub(st);
 c.innerHTML=`<div class="w85 l86"><div class="w85-head"><div><h2>${esc(title)}</h2>${L.view==='hub'?'<p>জীবনের দরকারি সব তথ্য এক জায়গায়, ইন্টারনেট ছাড়াও।</p>':''}</div>${L.view==='hub'?'<button class="secondary" onclick="goBack()">← পিছনে</button>':'<button class="secondary" onclick="L86.go(\'hub\')">← সব বিভাগ</button>'}</div>${body}</div>`;
 loadImgs();
 if(L.view==='vault'&&L.vk)armVaultTimer();
}
L.go=v=>{if(L.view==='vault'&&v!=='vault')lockVault();L.view=v;L.q='';L.edit=null;L.form=false;render();window.scrollTo(0,0)};

/* ---------- হাব ---------- */
function dueList(){
 const out=[],t=today();
 SEC.forEach(sec=>{(sec.dates||[]).forEach(d=>{rowsOf(sec.id).forEach(r=>{
  const v=r[d.k];if(!v||(sec.skip&&sec.skip(r)))return;
  const n=dd(v,t);if(n<=30&&n>=-(d.past??45))out.push({sec,r,d,n});
 })})});
 return out.sort((a,b)=>a.n-b.n);
}
const rtitle=(sec,r)=>r[sec.f[0].k]||'';
function vHub(st){
 const q=L.hq.toLowerCase(),due=dueList().slice(0,12);
 let found='';
 if(q){
  const hits=[];
  SEC.forEach(sec=>rowsOf(sec.id).forEach(r=>{if(JSON.stringify(sec.f.map(f=>f.t==='image'?'':r[f.k])).toLowerCase().includes(q))hits.push({sec,r})}));
  found=`<div class="w85-card"><h3>খোঁজার ফল (${bn(hits.length)})</h3>${hits.slice(0,30).map(({sec,r})=>`<div class="w85-item"><div><b>${esc(rtitle(sec,r))}</b><small>${sec.ic} ${esc(sec.t)}</small></div><button onclick="L86.go('${sec.id}')">খুলুন</button></div>`).join('')||'<p class="w85-muted">কিছু পাওয়া যায়নি।</p>'}</div>`;
 }
 const tile=(id,ic,t,sub)=>`<button class="l86-tile" onclick="L86.go('${id}')"><span class="l86-ic">${ic}</span><b>${esc(t)}</b><small>${esc(sub)}</small></button>`;
 return `<div class="w85-card"><div class="w85-row"><input id="l86hq" value="${esc(L.hq)}" placeholder="সব বিভাগে খুঁজুন (নাম, নম্বর, নোট)" onchange="L86.hsearch(this.value)"><button onclick="L86.hsearch(document.getElementById('l86hq').value)">খুঁজুন</button></div></div>${found}
 <div class="w85-card"><h3>⏰ আসন্ন ও পার হওয়া তারিখ (${bn(due.length)})</h3>${due.map(({sec,r,d,n})=>`<div class="w85-item"><div><b>${esc(rtitle(sec,r))}</b><small>${sec.ic} ${esc(sec.t)} • ${esc(d.l)} ${dateBN(r[d.k])}</small></div><span class="${n<=0?'w85-warn':'w85-badge'}">${n<0?bn(-n)+' দিন আগে':n===0?'আজ':bn(n)+' দিন বাকি'}</span></div>`).join('')||'<p class="w85-muted">আগামী ৩০ দিনে কিছু নেই।</p>'}</div>
 <div class="l86-grid">${SEC.map(s=>tile(s.id,s.ic,s.t,bn(rowsOf(s.id).length)+' টি')).join('')}${tile('vault','🔐','পাসওয়ার্ড ভল্ট','এনক্রিপ্টেড')}${tile('info','📖','তথ্যভান্ডার','প্রাথমিক চিকিৎসা, নম্বর, চেকলিস্ট')}${tile('settings','⚙','লক, ব্যাকআপ, অফলাইন','অ্যাপ লক ও ডেটা ব্যাকআপ')}</div>`;
}
L.hsearch=v=>{L.hq=String(v||'').trim();R()};

/* ---------- সাধারণ বিভাগ ---------- */
function fieldVal(f,v){
 if(v===''||v==null)return '';
 if(f.t==='date')return dateBN(v);
 if(f.t==='month'){const [y,m]=v.split('-');return (MONTHS[Number(m)-1]||'')+' '+bn(y)}
 if(f.m)return tk(v);
 if(f.t==='tel')return `<a href="tel:${esc(String(v).replace(/[^\d+]/g,''))}">${esc(v)}</a>`;
 return esc(v);
}
function badges(sec,r){
 return (sec.dates||[]).map(d=>{const v=r[d.k];if(!v)return '';const n=dd(v,today()),skip=sec.skip&&sec.skip(r);
  const cls=!skip&&n<=30&&n>=-(d.past??45)?(n<=0?'w85-warn':'w85-badge'):'w85-chip';
  return `<span class="${cls}">${esc(d.l)}: ${n<0?bn(-n)+' দিন আগে':n===0?'আজ':bn(n)+' দিন বাকি'}</span>`}).join(' ');
}
function vSection(sec){
 const rows=rowsOf(sec.id),trash=rowsOf(sec.id,1),q=L.q.toLowerCase();
 const list=rows.filter(r=>!q||JSON.stringify(sec.f.map(f=>f.t==='image'?'':r[f.k])).toLowerCase().includes(q)).slice().reverse();
 const ed=L.edit?rows.find(r=>r.id===L.edit):null;
 const sum=sec.sum?sec.sum(rows):[];
 const form=(L.form||ed)?`<div class="w85-card" id="l86form"><h3>${ed?'সম্পাদনা':'নতুন যোগ করুন'}</h3>${sec.f.map(f=>fieldHTML(f,ed?ed[f.k]:(f.t==='month'?today().slice(0,7):''))).join('')}<div class="w85-row"><button class="primary" onclick="L86.save()">সংরক্ষণ</button><button class="secondary" onclick="L86.cancel()">বাতিল</button></div></div>`
  :`<button class="primary w85-full" onclick="L86.add()">＋ নতুন যোগ করুন</button>`;
 return `<p class="w85-muted">${esc(sec.d)}</p>
 ${sum.length?`<div class="w85-stats">${sum.map(x=>`<div class="w85-stat"><small>${esc(x[0])}</small><b>${esc(x[1])}</b></div>`).join('')}</div>`:''}
 ${form}
 <div class="w85-card" style="margin-top:12px"><h3>তালিকা (${bn(list.length)})</h3><div class="w85-row"><input id="l86q" value="${esc(L.q)}" placeholder="এই বিভাগে খুঁজুন" onchange="L86.search(this.value)"></div>
 ${list.map(r=>itemHTML(sec,r)).join('')||'<p class="w85-muted">কিছু নেই।</p>'}</div>
 ${trash.length?`<details class="w85-card"><summary>মুছে ফেলা (${bn(trash.length)})</summary>${trash.map(r=>`<div class="w85-item"><div><b>${esc(rtitle(sec,r))}</b></div><div class="w85-act"><button onclick="L86.restore('${r.id}')">ফিরিয়ে আনুন</button><button onclick="L86.purge('${r.id}')">স্থায়ী মুছুন</button></div></div>`).join('')}</details>`:''}`;
}
function itemHTML(sec,r){
 const sub=sec.f.slice(1).filter(f=>!['textarea','image'].includes(f.t)&&r[f.k]!==''&&r[f.k]!=null).map(f=>`${esc(f.l)}: ${fieldVal(f,r[f.k])}`).join(' • ');
 const notes=sec.f.filter(f=>f.t==='textarea'&&r[f.k]).map(f=>`<br>${esc(r[f.k]).replace(/\n/g,'<br>')}`).join('');
 const imgs=sec.f.filter(f=>f.t==='image'&&r[f.k]).map(f=>`<br><img data-img="${esc(r[f.k])}" class="l86-img" alt="" onclick="L86.zoom(this)">`).join('');
 return `<div class="w85-item"><div>${sec.check?`<label class="w85-check" style="border:0;padding:0"><input type="checkbox" ${r.done?'checked':''} onchange="L86.chk('${r.id}')"> <b${r.done?' style="text-decoration:line-through"':''}>${esc(rtitle(sec,r))}</b></label>`:`<b>${esc(rtitle(sec,r))}</b>`}
 <small>${sub}${sec.calc?'<br><b>'+esc(sec.calc(r))+'</b>':''}${notes}${imgs}</small><div style="margin-top:4px">${badges(sec,r)}</div></div>
 <div class="w85-act">${(sec.act||[]).map(a=>`<button onclick="L86.${a.fn}('${r.id}')">${a.l}</button>`).join('')}<button onclick="L86.editR('${r.id}')" aria-label="সম্পাদনা">✎</button><button onclick="L86.del('${r.id}')" aria-label="মুছুন">🗑</button></div></div>`;
}
function fieldHTML(f,v){
 const id='l86f_'+f.k,val=v==null?'':v;let c;
 if(f.t==='select')c=`<select id="${id}">${f.o.map(o=>`<option${o===val?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
 else if(f.t==='textarea')c=`<textarea id="${id}" rows="3">${esc(val)}</textarea>`;
 else if(f.t==='image')c=`<input type="file" id="${id}" accept="image/*">${val?'<small class="w85-muted">আগের ছবি থাকবে; নতুন বাছলে বদলে যাবে।</small>':''}`;
 else c=`<input id="${id}" type="${f.t||'text'}"${f.t==='number'?' min="0" step="any" inputmode="decimal"':''} value="${esc(val)}">`;
 return `<div class="w85-field"><label>${esc(f.l)}${f.req?' *':''}</label>${c}</div>`;
}
L.search=v=>{L.q=String(v||'').trim();R()};
L.add=()=>{L.form=true;L.edit=null;R();const f=document.getElementById('l86form');if(f)f.scrollIntoView({behavior:'smooth'})};
L.cancel=()=>{L.form=false;L.edit=null;R()};
L.editR=id=>{L.edit=id;L.form=true;R();const f=document.getElementById('l86form');if(f)f.scrollIntoView({behavior:'smooth'})};
L.save=async()=>{
 const sec=bySec(L.view),rows=store().data[sec.id],old=L.edit?rows.find(x=>x.id===L.edit):null,vals={};let files={};
 for(const f of sec.f){
  const el=document.getElementById('l86f_'+f.k);if(!el)continue;
  if(f.t==='image'){if(el.files&&el.files[0])files[f.k]=el.files[0];continue}
  const v=el.value.trim();
  if(f.req&&!v)return alert(f.l+' দিন।');
  if(f.t==='number'&&v!==''&&!(Number(v)>=0))return alert(f.l+' সঠিক সংখ্যা দিন।');
  vals[f.k]=v;
 }
 const rec=old||{id:uid('r'),deleted:false,createdAt:new Date().toISOString()};
 for(const k in files){
  try{const b=await shrink(files[k]),iid=uid('img');await imgPut(iid,b);if(rec[k])imgDel(rec[k]);rec[k]=iid}
  catch(e){return alert('ছবি সেভ হয়নি: '+(e&&e.message||'অজানা ত্রুটি')+'। ছবি ছাড়া সেভ করতে ছবির ঘর খালি রাখুন।')}
 }
 Object.assign(rec,vals);
 if(old)rec.editedAt=new Date().toISOString();else rows.push(rec);
 L.form=false;L.edit=null;sv();R();
};
const findR=id=>{const sec=bySec(L.view);return sec&&store().data[sec.id].find(x=>x.id===id)};
L.chk=id=>{const r=findR(id);if(r){r.done=!r.done;sv();R()}};
L.del=id=>{if(!confirm('মুছবেন? পরে "মুছে ফেলা" থেকে ফিরিয়ে আনা যাবে।'))return;const r=findR(id);if(r){r.deleted=true;sv();R()}};
L.restore=id=>{const r=findR(id);if(r){r.deleted=false;sv();R()}};
L.purge=id=>{if(!confirm('স্থায়ীভাবে মুছবেন? ছবিসহ আর ফিরবে না।'))return;const sec=bySec(L.view),s=store();const r=s.data[sec.id].find(x=>x.id===id);if(r)sec.f.filter(f=>f.t==='image'&&r[f.k]).forEach(f=>imgDel(r[f.k]));s.data[sec.id]=s.data[sec.id].filter(x=>x.id!==id);sv();R()};
L.zoom=el=>{if(!el.src)return;const o=document.createElement('div');o.className='l86-zoom';o.innerHTML='<img alt="">';o.firstChild.src=el.src;o.onclick=()=>o.remove();document.body.appendChild(o)};
function printHTML(html){
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);
 f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
 setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){alert('প্রিন্ট খোলা যায়নি।')}setTimeout(()=>f.remove(),2000)},300);
}
L.bill=id=>{
 const r=findR(id);if(!r)return;const left=Math.max(0,num(r.amount)-num(r.received));
 printHTML(`<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>বিল</title><style>body{font-family:system-ui,'Noto Sans Bengali',sans-serif;padding:32px;color:#111;max-width:640px;margin:auto}h1{font-size:22px}table{border-collapse:collapse;width:100%;margin-top:14px}td{border:1px solid #bbb;padding:9px 11px}td:first-child{background:#f1f1f1;width:38%}</style></head><body><h1>বিল / ইনভয়েস</h1><table><tr><td>ক্লায়েন্ট</td><td>${esc(r.client)}</td></tr><tr><td>কাজের বিবরণ</td><td>${esc(r.work)}</td></tr><tr><td>কাজের তারিখ</td><td>${dateBN(r.date)||'—'}</td></tr><tr><td>মোট টাকা</td><td>${tk(r.amount)}</td></tr><tr><td>পরিশোধিত</td><td>${tk(r.received)}</td></tr><tr><td><b>বাকি</b></td><td><b>${tk(left)}</b></td></tr><tr><td>পরিশোধের তারিখ</td><td>${dateBN(r.due)||'—'}</td></tr></table></body></html>`);
};

/* ---------- অভ্যাস ---------- */
function streakOf(r){const d=r.done||{};let t=today(),n=0;if(!d[t])t=addDays(t,-1);while(d[t]){n++;t=addDays(t,-1)}return n}
function vHabit(sec){
 const rows=rowsOf('habit'),t=today();
 return `<p class="w85-muted">${esc(sec.d)}</p><div class="w85-card"><div class="w85-row"><input id="l86hn" placeholder="নতুন অভ্যাস, যেমন: ৮ গ্লাস পানি"><button class="primary" onclick="L86.addHabit()">যোগ</button></div></div>
 ${rows.map(r=>{const d=r.done||{},dots=[6,5,4,3,2,1,0].map(i=>{const x=addDays(t,-i);return `<i class="l86-dot${d[x]?' on':''}" title="${dateBN(x)}"></i>`}).join('');
  return `<div class="w85-card"><div class="w85-row"><b>${esc(r.name)}</b><span class="w85-badge">${bn(streakOf(r))} দিনের ধারা</span></div><div class="l86-dots">${dots}</div><div class="w85-row"><button class="${d[t]?'on':''}" onclick="L86.tick('${r.id}')">${d[t]?'✓ আজ করেছি':'আজ করেছি'}</button><button onclick="L86.delHabit('${r.id}')" aria-label="মুছুন">🗑</button></div></div>`}).join('')||'<p class="w85-muted">এখনো কোনো অভ্যাস নেই।</p>'}`;
}
L.addHabit=()=>{const n=document.getElementById('l86hn').value.trim();if(!n)return alert('অভ্যাসের নাম দিন।');store().data.habit.push({id:uid('h'),name:n,done:{},deleted:false});sv();R()};
L.tick=id=>{const r=store().data.habit.find(x=>x.id===id);if(r){r.done=r.done||{};if(r.done[today()])delete r.done[today()];else r.done[today()]=true;sv();R()}};
L.delHabit=id=>{if(!confirm('এই অভ্যাস মুছবেন? পুরো ইতিহাস যাবে।'))return;const s=store();s.data.habit=s.data.habit.filter(x=>x.id!==id);sv();R()};

/* ---------- পাসওয়ার্ড ভল্ট (AES-GCM, পাসফ্রেজ শুধু মেমরিতে) ---------- */
function lockVault(){L.vk=null;L.vdata=null;clearTimeout(L.vtimer)}
function armVaultTimer(){clearTimeout(L.vtimer);L.vtimer=setTimeout(()=>{lockVault();if(L.view==='vault')R()},5*60*1000)}
async function vSave(){
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await C.encrypt({name:'AES-GCM',iv},L.vk,new TextEncoder().encode(JSON.stringify(L.vdata)));
 const s=store();s.vault={v:1,salt:b64(L.vsalt),iv:b64(iv),ct:b64(ct)};sv();
}
function vVault(){
 if(!C)return `<div class="w85-card"><b>এনক্রিপশন এই ব্রাউজারে চালু নেই।</b><p class="w85-muted">পাসওয়ার্ড ভল্টের জন্য https:// ঠিকানা বা সুরক্ষিত পরিবেশ দরকার। হোস্টিং করা লিংকে খুললে কাজ করবে। নিরাপত্তার জন্য পাসওয়ার্ড সাধারণ টেক্সটে রাখা হয় না।</p></div>`;
 const v=store().vault;
 if(!v)return `<div class="w85-card"><h3>ভল্ট চালু করুন</h3><p class="w85-muted">একটা মাস্টার পাসফ্রেজ ঠিক করুন। সব পাসওয়ার্ড এটা দিয়ে এনক্রিপ্ট হয়ে এই ডিভাইসে থাকবে।</p><div class="w85-field"><label>পাসফ্রেজ (কমপক্ষে ৮ অক্ষর)</label><input type="password" id="l86p1" autocomplete="new-password"></div><div class="w85-field"><label>আবার লিখুন</label><input type="password" id="l86p2" autocomplete="new-password"></div><p class="w85-warn" style="display:block;border-radius:10px;padding:8px 10px">সতর্কতা: পাসফ্রেজ ভুলে গেলে ভল্টের তথ্য কেউ, এমনকি আমরাও, ফিরিয়ে দিতে পারবে না।</p><button class="primary w85-full" style="margin-top:10px" onclick="L86.vSetup()">ভল্ট তৈরি করুন</button></div>`;
 if(!L.vk)return `<div class="w85-card"><h3>ভল্ট বন্ধ আছে</h3><div class="w85-field"><label>মাস্টার পাসফ্রেজ</label><input type="password" id="l86p1" autocomplete="current-password" onkeydown="if(event.key==='Enter')L86.vOpen()"></div><button class="primary w85-full" onclick="L86.vOpen()">খুলুন</button></div>`;
 return `<div class="w85-row"><span class="w85-badge">🔓 খোলা (৫ মিনিট পর নিজে বন্ধ হবে)</span><button onclick="L86.vLock()">🔒 বন্ধ করুন</button></div>
 <div class="w85-card"><h3>নতুন এন্ট্রি</h3><div class="w85-field"><label>সাইট / অ্যাপ</label><input id="l86vs"></div><div class="w85-field"><label>ইউজারনেম</label><input id="l86vu" autocomplete="off"></div><div class="w85-field"><label>পাসওয়ার্ড</label><div class="w85-row"><input id="l86vp" autocomplete="off"><button onclick="L86.vGen()">শক্ত পাসওয়ার্ড বানান</button></div></div><div class="w85-field"><label>নোট</label><input id="l86vn"></div><button class="primary" onclick="L86.vAdd()">সংরক্ষণ</button></div>
 <div class="w85-card"><h3>সংরক্ষিত (${bn(L.vdata.length)})</h3>${L.vdata.map((e,i)=>`<div class="w85-item"><div><b>${esc(e.site)}</b><small>${esc(e.user||'—')}<br><span id="l86pw${i}">••••••••</span>${e.note?'<br>'+esc(e.note):''}</small></div><div class="w85-act"><button onclick="L86.vShow(${i})">👁</button><button onclick="L86.vCopy(${i})">কপি</button><button onclick="L86.vDel(${i})" aria-label="মুছুন">🗑</button></div></div>`).join('')||'<p class="w85-muted">কিছু নেই।</p>'}</div>`;
}
L.vSetup=async()=>{
 const a=document.getElementById('l86p1').value,b=document.getElementById('l86p2').value;
 if(a.length<8)return alert('পাসফ্রেজ কমপক্ষে ৮ অক্ষর হতে হবে।');
 if(a!==b)return alert('দুইবার একই পাসফ্রেজ লিখুন।');
 try{L.vsalt=crypto.getRandomValues(new Uint8Array(16));L.vk=await aesKey(a,L.vsalt);L.vdata=[];await vSave();R()}catch(e){lockVault();alert('ভল্ট তৈরি হয়নি।')}
};
L.vOpen=async()=>{
 const p=document.getElementById('l86p1').value,v=store().vault;if(!p||!v)return;
 try{const salt=unb64(v.salt),key=await aesKey(p,salt),pt=await C.decrypt({name:'AES-GCM',iv:unb64(v.iv)},key,unb64(v.ct));const data=JSON.parse(new TextDecoder().decode(pt));if(!Array.isArray(data))throw 0;L.vsalt=salt;L.vk=key;L.vdata=data;R()}
 catch(e){alert('পাসফ্রেজ ভুল।')}
};
L.vLock=()=>{lockVault();R()};
L.vAdd=async()=>{
 const g=id=>document.getElementById(id).value.trim();if(!g('l86vs')||!g('l86vp'))return alert('সাইট ও পাসওয়ার্ড দিন।');
 L.vdata.push({site:g('l86vs'),user:g('l86vu'),pass:document.getElementById('l86vp').value,note:g('l86vn')});
 try{await vSave();R()}catch(e){L.vdata.pop();alert('সেভ হয়নি।')}
};
L.vDel=async i=>{if(!confirm('এই এন্ট্রি মুছবেন?'))return;const [x]=L.vdata.splice(i,1);try{await vSave();R()}catch(e){L.vdata.splice(i,0,x);alert('মোছা যায়নি।')}};
L.vShow=i=>{const el=document.getElementById('l86pw'+i);if(!el)return;el.textContent=el.dataset.on?'••••••••':L.vdata[i].pass;if(el.dataset.on)delete el.dataset.on;else el.dataset.on='1';armVaultTimer()};
L.vCopy=async i=>{try{await navigator.clipboard.writeText(L.vdata[i].pass);alert('কপি হয়েছে।')}catch(e){alert('কপি করা যায়নি; 👁 চেপে দেখে নিন।')}armVaultTimer()};
L.vGen=()=>{const ch='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*',u=crypto.getRandomValues(new Uint32Array(16));document.getElementById('l86vp').value=Array.from(u,x=>ch[x%ch.length]).join('')};

/* ---------- তথ্যভান্ডার (পুরোটাই অফলাইনে) ---------- */
const INFO=[
{t:'🚨 জরুরি নম্বর (বাংলাদেশ)',h:'<ul><li><b>৯৯৯</b> — জাতীয় জরুরি সেবা (পুলিশ, ফায়ার, অ্যাম্বুলেন্স)</li><li><b>১৬২৬৩</b> — স্বাস্থ্য বাতায়ন (স্বাস্থ্য পরামর্শ)</li><li><b>১০৯</b> — নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন</li><li><b>১০৯৮</b> — শিশু হেল্পলাইন</li><li><b>৩৩৩</b> — জাতীয় তথ্য সেবা</li></ul><p>নম্বর বদলাতে পারে, তাই মাঝে মাঝে যাচাই করে নিন। নিজের পরিবারের জরুরি নম্বর "জরুরি তথ্য কার্ড"-এ রাখুন।</p>'},
{t:'❤️ হঠাৎ অচেতন / সিপিআর',h:'<ol><li>নিজে নিরাপদ কি না দেখুন। ডাকুন ও কাঁধে চাপ দিয়ে সাড়া দেখুন।</li><li>সাড়া না দিলে ও স্বাভাবিক শ্বাস না থাকলে <b>৯৯৯</b>-এ কল করুন বা কাউকে করতে বলুন।</li><li>বুকের মাঝখানে দুই হাত রেখে জোরে ও দ্রুত চাপ দিন (প্রতি মিনিটে প্রায় ১০০–১২০ বার, প্রায় ৫–৬ সেমি গভীর)।</li><li>প্রশিক্ষণ না থাকলে শুধু বুকে চাপ দিয়ে যান, সাহায্য আসা বা রোগী নড়ে ওঠা পর্যন্ত।</li></ol>'},
{t:'🍽 গলায় খাবার আটকানো (প্রাপ্তবয়স্ক)',h:'<ol><li>কাশতে পারলে কাশতে উৎসাহ দিন।</li><li>কাশতে বা কথা বলতে না পারলে সাহায্য ডাকুন এবং কাঁধের মাঝখানে হাতের তালুর গোড়া দিয়ে ৫ বার জোরে আঘাত করুন।</li><li>কাজ না হলে পেছন থেকে ধরে পেটের উপরের অংশে ৫ বার ভেতরে-উপরে চাপ দিন।</li><li>অচেতন হয়ে গেলে ৯৯৯ ও সিপিআর।</li></ol><p>এক বছরের কম শিশুর জন্য এ পদ্ধতি নয়। দ্রুত জরুরি সাহায্য নিন।</p>'},
{t:'🔥 পোড়া',h:'<ul><li>পোড়া জায়গা ১০–২০ মিনিট ঠান্ডা (বরফ নয়) চলমান পানির নিচে রাখুন।</li><li>আংটি, ঘড়ি বা আঁটসাঁট কাপড় ফুলে ওঠার আগে আলগা করুন।</li><li>ফোসকা ফাটাবেন না। মাখন, তেল বা টুথপেস্ট দেবেন না।</li><li>বড় পোড়া, মুখ-হাত-পায়ের পোড়া, শিশু বা বৃদ্ধের পোড়া হলে ডাক্তারের কাছে যান।</li></ul>'},
{t:'🩸 রক্তক্ষরণ',h:'<ul><li>পরিষ্কার কাপড় দিয়ে ক্ষতস্থানে সরাসরি জোরে চেপে ধরুন।</li><li>কাপড় ভিজে গেলে সরাবেন না, ওপরে আরেকটা দিন।</li><li>সম্ভব হলে আহত অংশ হৃদপিণ্ডের ওপরে তুলে রাখুন।</li><li>রক্ত না থামলে বা অনেক বেশি হলে জরুরি সাহায্য নিন।</li></ul>'},
{t:'🐍 সাপে কামড়',h:'<ul><li>শান্ত থাকুন, আক্রান্ত অঙ্গ কম নাড়ান এবং আংটি-ঘড়ি খুলুন।</li><li>কেটে, মুখ দিয়ে চুষে বা শক্ত বাঁধন দিয়ে চিকিৎসা করবেন না।</li><li>যত দ্রুত সম্ভব হাসপাতালে নিন। সাপ ধরতে যাবেন না।</li></ul>'},
{t:'⚡ বৈদ্যুতিক শক',h:'<ul><li>আগে মেইন সুইচ বন্ধ করুন।</li><li>না পারলে শুকনো কাঠ বা প্লাস্টিক দিয়ে মানুষটিকে সরান। খালি হাতে ছোঁবেন না।</li><li>শ্বাস না থাকলে ৯৯৯ ও সিপিআর।</li></ul>'},
{t:'🌡 জ্বর',h:'<ul><li>পর্যাপ্ত পানি পান ও বিশ্রাম।</li><li>ওষুধের ডোজ বয়স ও ওজনের ওপর নির্ভর করে। প্যাকেটের নির্দেশ দেখুন বা ডাক্তার/ফার্মাসিস্টকে জিজ্ঞেস করুন।</li><li>তিন মাসের কম শিশুর জ্বর, খিঁচুনি, ঘাড় শক্ত, শ্বাসকষ্ট বা তিন দিনের বেশি জ্বর হলে দ্রুত ডাক্তার দেখান।</li></ul>'},
{t:'💊 ওষুধ ব্যবহারের নিরাপত্তা',h:'<ul><li>ডাক্তারের পরামর্শ ছাড়া অ্যান্টিবায়োটিক খাবেন না এবং কোর্স মাঝপথে ছাড়বেন না।</li><li>মেয়াদের তারিখ দেখে নিন।</li><li>ওষুধ শিশুদের নাগালের বাইরে রাখুন।</li><li>অ্যালার্জি থাকলে ডাক্তার ও ফার্মাসিস্টকে আগে জানান।</li></ul><p>এই বিভাগের সব তথ্য সাধারণ নির্দেশনা, চিকিৎসকের বিকল্প নয়।</p>'},
{t:'📑 কাগজপত্র গুছিয়ে রাখার চেকলিস্ট',h:'<ul><li>NID, জন্মনিবন্ধন, পাসপোর্ট ও লাইসেন্সের ফটোকপি ও ছবি রাখুন।</li><li>প্রতিটার মেয়াদ "ডকুমেন্ট ভল্ট"-এ তুলুন, যাতে আগে থেকে রিমাইন্ডার পান।</li><li>ভ্রমণের আগে পাসপোর্টের মেয়াদ দেখুন। অনেক দেশ নির্দিষ্ট মেয়াদ বাকি থাকার শর্ত দেয়, নিয়ম দেশভেদে আলাদা, তাই দূতাবাস থেকে যাচাই করুন।</li><li>মূল কাগজ এক জায়গায় আর কপি অন্য জায়গায় রাখুন।</li></ul>'},
{t:'💰 পারিবারিক বাজেটের সহজ নিয়ম',h:'<ul><li>সাধারণ একটা নিয়ম ৫০/৩০/২০: আয়ের প্রায় ৫০% প্রয়োজনে, ৩০% চাহিদায়, ২০% সঞ্চয় ও ঋণ শোধে। নিজের অবস্থা অনুযায়ী বদলে নিন।</li><li>জরুরি তহবিল হিসেবে কয়েক মাসের খরচ আলাদা রাখার চেষ্টা করুন।</li><li>ঋণের তালিকা করে আগে বেশি সুদের ঋণ শোধ করুন।</li></ul>'},
{t:'🏍 গাড়ি / বাইকের নিয়মিত পরীক্ষা',h:'<ul><li>ইঞ্জিন অয়েল ও ফিল্টার</li><li>ব্রেক ও টায়ারের বাতাস</li><li>ব্যাটারি ও লাইট</li><li>চেইন বা বেল্ট</li><li>কাগজপত্রের মেয়াদ (ভল্টে তুলে রাখুন)</li></ul><p>সার্ভিসের সময়সূচি গাড়ির ম্যানুয়াল অনুযায়ী মানুন।</p>'},
{t:'🎒 ভ্রমণের প্যাকিং চেকলিস্ট',h:'<ul><li>পরিচয়পত্র, টিকিট, টাকা-কার্ড</li><li>ফোন, চার্জার, পাওয়ার ব্যাংক</li><li>নিয়মিত ওষুধ ও প্রাথমিক চিকিৎসার বাক্স</li><li>আবহাওয়া অনুযায়ী কাপড়</li><li>জরুরি যোগাযোগের নম্বর</li></ul>'},
{t:'🎬 শুটের আগে যন্ত্রপাতি মনে করিয়ে দেওয়ার তালিকা',h:'<p>"কাজ ও শেখা → প্রজেক্ট" ট্যাবে যন্ত্রপাতির চেকলিস্ট আছে। ক্যামেরা, লেন্স, চার্জ দেওয়া ব্যাটারি, মেমোরি কার্ড, মাইক, ট্রাইপড ও হার্ড ড্রাইভ বেরোনোর আগে মিলিয়ে নিন।</p>'}
];
function vInfo(){
 const q=L.q.toLowerCase(),list=INFO.filter(x=>!q||(x.t+x.h).toLowerCase().includes(q));
 return `<p class="w85-muted">এই তথ্যগুলো অ্যাপের ভেতরেই আছে, ইন্টারনেট লাগে না। এগুলো সাধারণ নির্দেশনা, বিশেষজ্ঞ পরামর্শের বিকল্প নয়।</p><div class="w85-card"><div class="w85-row"><input id="l86q" value="${esc(L.q)}" placeholder="তথ্য খুঁজুন" onchange="L86.search(this.value)"></div></div>${list.map(x=>`<details class="w85-card"><summary>${x.t}</summary><div class="l86-info">${x.h}</div></details>`).join('')||'<p class="w85-muted">কিছু পাওয়া যায়নি।</p>'}`;
}

/* ---------- সেটিংস: লক, ব্যাকআপ, অফলাইন ---------- */
function vSettings(st){
 const lk=st.lock&&st.lock.on;
 return `<div class="w85-card"><h3>🔒 অ্যাপ লক (PIN)</h3>${!C?'<p class="w85-muted">এই ব্রাউজারে লক চালু করা যাবে না (https:// দরকার)।</p>':lk?`<p>লক চালু আছে। অ্যাপ বন্ধ বা ${bn(st.lock.min||5)} মিনিট ব্যবহার না করলে আবার PIN চাইবে।</p><div class="w85-field"><label>বর্তমান PIN</label><input type="password" id="l86cp" inputmode="numeric" autocomplete="off"></div><button onclick="L86.lockOff()">লক বন্ধ করুন</button>`:`<div class="w85-field"><label>নতুন PIN (৪–৮ সংখ্যা)</label><input type="password" id="l86np" inputmode="numeric" autocomplete="off"></div><div class="w85-field"><label>আবার লিখুন</label><input type="password" id="l86np2" inputmode="numeric" autocomplete="off"></div><button class="primary" onclick="L86.lockOn()">লক চালু করুন</button>`}
 <p class="w85-muted">সতর্কতা: PIN ভুলে গেলে ফিরে পাওয়ার উপায় নেই। আগে ব্যাকআপ নিয়ে রাখুন। এটা অন্যের হাতে ফোন গেলে চোখের আড়াল করার ব্যবস্থা; ডেটা ডিভাইসে এনক্রিপ্ট করা থাকে না (শুধু পাসওয়ার্ড ভল্ট এনক্রিপ্টেড)।</p></div>
 <div class="w85-card"><h3>💾 ব্যাকআপ ও পুনরুদ্ধার</h3><p class="w85-muted">এই বিভাগগুলোর সব তথ্য ও ছবি একটা ফাইলে নামবে। ছবি শুধু এই ডিভাইসে থাকে, তাই নিয়মিত ব্যাকআপ নিন।</p><div class="w85-row"><button class="primary" onclick="L86.exportAll()">⬇ ব্যাকআপ নিন</button><label class="w85-btn">⬆ পুনরুদ্ধার<input type="file" accept="application/json" hidden onchange="L86.importAll(this.files[0])"></label></div></div>
 <div class="w85-card"><h3>📶 অফলাইন অবস্থা</h3><p id="l86off" class="w85-muted">যাচাই হচ্ছে…</p><p class="w85-muted">অফলাইনে চালাতে অ্যাপটা একবার ইন্টারনেটে খুলে রাখুন। এরপর ইন্টারনেট ছাড়াই খুলবে এবং ডেটা সংরক্ষণ হবে। ক্লাউড সিঙ্ক ও গুগল ড্রাইভ ব্যাকআপ শুধু ইন্টারনেট থাকলে কাজ করে।</p></div>`;
}
async function offlineCheck(){
 const el=document.getElementById('l86off');if(!el||el.dataset.done)return;el.dataset.done='1';
 const online=navigator.onLine?'এখন ইন্টারনেট আছে।':'এখন ইন্টারনেট নেই।';
 let ready='';
 try{if(!('serviceWorker' in navigator)||!window.caches)ready='এই ব্রাউজার বা খোলার ধরনে (যেমন ফাইল থেকে সরাসরি) অফলাইন ক্যাশ চলবে না; হোস্ট করা https লিংকে খুলুন।';else{const ks=await caches.keys();ready=ks.some(k=>k.startsWith('amader-poribar-'))?'✓ অ্যাপের ফাইল অফলাইনের জন্য সংরক্ষিত আছে।':'এখনো অফলাইন ক্যাশ তৈরি হয়নি। একবার ইন্টারনেটে খুলে কিছুক্ষণ অপেক্ষা করুন।'}}catch(e){ready='অফলাইন অবস্থা যাচাই করা যায়নি।'}
 el.textContent=online+' '+ready;
}
L.exportAll=async()=>{
 try{
  const s=store(),imgs={},ids=[];
  Object.values(s.data).forEach(rs=>rs.forEach(r=>{for(const k in r)if(typeof r[k]==='string'&&r[k].startsWith('img_'))ids.push(r[k])}));
  for(const id of ids){const b=await imgGet(id);if(b)imgs[id]=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(b)})}
  const blob=new Blob([JSON.stringify({app:'amader-poribar-life86',version:1,exportedAt:new Date().toISOString(),life86:s,images:imgs})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jibon-sohayok-backup-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
 }catch(e){alert('ব্যাকআপ তৈরি হয়নি।')}
};
L.importAll=async f=>{
 if(!f)return;
 try{
  const j=JSON.parse(await f.text());
  if(!j||j.app!=='amader-poribar-life86'||!j.life86||typeof j.life86.data!=='object')return alert('এটা সঠিক ব্যাকআপ ফাইল নয়।');
  if(!confirm('বর্তমান এই বিভাগগুলোর তথ্য ব্যাকআপের তথ্য দিয়ে বদলে যাবে। এগিয়ে যাবেন?'))return;
  for(const id in (j.images||{})){if(!/^img_[a-z0-9]+$/i.test(id))continue;const b=await (await fetch(j.images[id])).blob();await imgPut(id,b)}
  db.life86=j.life86;store();sv();alert('পুনরুদ্ধার হয়েছে।');R();
 }catch(e){alert('ফাইল পড়া যায়নি।')}
};
async function lockSet(pin){const salt=crypto.getRandomValues(new Uint8Array(16));return {on:true,salt:b64(salt),hash:await pinHash(pin,salt),min:5}}
L.lockOn=async()=>{
 const a=document.getElementById('l86np').value,b=document.getElementById('l86np2').value;
 if(!/^\d{4,8}$/.test(a))return alert('PIN ৪ থেকে ৮টি সংখ্যা হতে হবে।');
 if(a!==b)return alert('দুইবার একই PIN লিখুন।');
 try{store().lock=await lockSet(a);sv();alert('লক চালু হয়েছে।');R()}catch(e){alert('লক চালু হয়নি।')}
};
L.lockOff=async()=>{
 const p=document.getElementById('l86cp').value,k=store().lock;
 try{if(await pinHash(p,unb64(k.salt))!==k.hash)return alert('PIN ভুল।');k.on=false;sv();R()}catch(e){alert('বন্ধ করা যায়নি।')}
};

/* ---------- লক স্ক্রিন ---------- */
let fails=0,blockedUntil=0,hiddenAt=0;
function showLock(){
 const s=store();if(!s||!s.lock||!s.lock.on||!C||document.getElementById('l86lock'))return;
 const o=document.createElement('div');o.id='l86lock';o.className='l86-lock';
 o.innerHTML='<div class="l86-lockbox"><div style="font-size:40px">🔒</div><h2>আমাদের পরিবার</h2><p>PIN দিন</p><input id="l86pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN"><button id="l86go">খুলুন</button><p id="l86lerr" role="alert"></p></div>';
 document.body.appendChild(o);
 const inp=o.querySelector('#l86pin'),err=o.querySelector('#l86lerr');
 const tryIt=async()=>{
  if(Date.now()<blockedUntil){err.textContent=bn(Math.ceil((blockedUntil-Date.now())/1000))+' সেকেন্ড পরে চেষ্টা করুন।';return}
  try{
   const k=store().lock;
   if(await pinHash(inp.value,unb64(k.salt))===k.hash){fails=0;o.remove()}
   else{fails++;inp.value='';if(fails>=5){blockedUntil=Date.now()+30000;fails=0;err.textContent='৫ বার ভুল। ৩০ সেকেন্ড অপেক্ষা করুন।'}else err.textContent='PIN ভুল।'}
  }catch(e){err.textContent='যাচাই করা যায়নি।'}
 };
 o.querySelector('#l86go').onclick=tryIt;inp.addEventListener('keydown',e=>{if(e.key==='Enter')tryIt()});setTimeout(()=>inp.focus(),50);
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();if(L.vk&&L.view==='vault'){}}
 else{const s=store();if(s&&s.lock&&s.lock.on&&hiddenAt&&Date.now()-hiddenAt>(s.lock.min||5)*60000)showLock();hiddenAt=0}
});

/* ---------- অ্যাপে যুক্ত করা ---------- */
function ensureNav(){
 const nav=document.querySelector('#app .nav');if(!nav||document.getElementById('n-life86'))return;
 const b=document.createElement('button');b.type='button';b.className='navItem57'+(L.active?' active':'');b.id='n-life86';b.title='জীবন-সহায়ক';
 b.innerHTML='<span class="navItemIcon57">🗂</span><b>জীবন-সহায়ক</b>';b.onclick=()=>window.show('life86');
 const ref=document.getElementById('n-work85')||document.getElementById('n-tasks')||document.getElementById('n-calendar');
 if(ref&&ref.parentNode)ref.parentNode.insertBefore(b,ref.nextSibling);else nav.appendChild(b);
}
function hook(){
 if(typeof window.show!=='function'||!document.getElementById('content')||!document.getElementById('app')){setTimeout(hook,250);return}
 if(window.show.__l86)return;
 const old=window.show;
 const wrapped=function(page,fromHistory){
  if(page==='life86'){
   old.call(this,'home',true);
   if(L.view==='vault')lockVault();
   L.view='hub';L.q='';L.hq='';L.edit=null;L.form=false;render();
   L.active=true;
   document.querySelectorAll('#app .nav .navItem57').forEach(x=>x.classList.toggle('active',x.id==='n-life86'));
   if(!fromHistory){try{history.pushState({page:'life86'},'','#life86')}catch(e){}}
   try{document.getElementById('app').classList.remove('mobileNavOpen');document.body.classList.remove('ui56DrawerOpen');document.body.style.overflow=''}catch(e){}
   return;
  }
  L.active=false;lockVault();
  const nb=document.getElementById('n-life86');if(nb)nb.classList.remove('active');
  return old.apply(this,arguments);
 };
 wrapped.__l86=true;window.show=wrapped;
 let q=false;new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;ensureNav();if(L.view==='settings')offlineCheck()})}).observe(document.getElementById('app'),{childList:true,subtree:true});
 ensureNav();
}
function boot(){showLock();hook()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.L86_render=render;
})();
