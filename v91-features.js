/* v91 — নতুন স্বাস্থ্য ও পরিবার সুবিধা (Version 91.0.0)
   শিশুর টিকা ট্র্যাকার (বাংলাদেশ EPI), ওজন-উচ্চতার গ্রোথ চার্ট (WHO),
   রক্তচাপ ও সুগারের রেকর্ড (গ্রাফসহ), ওষুধের রিমাইন্ডার,
   অ্যাপয়েন্টমেন্ট ও প্রেসক্রিপশনের ছবি, জরুরি তথ্য কার্ডের লিংক,
   কাগজের মেয়াদ সতর্কতা। সব ডেটা localStorage-এ (db.v91)।
   পুরোনো সংরক্ষিত ডেটা মোছে না — initV91() শুধু না-থাকা সংগ্রহ যোগ করে। */
(function(){
'use strict';
/* ---------- ছোট সহায়ক ---------- */
const bn=n=>Number(n||0).toLocaleString('bn-BD');
const esc=s=>String(s??'').replace(/[&<>\"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const today=()=>new Date().toISOString().slice(0,10);
const uid=p=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dateBN=s=>{if(!s)return '';const p=String(s).split('-');return p.length===3?bn(+p[2])+'/'+bn(+p[1])+'/'+bn(+p[0]):String(s)};
const addDays=(s,n)=>{const[y,m,d]=String(s).split('-').map(Number);const t=new Date(y,m-1,d+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const addMonths=(s,n)=>{const[y,m,d]=String(s).split('-').map(Number);const t=new Date(y,m-1+n,d);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const diffDays=(a,b)=>Math.round((new Date(a+'T00:00:00')-new Date(b+'T00:00:00'))/864e5);
const num=v=>Number(v)||0;
const ageMonths=(birth,on)=>Math.max(0,(new Date(on||today())-new Date(birth))/864e5/30.4375);

/* ---------- সংরক্ষণ (migration-safe) ---------- */
function initV91(){
 if(typeof db==='undefined'||!db)return;
 db.v91=db.v91||{};const d=db.v91;
 d.vax=Array.isArray(d.vax)?d.vax:[];
 d.appts=Array.isArray(d.appts)?d.appts:[];
 d.meds=Array.isArray(d.meds)?d.meds:[];
 d.sugar=Array.isArray(d.sugar)?d.sugar:[];
 d.zakatRates=d.zakatRates&&typeof d.zakatRates==='object'?d.zakatRates:{};
}

/* ---------- V39 রিমাইন্ডার হুক ---------- */
function addReminder(title,cat,date,time,repeat){
 initV91();
 db.v39=db.v39||{};db.v39.reminders=db.v39.reminders||[];
 const r={id:uid('r91'),title,cat,date,time,repeat:repeat||'none'};
 db.v39.reminders.push(r);save();
 try{if(window.V39&&V39.scan)V39.scan()}catch(e){}
 return r.id;
}
function delReminder(id){
 if(!db.v39||!Array.isArray(db.v39.reminders))return;
 db.v39.reminders=db.v39.reminders.filter(x=>x.id!==id);save();
}

/* ---------- ছবি ছোট করা (প্রোফাইল ছবির মতো: সর্বোচ্চ ৬৪০px, JPEG 0.82) ---------- */
function compressImage(file,cb){
 if(!file)return cb('');
 if(!file.type||!file.type.startsWith('image/')){alert('ছবির ফাইল নির্বাচন করুন।');return cb('')}
 if(file.size>12*1024*1024){alert('ছবিটি ১২ MB-এর কম হতে হবে।');return cb('')}
 const r=new FileReader();
 r.onload=()=>{const img=new Image();
  img.onload=()=>{try{const max=640,scale=Math.min(1,max/Math.max(img.width,img.height));
   const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
   cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.82))}
  catch(e){alert('ছবিটি সংরক্ষণ করা যায়নি।');cb('')}};
  img.onerror=()=>{alert('ছবিটি পড়া যায়নি।');cb('')};
  img.src=r.result};
 r.onerror=()=>{alert('ছবি পড়তে সমস্যা হয়েছে।');cb('')};
 r.readAsDataURL(file);
}

/* ---------- সদস্য তালিকা (পরিবার + শিশু + স্বাস্থ্য রেকর্ড এক করা) ---------- */
function people(){
 const map=new Map();
 (db.members||[]).forEach((m,i)=>{
  const prof=(db.memberProfiles||[]).find(p=>p.memberIndex===i);
  map.set(m.name,{name:m.name,dob:(prof&&prof.birthDate)||'',src:'member',idx:i});
 });
 (db.v41&&db.v41.children||[]).forEach(c=>{
  if(!map.has(c.name))map.set(c.name,{name:c.name,dob:c.birth||'',src:'child',kid:true,id:c.id});
  else{const p=map.get(c.name);if(!p.dob)p.dob=c.birth||'';p.kid=true;p.id=c.id;}
 });
 (db.v43&&db.v43.people||[]).forEach(p=>{
  if(!map.has(p.name))map.set(p.name,{name:p.name,dob:p.birth||'',src:'v43',id:p.id});
  else{const q=map.get(p.name);if(!q.dob)q.dob=p.birth||'';}
 });
 return [...map.values()];
}

/* ---------- WHO ওজন-বয়স (V42-এর মতো; সূত্র: WHO Child Growth Standards, ০–৫ বছর, ৩য়–৯৭ম পার্সেন্টাইল) ---------- */
const WM=[0,1,2,3,4,5,6,7,8,9,10,11,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60];
const WW={boy:'2.5 2.9 3.3 3.9 4.3|3.4 3.9 4.5 5.1 5.7|4.4 4.9 5.6 6.3 7.0|5.1 5.6 6.4 7.2 7.9|5.6 6.2 7.0 7.9 8.6|6.1 6.7 7.5 8.4 9.2|6.4 7.1 7.9 8.9 9.7|6.7 7.4 8.3 9.3 10.2|7.0 7.7 8.6 9.6 10.5|7.2 7.9 8.9 10.0 10.9|7.5 8.2 9.2 10.3 11.2|7.7 8.4 9.4 10.5 11.5|7.8 8.6 9.6 10.8 11.8|8.4 9.2 10.3 11.6 12.7|8.9 9.7 10.9 12.3 13.5|9.3 10.3 11.5 13.0 14.3|9.8 10.8 12.2 13.7 15.1|10.2 11.3 12.7 14.4 15.9|10.7 11.8 13.3 15.0 16.6|11.1 12.2 13.8 15.7 17.3|11.4 12.7 14.3 16.3 18.0|11.8 13.1 14.8 16.9 18.7|12.2 13.5 15.3 17.5 19.4|12.5 13.9 15.8 18.1 20.1|12.9 14.3 16.3 18.7 20.9|13.3 14.7 16.8 19.3 21.6|13.6 15.2 17.3 19.9 22.3|13.9 15.6 17.8 20.5 23.0|14.3 16.0 18.3 21.1 23.8',
girl:'2.4 2.8 3.2 3.7 4.2|3.2 3.6 4.2 4.8 5.4|4.0 4.5 5.1 5.9 6.5|4.6 5.1 5.8 6.7 7.4|5.1 5.6 6.4 7.3 8.1|5.5 6.1 6.9 7.8 8.7|5.8 6.4 7.3 8.3 9.2|6.1 6.7 7.6 8.7 9.6|6.3 7.0 7.9 9.0 10.0|6.6 7.3 8.2 9.3 10.4|6.8 7.5 8.5 9.6 10.7|7.0 7.7 8.7 9.9 11.0|7.1 7.9 8.9 10.2 11.3|7.7 8.5 9.6 10.9 12.2|8.2 9.0 10.2 11.6 13.0|8.7 9.6 10.9 12.4 13.8|9.2 10.1 11.5 13.1 14.6|9.6 10.7 12.1 13.8 15.4|10.1 11.2 12.7 14.5 16.2|10.5 11.7 13.3 15.2 17.0|11.0 12.1 13.9 15.9 17.8|11.4 12.6 14.4 16.6 18.6|11.8 13.1 15.0 17.3 19.5|12.1 13.5 15.5 17.9 20.3|12.5 14.0 16.1 18.6 21.1|12.9 14.4 16.6 19.3 22.0|13.2 14.8 17.2 20.0 22.8|13.6 15.3 17.7 20.7 23.6|14.0 15.7 18.2 21.3 24.4'};
const WT={};for(const k in WW)WT[k]=WW[k].split('|').map(r=>r.split(' ').map(Number));
const wRef=(sex,m)=>{const t=WT[sex==='girl'?'girl':'boy'];m=Math.max(0,Math.min(60,m));let i=0;while(i<WM.length-2&&m>WM[i+1])i++;const f=(m-WM[i])/(WM[i+1]-WM[i]);return t[i].map((v,j)=>v+(t[i+1][j]-v)*f)};

/* ---------- সাধারণ SVG লাইন চার্ট ---------- */
function svgChart(o){
 const W=o.w||340,H=o.h||190,PL=36,PR=8,PT=10,PB=20;
 const iw=W-PL-PR,ih=H-PT-PB;
 const X=v=>PL+(v-o.xMin)/(o.xMax-o.xMin)*iw;
 const Y=v=>PT+ih-(v-o.yMin)/(o.yMax-o.yMin)*ih;
 let s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;background:#fff;border:1px solid #e5e5e5;border-radius:10px" role="img">';
 (o.yTicks||[]).forEach(t=>{s+='<line x1="'+PL+'" y1="'+Y(t.v)+'" x2="'+(W-PR)+'" y2="'+Y(t.v)+'" stroke="#eee"/><text x="'+(PL-4)+'" y="'+(Y(t.v)+3)+'" font-size="9" text-anchor="end" fill="#888">'+t.l+'</text>'});
 (o.xTicks||[]).forEach(t=>{s+='<text x="'+X(t.v)+'" y="'+(H-6)+'" font-size="9" text-anchor="middle" fill="#888">'+t.l+'</text>'});
 (o.series||[]).forEach(sr=>{
  const pts=(sr.pts||[]).filter(p=>isFinite(p[0])&&isFinite(p[1]));
  if(!pts.length)return;
  if(pts.length>=2){const d=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
   s+='<path d="'+d+'" fill="none" stroke="'+sr.color+'" stroke-width="'+(sr.width||2)+'" '+(sr.dash?'stroke-dasharray="'+sr.dash+'"':'')+'/>'}
  if(sr.dots!==false)pts.forEach(p=>{s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="3" fill="'+sr.color+'"/>'});
 });
 s+='</svg>';
 return s;
}

/* ---------- জরুরি তথ্য কার্ড (life86-এ আগে থেকেই আছে — শুধু লিংক) ---------- */
function openEmerg(){
 try{show('life86');setTimeout(()=>{try{if(window.L86)L86.go('emerg')}catch(e){}},400)}
 catch(e){alert('জীবন-সহায়ক খোলা যায়নি।')}
}

/* ---------- কাগজের মেয়াদ সতর্কতা (ডকুমেন্ট ভল্ট: db.v47.documents) ---------- */
function docCounts(){
 initV91();const docs=(db.v47&&db.v47.documents)||[];let exp=0,soon=0;const t=today();
 docs.forEach(d=>{if(!d.expiry)return;const n=diffDays(d.expiry,t);if(n<0)exp++;else if(n<=30)soon++});
 return{exp,soon};
}
function docAlerts(){
 initV91();const t=today();const docs=((db.v47&&db.v47.documents)||[]).slice();
 const withEx=docs.filter(d=>d.expiry),noEx=docs.filter(d=>!d.expiry);
 const grp=(label,items,cls)=>items.length?'<h4>'+label+' ('+bn(items.length)+')</h4>'+items.map(d=>{
  const n=diffDays(d.expiry,t);
  return '<div class="item"><div><b>'+esc(d.name)+'</b><div class="muted">'+esc(d.kind)+' • মেয়াদ: '+esc(d.expiry)+' • <span style="color:'+cls+'">'+(n<0?bn(-n)+' দিন আগে শেষ':n===0?'আজ শেষ':bn(n)+' দিন বাকি')+'</span></div><div class="row" style="margin-top:6px"><input id="v91dx_'+d.id+'" type="date" value="'+esc(d.expiry)+'" style="padding:8px;border:1px solid #ddd;border-radius:8px"><button class="secondary" onclick="V91.setDocExpiry(\''+d.id+'\')">মেয়াদ বদলান</button></div></div></div>'}).join(''):'';
 open('<h3>📄 কাগজের মেয়াদ সতর্কতা</h3><p class="muted">NID, পাসপোর্ট, ড্রাইভিং লাইসেন্স, জমির দলিলসহ যেসব কাগজের মেয়াদ আছে — মেয়াদ শেষের ৯০/৬০/৩০ দিন আগে থেকে এখানে দেখাবে। ডকুমেন্ট ভল্টে নথি যোগ করার সময় মেয়াদের তারিখ দিন।</p>'
 +grp('🚨 মেয়াদ শেষ',withEx.filter(d=>diffDays(d.expiry,t)<0),'#c0392b')
 +grp('⏰ ৩০ দিনের মধ্যে শেষ',withEx.filter(d=>{const n=diffDays(d.expiry,t);return n>=0&&n<=30}),'#b9770e')
 +grp('📅 ৩১–৯০ দিনের মধ্যে শেষ',withEx.filter(d=>{const n=diffDays(d.expiry,t);return n>30&&n<=90}),'#1e8449')
 +grp('✅ ৯০ দিনের বেশি বাকি',withEx.filter(d=>diffDays(d.expiry,t)>90),'#1e8449')
 +(noEx.length?'<h4>মেয়াদ দেওয়া নেই ('+bn(noEx.length)+')</h4>'+noEx.map(d=>'<div class="item"><div><b>'+esc(d.name)+'</b><div class="muted">'+esc(d.kind)+'</div><div class="row" style="margin-top:6px"><input id="v91dx_'+d.id+'" type="date" style="padding:8px;border:1px solid #ddd;border-radius:8px"><button class="secondary" onclick="V91.setDocExpiry(\''+d.id+'\')">মেয়াদ যোগ করুন</button></div></div></div>').join(''):'')
 +(!docs.length?'<div class="card muted">এখনো কোনো নথি নেই। ডকুমেন্ট ভল্ট থেকে নথি যোগ করুন।</div>':'')
 +'<br><button class="primary" onclick="V38.documentVault()">📁 ডকুমেন্ট ভল্ট খুলুন</button> <button class="secondary" onclick="closeM()">বন্ধ</button>');
}
function setDocExpiry(id){
 const v=document.getElementById('v91dx_'+id)?document.getElementById('v91dx_'+id).value:'';
 const d=((db.v47&&db.v47.documents)||[]).find(x=>x.id===id);if(!d)return;
 d.expiry=v||'';save();V91.docAlerts();
}

/* ---------- ১. শিশুর টিকা ট্র্যাকার (বাংলাদেশ EPI) ---------- */
/* বাংলাদেশের EPI-র নিয়মিত সূচি (সাধারণ নির্দেশিকা)। টিকা কার্ড ও ডাক্তারের কথাই চূড়ান্ত। */
const SCHED=[
 {g:'জন্মের সময়',kind:'d',n:0,items:['BCG (যক্ষ্মা)']},
 {g:'৬ সপ্তাহ',kind:'d',n:42,items:['পেন্টাভ্যালেন্ট-১ (ডিপথেরিয়া, ধনুষ্টংকার, হুপিং কাশি, হেপাটাইটিস বি, হিব)','PCV-১ (নিউমোনিয়া)','OPV-১ (পোলিও ফোঁটা)','fIPV-১ (পোলিও ইনজেকশন)']},
 {g:'১০ সপ্তাহ',kind:'d',n:70,items:['পেন্টাভ্যালেন্ট-২','PCV-২','OPV-২']},
 {g:'১৪ সপ্তাহ',kind:'d',n:98,items:['পেন্টাভ্যালেন্ট-৩','PCV-৩','OPV-৩','fIPV-২']},
 {g:'৯ মাস',kind:'m',n:9,items:['MR-১ (হাম-রুবেলা)']},
 {g:'১৫ মাস',kind:'m',n:15,items:['MR-২ (হাম-রুবেলা)']}
];
let vaxPerson='';
function dueFor(dob,row){return row.kind==='d'?addDays(dob,row.n):addMonths(dob,row.n)}
function vaxStatus(v){
 if(v.given)return{k:'ok',t:'✓ দেওয়া হয়েছে • '+dateBN(v.given)};
 const d=diffDays(v.due,today());
 if(d<0)return{k:'bad',t:bn(-d)+' দিন দেরি'};
 if(d===0)return{k:'warn',t:'আজই'};
 if(d<=14)return{k:'warn',t:bn(d)+' দিন বাকি'};
 if(d<=60)return{k:'info',t:bn(d)+' দিন পরে'};
 return{k:'info',t:'প্রায় '+bn(Math.round(d/30))+' মাস পরে'};
}
function vaxHtml(){
 initV91();
 const ppl=people();
 if(!ppl.length)return '<h3>💉 শিশুর টিকা ট্র্যাকার</h3><div class="card muted">আগে “পরিবার” অংশে সদস্য যোগ করুন।</div><button class="secondary" onclick="closeM()">বন্ধ</button>';
 if(!vaxPerson||!ppl.some(p=>p.name===vaxPerson)){const kids=ppl.filter(p=>p.dob&&diffDays(today(),p.dob)<365*6);vaxPerson=(kids[0]||ppl[0]).name;}
 const cur=ppl.find(p=>p.name===vaxPerson);
 const recs=db.v91.vax.filter(v=>v.person===vaxPerson).slice().sort((a,b)=>(a.due||'').localeCompare(b.due||''));
 const done=recs.filter(v=>v.given).length;
 const groups={};recs.forEach(v=>{(groups[v.group||'অন্যান্য টিকা']=groups[v.group||'অন্যান্য টিকা']||[]).push(v)});
 const order=SCHED.map(x=>x.g).concat(['অন্যান্য টিকা']).filter(g=>groups[g]);
 Object.keys(groups).forEach(g=>{if(!order.includes(g))order.push(g)});
 const overdue=recs.filter(v=>!v.given&&diffDays(v.due,today())<0).length;
 const next=recs.filter(v=>!v.given).sort((a,b)=>a.due.localeCompare(b.due))[0];
 let h='<h3>💉 শিশুর টিকা ট্র্যাকার</h3><div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">'
  +ppl.map((p,i)=>'<button class="'+(p.name===vaxPerson?'primary':'secondary')+'" onclick="V91.setVaxPerson('+i+')">'+esc(p.name)+'</button>').join('')+'</div>'
  +'<div class="card"><b>'+esc(cur.name)+'</b>'+(cur.dob?'<div class="muted">জন্ম: '+dateBN(cur.dob)+'</div>':'<div class="muted">জন্মতারিখ দেওয়া নেই — সূচি তৈরির জন্য দরকার।</div>')
  +(recs.length?'<div style="margin-top:6px">দেওয়া হয়েছে: <b>'+bn(done)+'/'+bn(recs.length)+'</b>'+(overdue?' • <span style="color:#c0392b">'+bn(overdue)+'টি নির্ধারিত সময় পেরিয়েছে</span>':'')+(next?' • পরের টিকা: <b>'+esc(next.name.split(' (')[0])+'</b> — '+dateBN(next.due):'')+'</div>':'')
  +'<div class="row" style="margin-top:10px"><button class="secondary" onclick="V91.dobForm()">🎂 জন্মতারিখ '+(cur.dob?'বদলান':'দিন')+'</button>'
  +(cur.dob?'<button class="primary" onclick="V91.genVax()">📋 EPI টিকার সূচি '+(recs.some(v=>!v.custom)?'হালনাগাদ':'তৈরি করুন')+'</button>':'')
  +'<button class="secondary" onclick="V91.addCustomVax()">＋ অন্য টিকা</button></div></div>';
 h+=order.length?order.map(g=>'<h4>'+esc(g)+'</h4><div class="list">'+groups[g].map(v=>{const s=vaxStatus(v);
  return '<div class="item"><div><b>'+esc(v.name)+'</b><div class="muted">নির্ধারিত তারিখ: '+dateBN(v.due)+' • '+s.t+'</div></div><div class="row" style="margin-top:6px">'
  +(v.given?'<button class="secondary" onclick="V91.undoVax(\''+v.id+'\')">↺ ফিরিয়ে নিন</button>':'<button class="primary" onclick="V91.giveVax(\''+v.id+'\')">দেওয়া হয়েছে</button><button class="secondary" onclick="V91.remindVax(\''+v.id+'\')">⏰ রিমাইন্ডার</button>')
  +'<button class="secondary" onclick="V91.delVax(\''+v.id+'\')">🗑</button></div></div>'}).join('')+'</div>').join('')
  :'<div class="card muted">'+(cur.dob?'“EPI টিকার সূচি তৈরি করুন” চাপলে জন্মতারিখ অনুযায়ী প্রতিটি টিকার তারিখ নিজে থেকে বসে যাবে।':'আগে জন্মতারিখ দিন, তারপর সূচি তৈরি করুন।')+'</div>';
 h+='<p class="muted small">ℹ️ এটি বাংলাদেশের জাতীয় টিকাদান কর্মসূচির (EPI) সাধারণ সূচি অনুযায়ী (BCG জন্মের পর; পেন্টা, PCV, OPV ৬/১০/১৪ সপ্তাহে; fIPV ৬ ও ১৪ সপ্তাহে; MR ৯ ও ১৫ মাসে)। সরকারি নিয়ম বদলাতে পারে, তাই শিশুর টিকা কার্ড ও স্বাস্থ্যকর্মী বা ডাক্তারের পরামর্শই চূড়ান্ত।</p><button class="secondary" onclick="closeM()">বন্ধ</button>';
 return h;
}
function openVax(name){
 if(name)vaxPerson=name;
 open(vaxHtml());
}
function vaxForKid(kidId){
 const c=(db.v41&&db.v41.children||[]).find(k=>k.id===kidId);if(!c)return;
 vaxPerson=c.name;open(vaxHtml());
}
function setVaxPerson(i){
 const p=people()[i];if(!p)return;vaxPerson=p.name;open(vaxHtml());
}
function genVax(){
 initV91();const cur=people().find(p=>p.name===vaxPerson);if(!cur||!cur.dob)return;
 let added=0;
 SCHED.forEach(r=>r.items.forEach(item=>{
  if(db.v91.vax.some(v=>v.person===vaxPerson&&v.name===item))return;
  db.v91.vax.push({id:uid('vx'),person:vaxPerson,name:item,group:r.g,due:dueFor(cur.dob,r),given:'',custom:false});added++;
 }));
 /* জন্মতারিখ বদলালে এখনো দেওয়া হয়নি এমন টিকার তারিখ নতুন করে বসানো হয় */
 db.v91.vax.forEach(v=>{if(v.person!==vaxPerson||v.given||v.custom)return;const row=SCHED.find(r=>r.g===v.group);if(row)v.due=dueFor(cur.dob,row)});
 save();alert(added?bn(added)+'টি টিকা যোগ হয়েছে।':'সূচি হালনাগাদ হয়েছে।');open(vaxHtml());
}
function dobForm(){
 const cur=people().find(p=>p.name===vaxPerson);if(!cur)return;
 open('<h3>🎂 '+esc(cur.name)+' — জন্মতারিখ</h3><div class="field"><label>জন্মতারিখ</label><input id="v91dob" type="date" value="'+esc(cur.dob||'')+'" max="'+today()+'"></div><button class="primary" onclick="V91.saveDob()">সংরক্ষণ</button> <button class="secondary" onclick="V91.vax()">বাতিল</button>');
}
function saveDob(){
 const v=document.getElementById('v91dob')?document.getElementById('v91dob').value:'';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>today())return alert('সঠিক তারিখ দিন।');
 const cur=people().find(p=>p.name===vaxPerson);if(!cur)return;
 if(cur.src==='child'&&cur.id){const c=(db.v41.children||[]).find(k=>k.id===cur.id);if(c)c.birth=v}
 else if(cur.src==='v43'&&cur.id){const p=(db.v43.people||[]).find(x=>x.id===cur.id);if(p)p.birth=v}
 else if(cur.src==='member'){db.memberProfiles=db.memberProfiles||[];let pr=db.memberProfiles.find(p=>p.memberIndex===cur.idx);if(!pr){pr={memberIndex:cur.idx};db.memberProfiles.push(pr)}pr.birthDate=v}
 save();open(vaxHtml());
}
function addCustomVax(){
 open('<h3>＋ অন্য টিকা — '+esc(vaxPerson)+'</h3><div class="field"><label>টিকার নাম</label><input id="v91vxn" placeholder="যেমন: টাইফয়েড, হেপাটাইটিস এ, ফ্লু"></div><div class="field"><label>নির্ধারিত তারিখ</label><input id="v91vxd" type="date" value="'+today()+'"></div><button class="primary" onclick="V91.saveCustomVax()">যোগ করুন</button> <button class="secondary" onclick="V91.vax()">বাতিল</button>');
}
function saveCustomVax(){
 const n=document.getElementById('v91vxn')?document.getElementById('v91vxn').value.trim():'';
 const d=document.getElementById('v91vxd')?document.getElementById('v91vxd').value:'';
 if(!n||!/^\d{4}-\d{2}-\d{2}$/.test(d))return alert('নাম ও তারিখ দিন।');
 initV91();db.v91.vax.push({id:uid('vx'),person:vaxPerson,name:n,group:'অন্যান্য টিকা',due:d,given:'',custom:true});
 save();open(vaxHtml());
}
function giveVax(id){
 const v=db.v91.vax.find(x=>x.id===id);if(!v)return;
 open('<h3>টিকা দেওয়া হয়েছে</h3><p>'+esc(v.name)+'</p><div class="field"><label>যেদিন দেওয়া হয়েছে</label><input id="v91gv" type="date" value="'+today()+'" max="'+today()+'"></div><button class="primary" onclick="V91.confirmGive(\''+id+'\')">নিশ্চিত</button> <button class="secondary" onclick="V91.vax()">বাতিল</button>');
}
function confirmGive(id){
 const v=db.v91.vax.find(x=>x.id===id);if(!v)return;
 const d=document.getElementById('v91gv')?document.getElementById('v91gv').value:'';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today())return alert('সঠিক তারিখ দিন।');
 v.given=d;save();open(vaxHtml());
}
function undoVax(id){const v=db.v91.vax.find(x=>x.id===id);if(v){v.given='';save();open(vaxHtml())}}
function delVax(id){
 const v=db.v91.vax.find(x=>x.id===id);if(!v)return;
 if(!confirm('“'+v.name+'” তালিকা থেকে মুছে ফেলবেন?'))return;
 db.v91.vax=db.v91.vax.filter(x=>x.id!==id);save();open(vaxHtml());
}
function remindVax(id){
 const v=db.v91.vax.find(x=>x.id===id);if(!v)return;
 addReminder(v.person+' — '+v.name+' টিকা','doctor',v.due,'09:00','none');
 alert('রিমাইন্ডার যোগ হয়েছে। অ্যালার্ম বাজাতে অ্যাপ/ব্রাউজার চালু থাকা এবং নোটিফিকেশন অনুমতি লাগতে পারে।');
}

/* ---------- ২. শিশুর ওজন-উচ্চতার গ্রোথ চার্ট ---------- */
function growthHub(){
 initV91();const kids=(db.v41&&db.v41.children)||[];
 open('<h3>📈 শিশুর ওজন-উচ্চতার চার্ট</h3>'+(kids.length?'<div class="list">'+kids.map(c=>'<div class="item v38Row"><div><b>'+(c.gender==='girl'?'👧':'👦')+' '+esc(c.name)+'</b><div class="muted">'+bn((c.weights||[]).length)+'টি মাপ</div></div><button class="primary" onclick="closeM();V42.weight(\''+c.id+'\')">চার্ট দেখুন</button></div>').join('')+'</div>':'<div class="card muted">এখনো কোনো শিশু যোগ করা হয়নি। “শিশুর যত্ন ও খাবার” থেকে শিশু যোগ করুন।</div>')+'<button class="secondary" onclick="closeM()">বন্ধ</button>');
}
function growthChartHtml(kidId){
 initV91();
 const c=(db.v41&&db.v41.children||[]).find(x=>x.id===kidId);if(!c)return '';
 const ws=(c.weights||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));
 if(ws.length<1)return '';
 const sex=c.gender==='girl'?'girl':'boy';
 let h='<h4>📈 গ্রোথ চার্ট</h4>';
 /* --- ওজনের চার্ট (WHO ৩য়/৫০তম/৯৭তম পার্সেন্টাইল রেখা, ০–৫ বছর) --- */
 const wpts=ws.filter(w=>num(w.kg)>0).map(w=>[ageMonths(c.birth,w.date),num(w.kg)]);
 if(wpts.length){
  const maxAge=Math.min(60,Math.max(12,Math.ceil(Math.max.apply(null,wpts.map(p=>p[0])))));
  const ages=[];for(let a=0;a<=maxAge;a+=3)ages.push(a);
  const bandIdx=[[0,'#e74c3c','৩য়'],[2,'#2e86c1','৫০তম'],[4,'#e74c3c','৯৭তম']];
  const series=bandIdx.map(b=>({pts:ages.map(a=>[a,wRef(sex,a)[b[0]]]),color:b[1],dash:'4 3',dots:false}))
   .concat([{pts:wpts,color:'#1e8449',width:2.5}]);
  const allY=series.reduce((acc,s)=>acc.concat(s.pts.map(p=>p[1])),[]);
  const yMin=Math.max(0,Math.floor(Math.min.apply(null,allY)-1)),yMax=Math.ceil(Math.max.apply(null,allY)+1);
  const yTicks=[];for(let v=yMin;v<=yMax;v+=Math.max(1,Math.round((yMax-yMin)/4)))yTicks.push({v,l:bn(v)});
  const xTicks=[];for(let a=0;a<=maxAge;a+=6)xTicks.push({v:a,l:bn(a)+'মা'});
  h+='<p class="muted small">ওজন (কেজি) — বয়স অনুযায়ী। ড্যাশ রেখা: WHO ৩য় / ৫০তম / ৯৭তম পার্সেন্টাইল; সবুজ রেখা: '+esc(c.name)+'র মাপ।</p>'
   +svgChart({xMin:0,xMax:Math.max(12,maxAge),yMin,yMax,series,yTicks,xTicks});
  if(Math.max.apply(null,wpts.map(p=>p[0]))>60)h+='<p class="muted small">৫ বছরের পর WHO ওজন-বয়স মান এখানে দেখানো হয় না — শুধু নিজের মাপের রেখা।</p>';
 } else h+='<div class="card muted">ওজনের চার্ট দেখতে অন্তত ১টি ওজনের মাপ যোগ করুন।</div>';
 /* --- উচ্চতার চার্ট (WHO heightReference, ০–১৯ বছর) --- */
 const hpts=ws.filter(w=>num(w.cm)>0).map(w=>[ageMonths(c.birth,w.date)/12,num(w.cm)]);
 if(hpts.length&&typeof window.heightReference==='function'){
  const maxY=Math.max(2,Math.ceil(Math.max.apply(null,hpts.map(p=>p[0]))));
  const yrs=[];for(let a=0;a<=Math.min(19,maxY);a++)yrs.push(a);
  const refAt=y=>{try{return window.heightReference(y,sex)}catch(e){return null}};
  const series=[
   {pts:yrs.map(y=>{const r=refAt(y);return r?[y,r.low]:null}).filter(Boolean),color:'#e74c3c',dash:'4 3',dots:false},
   {pts:yrs.map(y=>{const r=refAt(y);return r?[y,r.median]:null}).filter(Boolean),color:'#2e86c1',dash:'4 3',dots:false},
   {pts:yrs.map(y=>{const r=refAt(y);return r?[y,r.high]:null}).filter(Boolean),color:'#e74c3c',dash:'4 3',dots:false},
   {pts:hpts,color:'#1e8449',width:2.5}
  ];
  const allY=series.reduce((acc,s)=>acc.concat(s.pts.map(p=>p[1])),[]);
  const yMin=Math.floor(Math.min.apply(null,allY)-2),yMax=Math.ceil(Math.max.apply(null,allY)+2);
  const yTicks=[];for(let v=yMin;v<=yMax;v+=Math.max(5,Math.round((yMax-yMin)/4)))yTicks.push({v,l:bn(v)});
  const xTicks=[];for(let a=0;a<=maxY;a+=2)xTicks.push({v:a,l:bn(a)+'বছর'});
  h+='<p class="muted small" style="margin-top:12px">উচ্চতা (সেমি) — বয়স অনুযায়ী। ড্যাশ রেখা: WHO নিম্ন / মধ্যম / উচ্চ রেফারেন্স; সবুজ রেখা: '+esc(c.name)+'র মাপ।</p>'
   +svgChart({xMin:0,xMax:Math.max(2,maxY),yMin,yMax,series,yTicks,xTicks});
 } else if(!hpts.length){
  h+='<div class="card muted">উচ্চতার চার্ট দেখতে ওজনের সাথে উচ্চতা (সেমি) যোগ করুন।</div>';
 }
 h+='<p class="muted small">শুধু ওজন/উচ্চতা দিয়ে পুষ্টির অবস্থা নির্ণয় হয় না — উচ্চতা ও সামগ্রিক অবস্থা ডাক্তার দেখেন। অকালজাত শিশুর ক্ষেত্রে সংশোধিত বয়স ধরতে ডাক্তারের পরামর্শ নিন।</p>';
 return h;
}

/* ---------- ৩. রক্তচাপ ও সুগারের রেকর্ড, গ্রাফসহ ---------- */
function bpSugarHub(){
 initV91();const a=(db.v43&&db.v43.people)||[];
 open('<h3>🩸 রক্তচাপ ও সুগার</h3>'+(a.length?'<div class="list">'+a.map(x=>'<div class="item v38Row"><div><b>'+(x.sex==='f'?'👩':'👨')+' '+esc(x.name)+'</b><div class="muted">'+bn((x.bp||[]).length)+'টি প্রেশার মাপ • '+bn(db.v91.sugar.filter(s=>s.person===x.id).length)+'টি সুগার মাপ</div></div><button class="primary" onclick="closeM();V43.bp(\''+x.id+'\')">খুলুন</button></div>').join('')+'</div>':'<div class="card muted">এখনো কেউ যোগ করা হয়নি। “পরিবারের স্বাস্থ্য রেকর্ড” থেকে সদস্য যোগ করুন।</div>')+'<button class="secondary" onclick="closeM()">বন্ধ</button>');
}
function bpSvgHtml(pid){
 const x=(db.v43&&db.v43.people||[]).find(p=>p.id===pid);if(!x)return '';
 const rows=(x.bp||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 if(rows.length<2)return '<div class="card muted">প্রেশারের গ্রাফ দেখতে অন্তত ২টি মাপ যোগ করুন।</div>';
 const sPts=rows.map((r,i)=>[i,num(r.s)]),dPts=rows.map((r,i)=>[i,num(r.d)]);
 const yMin=Math.max(30,Math.floor(Math.min.apply(null,dPts.map(p=>p[1]))-10)),yMax=Math.ceil(Math.max.apply(null,sPts.map(p=>p[1]))+10);
 const step=Math.max(1,Math.ceil(rows.length/5));
 const xTicks=rows.map((r,i)=>({v:i,l:r.date?r.date.slice(5):''})).filter((t,i)=>i%step===0);
 const yTicks=[];for(let v=yMin;v<=yMax;v+=Math.max(10,Math.round((yMax-yMin)/4)))yTicks.push({v,l:bn(v)});
 return '<h4>📈 প্রেশারের গ্রাফ</h4><p class="muted small">লাল: উপরের (সিস্টোলিক) • নীল: নিচের (ডায়াস্টোলিক)</p>'
  +svgChart({xMin:0,xMax:rows.length-1,yMin,yMax,series:[{pts:sPts,color:'#c0392b',width:2.5},{pts:dPts,color:'#2e86c1',width:2.5}],yTicks,xTicks});
}
/* সুগারের সাধারণ নির্দেশিকা (American Diabetes Association) — রোগ নির্ণয় নয়। */
function sugarCat(mg,kind){
 mg=num(mg);
 if(kind==='after'){
  if(mg<140)return['✅ স্বাভাবিক পরিসর','#1e8449'];
  if(mg<200)return['প্রি-ডায়াবেটিস পরিসর — ডাক্তারকে জানান','#b9770e'];
  return['ডায়াবেটিস পরিসর — ডাক্তার দেখান','#c0392b'];
 }
 if(mg<70)return['⚠️ কম — লক্ষণ (কাঁপুনি, ঘাম, ক্ষুধা, মাথা ঘোরা) থাকলে দ্রুত ডাক্তার/হাসপাতাল','#c0392b'];
 if(mg<100)return['✅ স্বাভাবিক পরিসর','#1e8449'];
 if(mg<126)return['প্রি-ডায়াবেটিস পরিসর — ডাক্তারকে জানান','#b9770e'];
 return['ডায়াবেটিস পরিসর — ডাক্তার দেখান','#c0392b'];
}
function sugarChartHtml(rows){
 if(rows.length<2)return '<div class="card muted">সুগারের গ্রাফ দেখতে অন্তত ২টি মাপ যোগ করুন।</div>';
 const fPts=[],aPts=[];
 rows.forEach((r,i)=>{if(r.kind==='after')aPts.push([i,num(r.mg)]);else fPts.push([i,num(r.mg)])});
 const all=rows.map(r=>num(r.mg));
 const yMin=Math.max(0,Math.floor(Math.min.apply(null,all)-10)),yMax=Math.ceil(Math.max.apply(null,all)+10);
 const step=Math.max(1,Math.ceil(rows.length/5));
 const xTicks=rows.map((r,i)=>({v:i,l:r.date?r.date.slice(5):''})).filter((t,i)=>i%step===0);
 const yTicks=[];for(let v=yMin;v<=yMax;v+=Math.max(20,Math.round((yMax-yMin)/4)))yTicks.push({v,l:bn(v)});
 return '<h4>📈 সুগারের গ্রাফ</h4><p class="muted small">নীল: খালি পেটে • কমলা: খাওয়ার পর • ড্যাশ রেখা: ৯৯ ও ১২৬ (খালি পেটের সীমা)</p>'
  +svgChart({xMin:0,xMax:rows.length-1,yMin,yMax,series:[
   {pts:[[0,99],[rows.length-1,99]],color:'#999',dash:'5 4',dots:false},
   {pts:[[0,126],[rows.length-1,126]],color:'#999',dash:'5 4',dots:false},
   {pts:fPts,color:'#2e86c1',width:2.5},{pts:aPts,color:'#e67e22',width:2.5}],yTicks,xTicks});
}
function sugarHtml(pid){
 initV91();
 const rows=db.v91.sugar.filter(s=>s.person===pid).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const last=rows[rows.length-1];
 const cat=last?sugarCat(last.mg,last.kind):null;
 let h='<h4>🍬 সুগার রেকর্ড</h4><div class="row"><input id="v91sgd" type="date" value="'+today()+'" style="padding:12px;border:1px solid #ddd;border-radius:12px"><select id="v91sgk" style="padding:12px;border-radius:12px"><option value="fasting">খালি পেটে</option><option value="after">খাওয়ার ২ ঘণ্টা পর</option></select><input id="v91sgv" type="number" min="20" max="900" placeholder="মাপ (mg/dL)" style="flex:1;padding:12px;border:1px solid #ddd;border-radius:12px"><button class="primary" onclick="V91.addSugar(\''+pid+'\')">+</button></div>';
 if(last){
  h+='<div class="card" style="border-left:4px solid '+cat[1]+';margin-top:10px"><b>'+bn(last.mg)+' mg/dL</b> ('+(last.kind==='fasting'?'খালি পেটে':'খাওয়ার পর')+', '+last.date+')<br>'+cat[0]+'</div>';
  if(num(last.mg)<70||num(last.mg)>300)h+='<div class="card" style="border-left:4px solid #c0392b"><b>🚨 সুগার খুব কম/বেশি</b><p>লক্ষণ থাকলে (অজ্ঞান লাগা, বিভ্রান্তি, শ্বাসকষ্ট, বমি) এখনই হাসপাতালে যান বা ৯৯৯-এ কল করুন।</p></div>';
 }
 h+=sugarChartHtml(rows);
 h+=rows.length?rows.slice().reverse().slice(0,15).map(r=>{const c=sugarCat(r.mg,r.kind);
  return '<div class="item v38Row"><span>'+r.date+' • '+(r.kind==='fasting'?'খালি পেটে':'খাওয়ার পর')+' • <b>'+bn(r.mg)+' mg/dL</b><br><span class="muted small">'+c[0]+'</span></span><button class="secondary" onclick="V91.delSugar(\''+pid+'\',\''+r.id+'\')">🗑</button></div>'}).join(''):'';
 h+='<p class="muted small">সাধারণ নির্দেশিকা (American Diabetes Association): খালি পেটে ৭০–৯৯ স্বাভাবিক, ১০০–১২৫ প্রি-ডায়াবেটিস পরিসর, ১২৬ বা বেশি ডায়াবেটিস পরিসর; খাওয়ার ২ ঘণ্টা পর ১৪০-এর নিচে স্বাভাবিক। এটি রোগ নির্ণয় নয় — ডাক্তারের পরামর্শ নিন।</p>';
 return h;
}
function addSugar(pid){
 const d=document.getElementById('v91sgd')?document.getElementById('v91sgd').value:'';
 const k=document.getElementById('v91sgk')?document.getElementById('v91sgk').value:'fasting';
 const v=num(document.getElementById('v91sgv')?document.getElementById('v91sgv').value:0);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!(v>=20&&v<=900))return alert('সঠিক তারিখ ও মাপ দিন (২০–৯০০ mg/dL)।');
 initV91();db.v91.sugar.push({id:uid('sg'),person:pid,date:d,kind:k,mg:Math.round(v)});save();
 if(window.V43)V43.bp(pid);
}
function delSugar(pid,id){
 initV91();db.v91.sugar=db.v91.sugar.filter(s=>s.id!==id);save();
 if(window.V43)V43.bp(pid);
}

/* ---------- ৪. ওষুধ খাওয়ার সময় রিমাইন্ডার ---------- */
function cleanupMeds(){
 initV91();let ch=false;const t=today();
 db.v91.meds.forEach(m=>{
  if(m.end&&m.end<t&&!m.ended){
   (m.remIds||[]).forEach(delReminder);m.remIds=[];m.ended=true;ch=true;
  }
 });
 if(ch)save();
}
function medsHub(){
 initV91();cleanupMeds();
 const list=db.v91.meds.slice().sort((a,b)=>(a.start||'').localeCompare(b.start||''));
 open('<h3>💊 ওষুধের রিমাইন্ডার</h3><p class="muted">ওষুধ, মাত্রা ও খাওয়ার সময় দিন — প্রতিটি সময়ে দৈনিক রিমাইন্ডার (অ্যালার্ম) তৈরি হবে। অ্যালার্ম বাজাতে অ্যাপ/ব্রাউজার চালু থাকা এবং নোটিফিকেশন অনুমতি লাগতে পারে; অ্যাপ বন্ধ থাকলে অ্যালার্ম বাজবে না।</p><button class="primary" onclick="V91.medForm()">+ ওষুধ যোগ করুন</button><div class="list" style="margin-top:12px">'
 +list.map(m=>'<div class="item"><b>'+esc(m.name)+'</b>'+(m.dose?' • '+esc(m.dose):'')+'<div class="muted">'+esc(m.person)+' • '+((m.slots||[]).map(s=>esc(s.label)+' '+esc(s.time)).join(' • '))+'<br>'+(m.start||'')+(m.end?' → '+m.end:'')+(m.ended?' • <span style="color:#c0392b">কোর্স শেষ — রিমাইন্ডার বন্ধ</span>':'')+'</div><button class="secondary" onclick="V91.delMed(\''+m.id+'\')">🗑</button></div>').join('')||'<div class="card muted">এখনো কোনো ওষুধ যোগ করা হয়নি।</div>'
 +'</div><button class="secondary" onclick="closeM()">বন্ধ</button>');
}
function medForm(){
 const ppl=people();
 open('<h3>💊 ওষুধ যোগ করুন</h3>'
 +'<div class="field"><label>কার জন্য</label><select id="v91mdp">'+(ppl.length?ppl.map(p=>'<option>'+esc(p.name)+'</option>').join(''):'<option>আমি</option>')+'</select></div>'
 +'<div class="field"><label>ওষুধের নাম</label><input id="v91mdn" placeholder="যেমন: নাপা"></div>'
 +'<div class="field"><label>মাত্রা (ঐচ্ছিক)</label><input id="v91mdd" placeholder="যেমন: ১টি করে, ৫০০ মি.গ্রা."></div>'
 +'<div class="field"><label>খাওয়ার সময় (যেগুলো লাগবে সেগুলোর সময় দিন)</label>'
 +'<div class="row"><span style="width:64px">সকাল</span><input id="v91mdt0" type="time" value="08:00"></div>'
 +'<div class="row"><span style="width:64px">দুপুর</span><input id="v91mdt1" type="time" value="14:00"></div>'
 +'<div class="row"><span style="width:64px">রাত</span><input id="v91mdt2" type="time" value="21:00"></div>'
 +'<small class="muted">কোনো বেলায় খেতে না হলে সেই ঘর খালি রাখুন।</small></div>'
 +'<div class="row"><div class="field" style="flex:1"><label>শুরুর তারিখ</label><input id="v91mds" type="date" value="'+today()+'"></div><div class="field" style="flex:1"><label>শেষ তারিখ (ঐচ্ছিক)</label><input id="v91mde" type="date"></div></div>'
 +'<button class="primary" onclick="V91.saveMed()">সংরক্ষণ ও রিমাইন্ডার চালু করুন</button> <button class="secondary" onclick="V91.meds()">বাতিল</button>');
}
function saveMed(){
 const person=document.getElementById('v91mdp')?document.getElementById('v91mdp').value:'আমি';
 const name=document.getElementById('v91mdn')?document.getElementById('v91mdn').value.trim():'';
 const dose=document.getElementById('v91mdd')?document.getElementById('v91mdd').value.trim():'';
 const start=document.getElementById('v91mds')?document.getElementById('v91mds').value:today();
 const end=document.getElementById('v91mde')?document.getElementById('v91mde').value:'';
 const labels=['সকাল','দুপুর','রাত'],slots=[];
 labels.forEach((l,i)=>{const t=document.getElementById('v91mdt'+i)?document.getElementById('v91mdt'+i).value:'';if(t)slots.push({label:l,time:t})});
 if(!name)return alert('ওষুধের নাম দিন।');
 if(!slots.length)return alert('অন্তত একটি খাওয়ার সময় দিন।');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start))return alert('সঠিক শুরুর তারিখ দিন।');
 if(end&&end<start)return alert('শেষ তারিখ শুরুর তারিখের আগে হতে পারবে না।');
 initV91();
 const remIds=slots.map(s=>addReminder('💊 '+name+(dose?' ('+dose+')':'')+' — '+person,'medicine',start,s.time,'daily'));
 db.v91.meds.push({id:uid('md'),person,name,dose,slots,start,end:end||'',remIds,ended:false});
 save();V91.meds();
}
function delMed(id){
 if(!confirm('এই ওষুধ ও এর সব রিমাইন্ডার মুছবেন?'))return;
 initV91();const m=db.v91.meds.find(x=>x.id===id);
 if(m)(m.remIds||[]).forEach(delReminder);
 db.v91.meds=db.v91.meds.filter(x=>x.id!==id);save();V91.meds();
}

/* ---------- ৫. ডাক্তারের অ্যাপয়েন্টমেন্ট ও প্রেসক্রিপশনের ছবি ---------- */
function apptsHub(){
 initV91();const t=today();const all=db.v91.appts;
 const up=all.filter(a=>!a.done&&a.date>=t).sort((x,y)=>(x.date+(x.time||'')).localeCompare(y.date+(y.time||'')));
 const missed=all.filter(a=>!a.done&&a.date<t).sort((x,y)=>y.date.localeCompare(x.date));
 const past=all.filter(a=>a.done).sort((x,y)=>y.date.localeCompare(x.date)).slice(0,20);
 const row=a=>{
  const d=diffDays(a.date,t),lab=a.done?'সম্পন্ন':d<0?bn(-d)+' দিন আগে':d===0?'আজ':d===1?'আগামীকাল':bn(d)+' দিন পরে';
  return '<div class="item"><div><b>'+esc(a.title)+'</b><div class="muted">'+esc(a.person)+(a.time?' • '+esc(a.time):'')+(a.place?' • '+esc(a.place):'')+' • '+lab+'</div>'+(a.note?'<div class="muted">'+esc(a.note)+'</div>':'')
  +(a.rx?'<div style="margin-top:6px"><img src="'+a.rx+'" alt="প্রেসক্রিপশন" style="width:64px;height:64px;object-fit:cover;border-radius:8px;cursor:pointer" onclick="V91.viewRx(\''+a.id+'\')"></div>':'')
  +'</div><div class="row" style="margin-top:6px">'
  +(a.done?'<button class="secondary" onclick="V91.undoAppt(\''+a.id+'\')">↺ ফিরিয়ে নিন</button>':'<button class="primary" onclick="V91.doneAppt(\''+a.id+'\')">✓ সম্পন্ন</button>')
  +'<button class="secondary" onclick="V91.apptForm(\''+a.id+'\')">✎</button><button class="secondary" onclick="V91.delAppt(\''+a.id+'\')">🗑</button></div></div>';
 };
 open('<h3>🩺 অ্যাপয়েন্টমেন্ট ও প্রেসক্রিপশন</h3><button class="primary" onclick="V91.apptForm()">＋ নতুন অ্যাপয়েন্টমেন্ট</button>'
 +(up.length?'<h4>আসন্ন</h4><div class="list">'+up.map(row).join('')+'</div>':'<div class="card muted" style="margin-top:12px">কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই।</div>')
 +(missed.length?'<h4>সময় পেরিয়ে গেছে, সম্পন্ন চিহ্ন দেওয়া হয়নি</h4><div class="list">'+missed.map(row).join('')+'</div>':'')
 +(past.length?'<h4>সম্পন্ন</h4><div class="list">'+past.map(row).join('')+'</div>':'')
 +'<button class="secondary" onclick="closeM()">বন্ধ</button>');
}
function apptForm(id){
 initV91();const a=id?db.v91.appts.find(x=>x.id===id):null;
 const ppl=people();
 const opts=ppl.length?ppl.map(p=>'<option'+(a&&a.person===p.name?' selected':'')+'>'+esc(p.name)+'</option>').join(''):'<option>আমি</option>';
 open('<h3>🩺 '+(a?'অ্যাপয়েন্টমেন্ট সম্পাদনা':'নতুন অ্যাপয়েন্টমেন্ট')+'</h3>'
 +'<div class="field"><label>কার জন্য</label><select id="v91apw">'+opts+'</select></div>'
 +'<div class="field"><label>ডাক্তার / বিষয়</label><input id="v91apt" value="'+esc(a?a.title:'')+'" placeholder="যেমন: ডা. রহমান — শিশুরোগ"></div>'
 +'<div class="field"><label>হাসপাতাল / চেম্বার</label><input id="v91app" value="'+esc(a?a.place:'')+'"></div>'
 +'<div class="row"><div class="field" style="flex:1"><label>তারিখ</label><input id="v91apd" type="date" value="'+esc(a?a.date:today())+'"></div><div class="field" style="flex:1"><label>সময়</label><input id="v91apti" type="time" value="'+esc(a?a.time||'09:00':'09:00')+'"></div></div>'
 +'<div class="field"><label>নোট</label><input id="v91apn" value="'+esc(a?a.note:'')+'"></div>'
 +'<div class="field"><label>প্রেসক্রিপশনের ছবি (ঐচ্ছিক, সর্বোচ্চ ১২ MB — ৬৪০px-এ ছোট করে সংরক্ষিত হবে)</label><input id="v91aprx" type="file" accept="image/*">'+(a&&a.rx?'<small class="muted">আগের ছবি আছে; নতুন বাছলে বদলে যাবে।</small>':'')+'</div>'
 +'<label class="item v38Row"><span>⏰ এই অ্যাপয়েন্টমেন্টের রিমাইন্ডারও যোগ করুন</span><input type="checkbox" id="v91aprem" checked></label>'
 +'<button class="primary" onclick="V91.saveAppt('+(a?'\''+a.id+'\'':'null')+')">সংরক্ষণ</button> <button class="secondary" onclick="V91.appts()">বাতিল</button>');
}
function saveAppt(id){
 const person=document.getElementById('v91apw')?document.getElementById('v91apw').value:'আমি';
 const title=document.getElementById('v91apt')?document.getElementById('v91apt').value.trim():'';
 const place=document.getElementById('v91app')?document.getElementById('v91app').value.trim():'';
 const date=document.getElementById('v91apd')?document.getElementById('v91apd').value:'';
 const time=document.getElementById('v91apti')?document.getElementById('v91apti').value:'';
 const note=document.getElementById('v91apn')?document.getElementById('v91apn').value.trim():'';
 const wantRem=document.getElementById('v91aprem')?document.getElementById('v91aprem').checked:true;
 const file=document.getElementById('v91aprx')&&document.getElementById('v91aprx').files?document.getElementById('v91aprx').files[0]:null;
 if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(date))return alert('ডাক্তার/বিষয় ও সঠিক তারিখ দিন।');
 initV91();
 const finish=rx=>{
  let rec=id?db.v91.appts.find(x=>x.id===id):null;
  if(rec&&rec.remId){delReminder(rec.remId);rec.remId=''}
  if(!rec){rec={id:uid('ap')};db.v91.appts.push(rec)}
  rec.person=person;rec.title=title;rec.place=place;rec.date=date;rec.time=time;rec.note=note;
  if(rx)rec.rx=rx;
  if(wantRem)rec.remId=addReminder('🩺 '+title+' — '+person,'doctor',date,time||'09:00','none');
  save();V91.appts();
 };
 if(file)compressImage(file,finish);else finish('');
}
function doneAppt(id){const a=db.v91.appts.find(x=>x.id===id);if(a){a.done=true;save();V91.appts()}}
function undoAppt(id){const a=db.v91.appts.find(x=>x.id===id);if(a){a.done=false;save();V91.appts()}}
function delAppt(id){
 const a=db.v91.appts.find(x=>x.id===id);if(!a)return;
 if(!confirm('“'+a.title+'” মুছে ফেলবেন?'))return;
 if(a.remId)delReminder(a.remId);
 db.v91.appts=db.v91.appts.filter(x=>x.id!==id);save();V91.appts();
}
function viewRx(id){
 const a=db.v91.appts.find(x=>x.id===id);if(!a||!a.rx)return;
 open('<h3>📄 প্রেসক্রিপশন — '+esc(a.title)+'</h3><img src="'+a.rx+'" alt="প্রেসক্রিপশন" style="width:100%;border-radius:10px"><br><br><a class="primary" download="prescription.jpg" href="'+a.rx+'" style="text-decoration:none;padding:10px 14px;border-radius:12px;display:inline-block">⬇️ ডাউনলোড</a> <button class="secondary" onclick="V91.appts()">বন্ধ</button>');
}

/* ---------- রপ্তানি ---------- */
window.V91={
 init:initV91,docCounts:docCounts,docAlerts:docAlerts,setDocExpiry:setDocExpiry,emerg:openEmerg,
 vax:openVax,vaxFor:vaxForKid,setVaxPerson:setVaxPerson,genVax:genVax,dobForm:dobForm,saveDob:saveDob,
 addCustomVax:addCustomVax,saveCustomVax:saveCustomVax,giveVax:giveVax,confirmGive:confirmGive,
 undoVax:undoVax,delVax:delVax,remindVax:remindVax,
 growth:growthHub,growthChartHtml:growthChartHtml,
 bpSugar:bpSugarHub,bpSvgHtml:bpSvgHtml,sugarHtml:sugarHtml,addSugar:addSugar,delSugar:delSugar,
 meds:medsHub,medForm:medForm,saveMed:saveMed,delMed:delMed,
 appts:apptsHub,apptForm:apptForm,saveAppt:saveAppt,doneAppt:doneAppt,undoAppt:undoAppt,delAppt:delAppt,viewRx:viewRx
};
initV91();
try{cleanupMeds()}catch(e){}
})();
