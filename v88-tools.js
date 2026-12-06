/* v88 — সর্বত্র খোঁজা (Ctrl/⌘+K), ভূমিকা ও অনুমতি, হোমের "আজকের নজর" উইজেট */
(function(){
'use strict';
const P=window.P88;if(!P)return;
const {esc,bn,today,dateBN,money}=P;
const st=()=>P.S();

/* ========================= সর্বত্র খোঁজা ========================= */
const norm=s=>String(s==null?'':s).toLowerCase().normalize('NFC');
const flat=o=>{if(o==null)return '';if(typeof o==='string')return o.indexOf('img_')===0?'':o;if(typeof o==='number')return String(o);if(Array.isArray(o))return o.map(flat).join(' ');if(typeof o==='object')return Object.keys(o).filter(k=>!/^(id|p|pass|password|hash|salt|photo|deleted|createdAt|createdBy|editHistory)$/i.test(k)).map(k=>flat(o[k])).join(' ');return ''};
function build(){
 const idx=[];const D=typeof db!=='undefined'?db:{};
 const add=(ic,group,title,sub,page,hay)=>{title=String(title||'').trim();if(!title)return;idx.push({ic,group,title,sub:sub||'',page,hay:norm(title+' '+(sub||'')+' '+(hay||''))})};
 /* অ্যাপের অংশ */
 document.querySelectorAll('#app .nav button[id^="n-"]').forEach(b=>{if(b.style.display==='none')return;const t=b.textContent.trim();add('🧭','অংশ',t,'খুলুন',b.id.slice(2),'')});
 (D.members||[]).forEach(m=>add('👤','সদস্য',m.name,[m.rel,m.phone].filter(Boolean).join(' • '),'family',flat(m)));
 (D.expenses||[]).filter(x=>x&&!x.deletedAt&&!x.deleted).forEach(x=>add(x.type==='income'?'💰':'🛒',x.type==='income'?'আয়':'খরচ',(x.title||x.category||'')+' — '+money(x.amount),[P.dateOf(x)?dateBN(P.dateOf(x)):'',x.note].filter(Boolean).join(' • '),'more',flat(x)));
 (D.events||[]).concat(D.calendarEvents||[]).forEach(e=>add('📅','ইভেন্ট',e.title,String(e.date||e.start||'').slice(0,10),'calendar',flat(e)));
 (D.diaryEntries||[]).filter(x=>!x.deleted).forEach(x=>add('📝','ডায়েরি',x.title,String(x.date||'').slice(0,10),'diary',flat(x)));
 (D.memories||[]).forEach(x=>add('📸','স্মৃতি',x.title,x.desc,'memory',flat(x)));
 (D.novels||[]).forEach(x=>add('📚','উপন্যাস',x.title,x.author,'novels',flat(x)));
 (D.educationRecords||[]).forEach(x=>add('🎓','শিক্ষা',x.title||x.name,'','education',flat(x)));
 ((D.v38&&D.v38.tasks)||[]).forEach(x=>add(x.done?'✅':'☑️','কাজ',x.text,x.who||'','tasks',flat(x)));
 ((D.v39&&D.v39.reminders)||[]).forEach(x=>add('⏰','স্মরণিকা',x.title||x.text,'','reminders',flat(x)));
 /* জীবন-সহায়ক */
 try{const ld=(D.life86&&D.life86.data)||{};Object.keys(ld).forEach(sec=>{(ld[sec]||[]).filter(r=>r&&!r.deleted).forEach(r=>{
  const ttl=r.name||r.title||r.who||r.item||r.dest||r.menu||r.person||r.vehicle||r.kind||'';
  if(sec==='vault')return;add('🗂','জীবন-সহায়ক',ttl,secLabel(sec),'life86',flat(r))})})}catch(e){}
 /* কাজ ও শেখা */
 try{const w=D.work85||{};Object.keys(w).forEach(k=>{if(!Array.isArray(w[k]))return;w[k].forEach(r=>{if(r&&typeof r==='object'&&!r.deleted){const ttl=r.title||r.name||r.client||r.text||'';add('💼','কাজ ও শেখা',ttl,'','work85',flat(r))}})})}catch(e){}
 /* v88 */
 const s=st();
 if(s){
  s.vax.forEach(v=>add('💉','টিকা',v.person+' — '+v.name,v.given?'দেওয়া হয়েছে':'নির্ধারিত '+dateBN(v.due),'v88vax',''));
  s.appts.forEach(a=>add('🩺','ডাক্তার',a.title,a.person+' • '+dateBN(a.date),'v88vax',flat(a)));
  s.bills.forEach(b=>add('🧾','বিল / কিস্তি',b.title,money(b.amount),'v88bill',flat(b)));
  s.albums.forEach(a=>{add('🖼','অ্যালবাম',a.title,bn(a.photos.length)+'টি ছবি','v88album','');a.photos.forEach(p=>{if(p.cap)add('🖼','ছবি',p.cap,a.title,'v88album','')})});
  P.birthdays().forEach(e=>add('🎂','জন্মদিন',e.name,e.type,'v88bday',''));
 }
 return idx;
}
const SECL={docs:'ডকুমেন্ট',emerg:'জরুরি তথ্য',debts:'ঋণ ও কিস্তি',assets:'সম্পদ',inv:'ইনভয়েস',util:'ইউটিলিটি',repair:'মেরামত',vehicle:'যানবাহন',health:'স্বাস্থ্য',meds:'ওষুধ',meal:'মিল',shop:'বাজার',habit:'অভ্যাস',travel:'ভ্রমণ',contact:'কন্টাক্ট'};
function secLabel(k){return SECL[k]||'জীবন-সহায়ক'}
let idx=[],sel=0,shown=[];
function mark(text,q){
 const t=String(text),lt=norm(t),i=lt.indexOf(q);
 if(i<0||!q)return esc(t);
 return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length));
}
function run(q){
 const o=document.getElementById('p88-search');if(!o)return;
 const box=o.querySelector('.p88-s-res');q=norm(q).trim();
 if(!q){
  const quick=idx.filter(x=>x.group==='অংশ').slice(0,12);
  shown=quick;
  box.innerHTML='<p class="p88-s-hint">লিখুন—সদস্য, খরচ, ইভেন্ট, ডায়েরি, বিল, টিকা, ছবির ক্যাপশন সবকিছুতে খোঁজা হবে।</p><div class="p88-s-group">দ্রুত যান</div>'+quick.map((r,i)=>row(r,i,q)).join('');
  sel=0;hl();return;
 }
 const words=q.split(/\s+/).filter(Boolean);
 const hits=[];
 idx.forEach(r=>{
  if(!words.every(w=>r.hay.indexOf(w)>=0))return;
  let sc=0;const lt=norm(r.title);
  words.forEach(w=>{const p=lt.indexOf(w);sc+=p===0?30:p>0?18:6});
  if(r.group==='অংশ')sc+=4;
  hits.push([sc,r]);
 });
 hits.sort((a,b)=>b[0]-a[0]);
 const per={};shown=[];
 hits.forEach(([,r])=>{per[r.group]=(per[r.group]||0)+1;if(per[r.group]<=6&&shown.length<40)shown.push(r)});
 if(!shown.length){box.innerHTML='<div class="p88-s-empty">“'+esc(q)+'” নিয়ে কিছু পাওয়া যায়নি।</div>';sel=0;return}
 let html='',g='';shown.forEach((r,i)=>{if(r.group!==g){g=r.group;html+='<div class="p88-s-group">'+esc(g)+'</div>'}html+=row(r,i,words[0])});
 box.innerHTML=html;sel=0;hl();
}
function row(r,i,q){return '<button type="button" class="p88-s-row" data-i="'+i+'"><span class="ic">'+r.ic+'</span><span class="tx"><b>'+mark(r.title,q)+'</b>'+(r.sub?'<small>'+esc(r.sub)+'</small>':'')+'</span><span class="go">↵</span></button>'}
function hl(){const o=document.getElementById('p88-search');if(!o)return;o.querySelectorAll('.p88-s-row').forEach((b,i)=>{b.classList.toggle('on',i===sel);if(i===sel)b.scrollIntoView({block:'nearest'})})}
function pick(i){const r=shown[i];if(!r)return;closeSearch();if(typeof window.show==='function')window.show(r.page)}
function closeSearch(){const o=document.getElementById('p88-search');if(o)o.remove();document.body.classList.remove('p88-lock')}
P.openSearch=function(prefill){
 if(!P.me())return;
 closeSearch();P.close(true);
 idx=build();
 const o=document.createElement('div');o.id='p88-search';o.className='p88-overlay in';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','সর্বত্র খুঁজুন');
 o.innerHTML='<div class="p88-s-box"><div class="p88-s-in"><span aria-hidden="true">🔍</span><input type="search" placeholder="সদস্য, খরচ, ইভেন্ট, বিল, ছবি… খুঁজুন" autocomplete="off" aria-label="খুঁজুন"><kbd>Esc</kbd></div><div class="p88-s-res" role="listbox"></div></div>';
 document.body.appendChild(o);document.body.classList.add('p88-lock');
 const inp=o.querySelector('input');inp.value=prefill||'';
 inp.addEventListener('input',()=>run(inp.value));
 inp.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(shown.length-1,sel+1);hl()}
  else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);hl()}
  else if(e.key==='Enter'){e.preventDefault();pick(sel)}
  else if(e.key==='Escape'){closeSearch()}
 });
 o.addEventListener('mousedown',e=>{if(e.target===o)closeSearch()});
 o.addEventListener('click',e=>{const r=e.target.closest('.p88-s-row');if(r)pick(Number(r.dataset.i))});
 run(inp.value);setTimeout(()=>inp.focus(),30);
};
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='k'){e.preventDefault();document.getElementById('p88-search')?closeSearch():P.openSearch()}
});
/* হেডারের বিদ্যমান সার্চ বক্সে ফোকাস করলে নতুন সার্চ খোলে */
document.addEventListener('focusin',e=>{
 const t=e.target;
 if(t&&t.id==='ui56GlobalSearch'&&P.me()){const v=t.value;t.blur();t.value='';P.openSearch(v)}
});

