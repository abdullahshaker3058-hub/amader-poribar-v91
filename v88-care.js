/* v88 — টিকা ও ডাক্তার: শিশুর EPI টিকার সূচি, অন্যান্য টিকা, ডাক্তারের অ্যাপয়েন্টমেন্ট */
(function(){
'use strict';
const P=window.P88;if(!P)return;
const {esc,bn,today,parse,addDays,addMonths,diff,dateBN,dateShort,uid}=P;

/* বাংলাদেশের EPI-র নিয়মিত সূচি (সাধারণ নির্দেশিকা)। টিকা কার্ড ও ডাক্তারের কথাই চূড়ান্ত। */
const SCHED=[
 {g:'জন্মের সময়',kind:'d',n:0,items:['BCG (যক্ষ্মা)']},
 {g:'৬ সপ্তাহ',kind:'d',n:42,items:['পেন্টাভ্যালেন্ট-১ (ডিপথেরিয়া, ধনুষ্টংকার, হুপিং কাশি, হেপাটাইটিস বি, হিব)','PCV-১ (নিউমোনিয়া)','OPV-১ (পোলিও ফোঁটা)','fIPV-১ (পোলিও ইনজেকশন)']},
 {g:'১০ সপ্তাহ',kind:'d',n:70,items:['পেন্টাভ্যালেন্ট-২','PCV-২','OPV-২']},
 {g:'১৪ সপ্তাহ',kind:'d',n:98,items:['পেন্টাভ্যালেন্ট-৩','PCV-৩','OPV-৩','fIPV-২']},
 {g:'৯ মাস',kind:'m',n:9,items:['MR-১ (হাম-রুবেলা)']},
 {g:'১৫ মাস',kind:'m',n:15,items:['MR-২ (হাম-রুবেলা)']}
];
const OTHER='অন্যান্য টিকা';
const st=()=>P.S();
let view='vax',person='';

function dueFor(dob,row){return row.kind==='d'?addDays(dob,row.n):addMonths(dob,row.n)}
function recsOf(name){return st().vax.filter(v=>v.person===name)}
function generate(name,dob){
 const s=st();let added=0;
 SCHED.forEach(r=>r.items.forEach(item=>{
  if(s.vax.some(v=>v.person===name&&v.name===item))return;
  s.vax.push({id:uid('vx'),person:name,name:item,group:r.g,due:dueFor(dob,r),given:'',custom:false});added++;
 }));
 return added;
}
function status(v){
 if(v.given)return {k:'ok',t:'✓ দেওয়া হয়েছে • '+dateShort(v.given),d:9999};
 const d=diff(v.due,today());
 if(d<0)return {k:'bad',t:bn(-d)+' দিন দেরি',d};
 if(d===0)return {k:'warn',t:'আজই',d};
 if(d<=14)return {k:'warn',t:bn(d)+' দিন বাকি',d};
 if(d<=60)return {k:'info',t:bn(d)+' দিন পরে',d};
 const m=Math.round(d/30);return {k:'info',t:'প্রায় '+bn(m)+' মাস পরে',d};
}
function ring(done,total){
 const r=34,c=2*Math.PI*r,p=total?done/total:0;
 return '<svg class="p88-ring" viewBox="0 0 84 84" role="img" aria-label="'+bn(done)+'/'+bn(total)+'"><circle cx="42" cy="42" r="'+r+'" class="bg"/><circle cx="42" cy="42" r="'+r+'" class="fg" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 42 42)"/><text x="42" y="40" text-anchor="middle" class="n">'+bn(done)+'/'+bn(total)+'</text><text x="42" y="55" text-anchor="middle" class="l">টিকা</text></svg>';
}

function renderVax(b){
 const ppl=P.people();
 if(!ppl.length){b.innerHTML='<div class="p88-empty"><div class="p88-empty-ic">💉</div><b>এখনো কোনো সদস্য নেই</b><p>আগে “পরিবার” অংশে সদস্য যোগ করুন, তারপর এখানে টিকার সূচি তৈরি করুন।</p><button class="p88-btn" data-p88-go="family">সদস্য যোগ করুন</button></div>';return}
 if(!person||!ppl.some(x=>x.name===person)){
  const kids=ppl.filter(x=>x.dob&&diff(today(),x.dob)<365*6);
  person=(kids[0]||ppl[0]).name;
 }
 const cur=ppl.find(x=>x.name===person);
 const recs=recsOf(person);
 const done=recs.filter(v=>v.given).length;
 const groups={};recs.slice().sort((a,b)=>(a.due||'').localeCompare(b.due||'')).forEach(v=>{(groups[v.group||OTHER]=groups[v.group||OTHER]||[]).push(v)});
 const gOrder=SCHED.map(x=>x.g).concat([OTHER]).filter(g=>groups[g]);
 Object.keys(groups).forEach(g=>{if(!gOrder.includes(g))gOrder.push(g)});
 const overdue=recs.filter(v=>!v.given&&diff(v.due,today())<0).length;
 const next=recs.filter(v=>!v.given).sort((a,b)=>a.due.localeCompare(b.due))[0];
 b.innerHTML=
 '<div class="p88-chips" role="tablist">'+ppl.map(x=>'<button type="button" role="tab" class="p88-chip'+(x.name===person?' on':'')+'" data-a="pick" data-n="'+esc(x.name)+'"><span class="av">'+esc(x.name.trim().charAt(0))+'</span>'+esc(x.name)+(x.dob?'':' <i title="জন্মতারিখ নেই">•</i>')+'</button>').join('')+'</div>'+
 '<section class="p88-card p88-vaxhead">'+ring(done,recs.length)+'<div class="grow"><h3>'+esc(cur.name)+(cur.rel?' <small>'+esc(cur.rel)+'</small>':'')+'</h3>'+
  (cur.dob?'<p class="p88-muted">জন্ম: '+dateBN(cur.dob)+' • বয়স '+esc(P.ageText(cur.dob))+'</p>':'<p class="p88-muted">জন্মতারিখ দেওয়া নেই — সূচি তৈরির জন্য দরকার।</p>')+
  (recs.length?'<p>'+(overdue?'<span class="p88-pill bad">'+bn(overdue)+'টি নির্ধারিত সময় পেরিয়েছে</span> ':'')+(next?'<span class="p88-pill '+status(next).k+'">পরের টিকা: '+esc(next.name.split(' (')[0])+' — '+dateShort(next.due)+'</span>':'<span class="p88-pill ok">সব টিকা সম্পন্ন 🎉</span>')+'</p>':'')+
  '<div class="p88-row">'+
   '<button class="p88-btn ghost sm" data-a="dob">🎂 জন্মতারিখ '+(cur.dob?'বদলান':'দিন')+'</button>'+
   (cur.dob?'<button class="p88-btn sm" data-a="gen">📋 EPI টিকার সূচি '+(recs.some(v=>!v.custom)?'হালনাগাদ':'তৈরি করুন')+'</button>':'')+
   '<button class="p88-btn ghost sm" data-a="addv">＋ অন্য টিকা</button>'+
  '</div></div></section>'+
 (gOrder.length?gOrder.map(g=>'<section class="p88-card"><h4 class="p88-gh">'+esc(g)+'</h4><div class="p88-list">'+groups[g].map(v=>{const s=status(v);return '<div class="p88-li '+s.k+'"><div class="grow"><b>'+esc(v.name)+'</b><small>'+(v.given?'নির্ধারিত: ':'নির্ধারিত তারিখ: ')+dateBN(v.due)+'</small></div><span class="p88-pill '+s.k+'">'+esc(s.t)+'</span><div class="p88-li-act">'+(v.given?'<button class="p88-ic" title="ফিরিয়ে নিন" data-a="undo" data-id="'+v.id+'">↺</button>':'<button class="p88-btn sm" data-a="give" data-id="'+v.id+'">দেওয়া হয়েছে</button>')+'<button class="p88-ic danger" title="মুছুন" data-a="delv" data-id="'+v.id+'">🗑</button></div></div>'}).join('')+'</div></section>').join(''):
  '<div class="p88-empty"><div class="p88-empty-ic">📋</div><b>এখনো কোনো টিকার তালিকা নেই</b><p>'+(cur.dob?'“EPI টিকার সূচি তৈরি করুন” চাপলে জন্মতারিখ অনুযায়ী প্রতিটি টিকার তারিখ নিজে থেকে বসে যাবে।':'আগে জন্মতারিখ দিন, তারপর সূচি তৈরি করুন।')+'</p></div>')+
 '<p class="p88-note">ℹ️ এটি বাংলাদেশের জাতীয় টিকাদান কর্মসূচির (EPI) সাধারণ সূচি অনুযায়ী (BCG জন্মের পর; পেন্টা, PCV, OPV ৬/১০/১৪ সপ্তাহে; fIPV ৬ ও ১৪ সপ্তাহে; MR ৯ ও ১৫ মাসে)। সরকারি নিয়ম বদলাতে পারে, তাই শিশুর টিকা কার্ড ও স্বাস্থ্যকর্মী বা ডাক্তারের পরামর্শই চূড়ান্ত।</p>';
}

function apptForm(a){
 a=a||{};
 const names=P.people().map(x=>x.name);
 const o=P.modal('<h3 class="p88-h3">'+(a.id?'অ্যাপয়েন্টমেন্ট সম্পাদনা':'নতুন অ্যাপয়েন্টমেন্ট')+'</h3>'+
  P.select('ap-who','কার জন্য',names.length?names:['আমি'],a.person||person||names[0])+
  P.field('ap-title','ডাক্তার / বিষয়','text',a.title,'placeholder="যেমন: ডা. রহমান — শিশুরোগ"')+
  P.field('ap-place','হাসপাতাল / চেম্বার','text',a.place)+
  '<div class="p88-two">'+P.field('ap-date','তারিখ','date',a.date||today())+P.field('ap-time','সময়','time',a.time)+'</div>'+
  '<label class="p88-field"><span>নোট</span><textarea id="ap-note" rows="2">'+esc(a.note||'')+'</textarea></label>'+
  '<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="ap-save">সংরক্ষণ</button></div>');
 o.querySelector('#ap-save').onclick=()=>{
  const title=P.val('ap-title'),date=P.val('ap-date');
  if(!title||!P.validDate(date))return P.toast('ডাক্তার/বিষয় ও সঠিক তারিখ দিন।','warn');
  const rec={id:a.id||uid('ap'),person:P.val('ap-who'),title,place:P.val('ap-place'),date,time:P.val('ap-time'),note:P.val('ap-note'),done:!!a.done};
  const s=st();const i=s.appts.findIndex(x=>x.id===rec.id);if(i>=0)s.appts[i]=rec;else s.appts.push(rec);
  P.save();P.close();P.toast('সংরক্ষিত হয়েছে।','ok');P.rerender();
 };
}

function renderAppt(b){
 const s=st();const t=today();
 const up=s.appts.filter(a=>!a.done&&a.date>=t).sort((x,y)=>(x.date+(x.time||'')).localeCompare(y.date+(y.time||'')));
 const missed=s.appts.filter(a=>!a.done&&a.date<t).sort((x,y)=>y.date.localeCompare(x.date));
 const past=s.appts.filter(a=>a.done).sort((x,y)=>y.date.localeCompare(x.date)).slice(0,20);
 const row=(a,k)=>{
  const d=diff(a.date,t);const lab=k==='past'?'সম্পন্ন':d<0?bn(-d)+' দিন আগে':d===0?'আজ':d===1?'আগামীকাল':bn(d)+' দিন পরে';
  const cls=k==='past'?'ok':d<0?'bad':d<=1?'warn':'info';
  return '<div class="p88-li '+cls+'"><div class="p88-date"><b>'+bn(parse(a.date).getDate())+'</b><span>'+P.MONTHS[parse(a.date).getMonth()].slice(0,3)+'</span></div><div class="grow"><b>'+esc(a.title)+'</b><small>'+esc(a.person)+(a.time?' • '+esc(a.time):'')+(a.place?' • '+esc(a.place):'')+'</small>'+(a.note?'<small>'+esc(a.note)+'</small>':'')+'</div><span class="p88-pill '+cls+'">'+lab+'</span><div class="p88-li-act">'+(k!=='past'?'<button class="p88-ic" title="সম্পন্ন" data-a="adone" data-id="'+a.id+'">✓</button>':'<button class="p88-ic" title="ফিরিয়ে নিন" data-a="aundo" data-id="'+a.id+'">↺</button>')+'<button class="p88-ic" title="সম্পাদনা" data-a="aedit" data-id="'+a.id+'">✎</button><button class="p88-ic danger" title="মুছুন" data-a="adel" data-id="'+a.id+'">🗑</button></div></div>';
 };
 b.innerHTML='<div class="p88-row between"><h3 class="p88-h3 m0">আসন্ন অ্যাপয়েন্টমেন্ট</h3><button class="p88-btn" data-a="anew">＋ নতুন</button></div>'+
  (up.length?'<div class="p88-card"><div class="p88-list">'+up.map(a=>row(a,'up')).join('')+'</div></div>':'<div class="p88-empty"><div class="p88-empty-ic">🩺</div><b>কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই</b><p>ডাক্তার দেখানোর তারিখ যোগ করলে আগে থেকে মনে করিয়ে দেওয়া হবে।</p></div>')+
  (missed.length?'<h4 class="p88-gh pad">সময় পেরিয়ে গেছে, সম্পন্ন চিহ্ন দেওয়া হয়নি</h4><div class="p88-card"><div class="p88-list">'+missed.map(a=>row(a,'miss')).join('')+'</div></div>':'')+
  (past.length?'<h4 class="p88-gh pad">সম্পন্ন</h4><div class="p88-card"><div class="p88-list">'+past.map(a=>row(a,'past')).join('')+'</div></div>':'');
}

const actions={
 pick(d){person=d.n;P.rerender()},
 dob(){
  const cur=P.people().find(x=>x.name===person);
  const o=P.modal('<h3 class="p88-h3">'+esc(person)+' — জন্মতারিখ</h3>'+P.field('dob-in','জন্মতারিখ','date',cur&&cur.dob,'max="'+today()+'"')+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="dob-ok">সংরক্ষণ</button></div>');
  o.querySelector('#dob-ok').onclick=()=>{const v=P.val('dob-in');if(!P.validDate(v))return P.toast('সঠিক তারিখ দিন।','warn');P.setDob(person,v);P.close();P.rerender()};
 },
 gen(){
  const cur=P.people().find(x=>x.name===person);if(!cur||!cur.dob)return;
  const have=recsOf(person).filter(v=>!v.custom);
  /* জন্মতারিখ বদলালে এখনো দেওয়া হয়নি এমন টিকার তারিখ নতুন করে বসানো হয় */
  have.forEach(v=>{if(v.given)return;const row=SCHED.find(r=>r.g===v.group);if(row)v.due=dueFor(cur.dob,row)});
  const n=generate(person,cur.dob);P.save();
  P.toast(n?bn(n)+'টি টিকা যোগ হয়েছে।':'সূচি হালনাগাদ হয়েছে।','ok');P.rerender();
 },
 addv(){
  const o=P.modal('<h3 class="p88-h3">অন্য টিকা — '+esc(person)+'</h3>'+P.field('vx-name','টিকার নাম','text','','placeholder="যেমন: টাইফয়েড, হেপাটাইটিস এ, ফ্লু"')+P.field('vx-due','নির্ধারিত তারিখ','date',today())+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="vx-ok">যোগ করুন</button></div>');
  o.querySelector('#vx-ok').onclick=()=>{const n=P.val('vx-name'),d=P.val('vx-due');if(!n||!P.validDate(d))return P.toast('নাম ও তারিখ দিন।','warn');st().vax.push({id:uid('vx'),person,name:n,group:OTHER,due:d,given:'',custom:true});P.save();P.close();P.rerender()};
 },
 give(d){
  const v=st().vax.find(x=>x.id===d.id);if(!v)return;
  const o=P.modal('<h3 class="p88-h3">টিকা দেওয়া হয়েছে</h3><p class="p88-p">'+esc(v.name)+'</p>'+P.field('gv-date','যেদিন দেওয়া হয়েছে','date',today(),'max="'+today()+'"')+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="gv-ok">নিশ্চিত</button></div>');
  o.querySelector('#gv-ok').onclick=()=>{const x=P.val('gv-date');if(!P.validDate(x))return P.toast('সঠিক তারিখ দিন।','warn');v.given=x;P.save();P.close();P.toast('সংরক্ষিত হয়েছে।','ok');P.rerender()};
 },
 undo(d){const v=st().vax.find(x=>x.id===d.id);if(v){v.given='';P.save();P.rerender()}},
 delv(d){const v=st().vax.find(x=>x.id===d.id);if(!v)return;P.confirm('“'+v.name+'” তালিকা থেকে মুছে ফেলবেন?','মুছুন',()=>{const s=st();s.vax=s.vax.filter(x=>x.id!==d.id);P.save();P.rerender()})},
 anew(){apptForm()},
 aedit(d){const a=st().appts.find(x=>x.id===d.id);if(a)apptForm(a)},
 adone(d){const a=st().appts.find(x=>x.id===d.id);if(a){a.done=true;P.save();P.toast('সম্পন্ন চিহ্ন দেওয়া হয়েছে।','ok');P.rerender()}},
 aundo(d){const a=st().appts.find(x=>x.id===d.id);if(a){a.done=false;P.save();P.rerender()}},
 adel(d){const a=st().appts.find(x=>x.id===d.id);if(!a)return;P.confirm('“'+a.title+'” মুছে ফেলবেন?','মুছুন',()=>{const s=st();s.appts=s.appts.filter(x=>x.id!==d.id);P.save();P.rerender()})},
 view(d){view=d.v;P.rerender()}
};

P.reg({id:'v88vax',ic:'💉',t:'টিকা ও ডাক্তার',short:'টিকা ও ডাক্তার',d:'শিশুর টিকার সূচি, অন্য টিকা ও ডাক্তারের অ্যাপয়েন্টমেন্ট এক জায়গায়।',eyebrow:'স্বাস্থ্য সুরক্ষা',
 render(b){
  const toggle='<div class="p88-seg" role="tablist"><button type="button" role="tab" class="'+(view==='vax'?'on':'')+'" data-a="view" data-v="vax">💉 টিকা</button><button type="button" role="tab" class="'+(view==='appt'?'on':'')+'" data-a="view" data-v="appt">🩺 অ্যাপয়েন্টমেন্ট</button></div>';
  const inner=document.createElement('div');
  b.innerHTML=toggle;b.appendChild(inner);
  (view==='vax'?renderVax:renderAppt)(inner);
  b.onclick=e=>{const x=e.target.closest('[data-a]');if(!x||!actions[x.dataset.a])return;actions[x.dataset.a](x.dataset,x)};
 }});

/* সতর্কবার্তা */
P.alertSrc.vax=function(out,t,ok){
 if(!ok('v88vax'))return;
 const s=st(),byPerson={};
 s.vax.forEach(v=>{
  if(v.given)return;const d=diff(v.due,t);
  if(d<0){byPerson[v.person]=(byPerson[v.person]||0)+1}
  else if(d<=7)out.push({lvl:d<=1?'warn':'info',ic:'💉',text:v.person+' — '+v.name.split(' (')[0]+(d===0?' আজ':' '+bn(d)+' দিন পরে'),page:'v88vax',days:d});
 });
 Object.keys(byPerson).forEach(n=>out.push({lvl:'bad',ic:'💉',text:n+' — '+bn(byPerson[n])+'টি টিকার নির্ধারিত সময় পেরিয়েছে',page:'v88vax',days:-1}));
};
P.alertSrc.appts=function(out,t,ok){
 if(!ok('v88vax'))return;
 st().appts.forEach(a=>{
  if(a.done)return;const d=diff(a.date,t);
  if(d>=0&&d<=2)out.push({lvl:d===0?'warn':'info',ic:'🩺',text:a.title+' — '+a.person+(d===0?' আজ':d===1?' আগামীকাল':' ২ দিন পরে')+(a.time?' ('+a.time+')':''),page:'v88vax',days:d});
 });
};
})();