/* ========================= ভূমিকা ও অনুমতি ========================= */
const ROLES=[
 {id:'admin',n:'অ্যাডমিন',ic:'👑',d:'সবকিছু দেখা ও বদলানো'},
 {id:'parent',n:'অভিভাবক',ic:'🛡️',d:'প্রায় সবকিছু—শুধু অনুমতি-ব্যবস্থাপনা ছাড়া'},
 {id:'member',n:'সদস্য',ic:'👤',d:'আর্থিক ও গোপনীয় অংশ ছাড়া সব'},
 {id:'child',n:'শিশু / কিশোর',ic:'🧒',d:'শুধু শেখা, স্মৃতি, ছবি, জন্মদিন ও ইসলামিক অংশ'}
];
const FIN=['hisab','more','reports','backup','v88bill','v88budget','v88week','familyManagement','life86','work85'];
const CHILD_OK=['home','family','calendar','memory','novels','chat','education','islamic','tasks','diary','v88album','v88bday','profile','settings','reminders'];
function pageList(){
 const out=[];
 document.querySelectorAll('#app .nav button[id^="n-"]').forEach(b=>{const id=b.id.slice(2);if(['home','profile','settings'].includes(id))return;out.push({id,t:b.textContent.trim()||id})});
 P.order.forEach(id=>{if(id==='v88roles'||out.some(x=>x.id===id))return;out.push({id,t:P.pages[id].t})});
 /* হোম-কার্ড থেকে যাওয়া যায় কিন্তু নেভে নেই এমন কিছু পেজ */
 [['hisab','হিসাব'],['more','হিসাব (লেনদেন)'],['reports','রিপোর্ট'],['backup','ব্যাকআপ'],['education','শিক্ষা'],['islamic','ইসলামিক'],['novels','উপন্যাস'],['chat','ফ্যামিলি চ্যাট'],['familyManagement','পারিবারিক ব্যবস্থাপনা'],['reminders','স্মরণিকা ও অ্যালার্ম'],['diary','ডায়েরি'],['memory','স্মৃতি'],['tasks','কাজের তালিকা'],['family','পরিবার'],['health','স্বাস্থ্য'],['calendar','ক্যালেন্ডার']].forEach(([id,t])=>{if(!out.some(x=>x.id===id))out.push({id,t})});
 return out;
}
function presetBlocked(role){
 const all=pageList().map(x=>x.id);
 if(role==='admin'||role==='parent')return [];
 if(role==='member')return all.filter(id=>FIN.includes(id));
 return all.filter(id=>!CHILD_OK.includes(id));
}
function users(){
 const list=((typeof db!=='undefined'&&db.users)||[]).map(u=>({u:u.u,name:u.name||u.u,role:u.role}));
 return list;
}
function renderRoles(b){
 if(!P.isAdmin()){b.innerHTML='<div class="p88-empty"><div class="p88-empty-ic">⛔</div><b>শুধু অ্যাডমিন এখানে আসতে পারেন</b></div>';return}
 const s=st();const us=users();
 b.innerHTML='<div class="p88-banner">🔐 যেসব সদস্য এই অ্যাপে লগইন করেন, তাদের কে কোন অংশ দেখতে পারবেন তা এখান থেকে ঠিক করুন।<br><small>⚠️ মনে রাখবেন: এটি অ্যাপের ভেতরের নিয়ন্ত্রণ। ডেটা এখনো ব্রাউজারে (লোকাল) থাকে, তাই এটি সার্ভার-স্তরের নিরাপত্তা নয়। কঠোর গোপনীয়তার জন্য আলাদা অ্যাকাউন্ট ও Supabase RLS ব্যবহার করুন।</small></div>'+
 '<div class="p88-rolegrid">'+ROLES.map(r=>'<div class="p88-card role"><div class="p88-role-ic">'+r.ic+'</div><b>'+r.n+'</b><small>'+r.d+'</small></div>').join('')+'</div>'+
 (us.length?'<section class="p88-card"><h4 class="p88-gh">সদস্যের অ্যাকাউন্ট</h4><div class="p88-list">'+us.map(x=>{
  const pr=s.perms[x.u];const role=x.role==='admin'?'admin':(pr&&pr.role)||'parent';
  return '<div class="p88-li"><div class="p88-avatar">'+esc(String(x.name).trim().charAt(0))+'</div><div class="grow"><b>'+esc(x.name)+'</b><small>@'+esc(x.u)+'</small></div>'+(x.role==='admin'?'<span class="p88-pill ok">👑 অ্যাডমিন</span>':'<select class="p88-sel" data-u="'+esc(x.u)+'" data-a="role">'+ROLES.filter(r=>r.id!=='admin').map(r=>'<option value="'+r.id+'"'+(r.id===role?' selected':'')+'>'+r.ic+' '+r.n+'</option>').join('')+'</select>'+(x.role!=='admin'?'<button class="p88-ic" title="অংশ বেছে নিন" data-a="custom" data-u="'+esc(x.u)+'">⚙</button>':''))+'</div>'}).join('')+'</div></section>':'<div class="p88-empty"><div class="p88-empty-ic">👥</div><b>এখনো অন্য কোনো অ্যাকাউন্ট নেই</b><p>সেটিংস → “Family Accounts” থেকে সদস্যের অ্যাকাউন্ট যোগ করুন, তারপর এখানে তাদের ভূমিকা ঠিক করুন।</p></div>')+
 '<p class="p88-note">ℹ️ “অভিভাবক” সবকিছু দেখেন। “সদস্য” আর্থিক ও গোপনীয় অংশ (হিসাব, বিল, বাজেট, রিপোর্ট, ব্যাকআপ, জীবন-সহায়ক, কাজ ও শেখা) দেখেন না। “শিশু” শুধু নির্বাচিত নিরাপদ অংশ দেখেন। ⚙ চেপে যেকোনো সদস্যের জন্য নিজের মতো করে অংশ বেছে নিতে পারবেন।</p>';
 b.onchange=e=>{const t=e.target.closest('[data-a="role"]');if(!t)return;const u=t.dataset.u,role=t.value;s.perms[u]={role,blocked:presetBlocked(role)};P.save();P.toast('ভূমিকা বদলেছে।','ok');P.applyPerms();P.ensureNav()};
 b.onclick=e=>{const t=e.target.closest('[data-a="custom"]');if(t)customForm(t.dataset.u)};
}
function customForm(u){
 const s=st();const pr=s.perms[u]||{role:'parent',blocked:[]};const bl=new Set(pr.blocked||[]);
 const o=P.modal('<h3 class="p88-h3">'+esc(u)+' — কোন অংশ দেখতে পারবেন</h3><p class="p88-muted">টিক দেওয়া অংশ দেখা যাবে।</p><div class="p88-checks">'+pageList().map(p=>'<label class="p88-check"><input type="checkbox" data-pg="'+esc(p.id)+'"'+(bl.has(p.id)?'':' checked')+'><span>'+esc(p.t)+'</span></label>').join('')+'</div><div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="cu-ok">সংরক্ষণ</button></div>',{wide:1});
 o.querySelector('#cu-ok').onclick=()=>{const blocked=[];o.querySelectorAll('[data-pg]').forEach(c=>{if(!c.checked)blocked.push(c.dataset.pg)});s.perms[u]={role:pr.role||'parent',blocked,custom:true};P.save();P.close();P.toast('সংরক্ষিত হয়েছে।','ok');P.applyPerms();P.ensureNav()};
}
P.reg({id:'v88roles',ic:'🔐',t:'ভূমিকা ও অনুমতি',short:'অনুমতি',d:'কে কোন অংশ দেখতে পারবেন—অভিভাবক, সদস্য ও শিশুর জন্য আলাদা নিয়ম।',eyebrow:'নিয়ন্ত্রণ',render:renderRoles});

/* ========================= হোমের "আজকের নজর" ========================= */
function homeWidget(){
 const content=document.getElementById('content');if(!content||!P.me())return;
 const anchor=content.querySelector('.dashboardStats58');
 let w=document.getElementById('v88home');
 if(!anchor){if(w&&!content.contains(w))w.remove();return}
 if(w&&anchor.nextElementSibling===w&&w.dataset.sig===sig())return;
 const al=P.alerts();
 const html=wHtml(al);
 if(!w){w=document.createElement('section');w.id='v88home';w.className='p88-home'}
 w.dataset.sig=sig();w.innerHTML=html;
 anchor.parentNode.insertBefore(w,anchor.nextSibling);
}
function sig(){const s=st();return today()+'|'+(s?JSON.stringify([s.vax.length,s.appts.length,s.bills.length,s.bdays.length,s.budget,s.notified]):'')+'|'+((typeof Notification!=='undefined')?Notification.permission:'x')+'|'+(P.blockedSet().size)+'|'+((typeof db!=='undefined'&&db.expenses)?db.expenses.length:0)+'|'+P.S().bills.reduce((a,b)=>a+Object.keys(b.pays||{}).length,0)+'|'+P.S().vax.filter(v=>v.given).length}
function wHtml(al){
 const shown=al.slice(0,6);
 const quick=[['v88vax','💉','টিকা ও ডাক্তার'],['v88bill','🧾','বিল ও কিস্তি'],['v88budget','📊','বাজেট'],['v88bday','🎂','জন্মদিন'],['v88album','🖼','ফটো অ্যালবাম'],['v88week','📋','সাপ্তাহিক রিপোর্ট']].filter(q=>P.allowed(q[0]));
 const canNotify=('Notification' in window)&&Notification.permission==='default';
 return '<div class="p88-home-head"><div><span class="p88-eyebrow">পরিবার প্লাস</span><h3>আজকের নজর</h3></div><button type="button" class="p88-btn ghost sm" data-p88-search>🔍 খুঁজুন <kbd>Ctrl K</kbd></button></div>'+
 (shown.length?'<div class="p88-alerts">'+shown.map(a=>'<button type="button" class="p88-al '+a.lvl+'" data-p88-go="'+a.page+'"><span class="ic">'+a.ic+'</span><span class="tx">'+esc(a.text)+'</span><span class="ar">›</span></button>').join('')+'</div>'+(al.length>shown.length?'<p class="p88-muted center">আরও '+bn(al.length-shown.length)+'টি বিষয় আছে।</p>':''):'<div class="p88-allgood">✨ আজ সবকিছু ঠিকঠাক—কোনো জরুরি বিষয় নেই।</div>')+
 '<div class="p88-quick">'+quick.map(q=>'<button type="button" class="p88-q" data-p88-go="'+q[0]+'"><span>'+q[1]+'</span>'+esc(q[2])+'</button>').join('')+'</div>'+
 (canNotify?'<button type="button" class="p88-link" data-p88-notify>🔔 গুরুত্বপূর্ণ বিষয়ে ব্রাউজার নোটিফিকেশন চালু করুন</button>':'');
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-p88-search]')){P.openSearch();return}
 if(e.target.closest('[data-p88-notify]')){P.notifyOn()}
});
P.onMutate=function(force){
 if(force){const w=document.getElementById('v88home');if(w)w.dataset.sig=''}
 try{homeWidget()}catch(e){console.warn('v88 home',e)}
};
})();
