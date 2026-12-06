/* Amader Poribar v85 — কাজ ও শেখা: কাজের সময় ট্র্যাকার, শেখার ডায়েরি, ক্লাস রুটিন, ভিডিও প্রজেক্ট */
(function(){
'use strict';
const DEF_CATS=['এডিটিং','শুটিং','কালার গ্রেডিং','সাউন্ড ও মিক্সিং','ক্লাস নেওয়া','মিটিং','অন্যান্য দায়িত্ব'];
const DEF_PLACES=['অফিস','লোকেশন (শুটিং)','বাসা','ক্লাসরুম','অন্যত্র'];
const DEF_LCATS=['ভিডিও এডিটিং','সিনেমাটোগ্রাফি','কম্পিউটার','ইংরেজি','কুরআন ও দ্বীন','জীবনদক্ষতা','অন্যান্য'];
const STAGES=['পরিকল্পনা','শুটিং','এডিটিং','রিভিউ','ডেলিভারি হয়েছে'];
const DAYS=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const GEAR=['ক্যামেরা বডি','লেন্স','ব্যাটারি (চার্জ দেওয়া)','মেমোরি কার্ড','মাইক্রোফোন','ট্রাইপড / গিম্বল','লাইট','হার্ড ড্রাইভ'];
const STEPS=[1,3,7,30];
const MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const dd=(a,b)=>Math.round((new Date(a+'T00:00:00')-new Date(b+'T00:00:00'))/864e5);
const dateBN=s=>{if(!s)return '—';const [y,m,d]=s.split('-').map(Number);return bn(d)+'/'+bn(m)+'/'+bn(y)};
const hm=min=>{min=Math.round(min||0);const h=Math.floor(min/60),m=min%60;return (h?bn(h)+' ঘণ্টা ':'')+((m||!h)?bn(m)+' মিনিট':'')};
const hmS=min=>{min=Math.round(min||0);const h=Math.floor(min/60),m=min%60;return (h?bn(h)+'ঘ ':'')+bn(m)+'মি'};
const clk=ms=>{const s=Math.floor(ms/1000);return pad(Math.floor(s/3600)).replace(/\d/g,x=>bn(x))+':'+pad(Math.floor(s%3600/60)).replace(/\d/g,x=>bn(x))+':'+pad(s%60).replace(/\d/g,x=>bn(x))};
const toMin=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
const span=(a,b)=>{let x=toMin(a),y=toMin(b);if(y<=x)y+=1440;return y-x};
const uid=p=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const who=()=>{try{return (typeof me!=='undefined'&&me)?(me.u||me.name||''):''}catch(e){return ''}};
const opts=(list,sel)=>list.map(x=>`<option${x===sel?' selected':''}>${esc(x)}</option>`).join('');
const sv=()=>{if(typeof window.save==='function')window.save()};
const list2=t=>String(t||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean);

function S(){
 if(typeof db==='undefined'||!db)return null;
 const w=db.work85=(db.work85&&typeof db.work85==='object')?db.work85:{};
 ['entries','learn','classes','todos','projects','shoots','gear'].forEach(k=>{if(!Array.isArray(w[k]))w[k]=[]});
 ['attendance','dayRating'].forEach(k=>{if(!w[k]||typeof w[k]!=='object'||Array.isArray(w[k]))w[k]={}});
 const st=w.settings=Object.assign({target:8,rate:0,learnGoal:20,alerts:false},w.settings||{});
 [['cats',DEF_CATS],['places',DEF_PLACES],['lcats',DEF_LCATS]].forEach(([k,d])=>{if(!Array.isArray(st[k])||!st[k].length)st[k]=d.slice()});
 if(!w.gear.length&&!w.gearInit){w.gearInit=true;w.gear=GEAR.map(n=>({id:uid('g'),name:n,checked:false}))}
 return w;
}

const W={tab:'today',day:null,month:null,editId:null,editLearn:null,q:'',active:false};
window.W85=W;
let tick=null;

function render(c){
 c=c||document.getElementById('content');if(!c)return;
 const s=S();
 if(!s){c.innerHTML='<div class="w85"><div class="w85-card">ডেটা লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।</div></div>';return}
 const tabs=[['today','⏱ আজ'],['learn','📚 শেখা'],['project','🎬 প্রজেক্ট'],['report','📊 রিপোর্ট'],['settings','⚙ সেটিংস']];
 const body={today:tToday,learn:tLearn,project:tProject,report:tReport,settings:tSettings}[W.tab](s);
 c.innerHTML=`<div class="w85"><div class="w85-head"><div><h2>কাজ ও শেখা</h2><p>কাজের সময়, শেখা বিষয়, ক্লাস ও প্রজেক্ট—এক জায়গায়।</p></div><button class="secondary" onclick="goBack()">← পিছনে</button></div>
 <div class="w85-tabs">${tabs.map(t=>`<button class="${W.tab===t[0]?'on':''}" onclick="W85.go('${t[0]}')">${t[1]}</button>`).join('')}</div>${body}</div>`;
 startTick();
}
W.go=t=>{W.tab=t;render();window.scrollTo(0,0)};
const R=()=>render();

/* ---------- আজ ---------- */
const pname=(s,id)=>{const p=s.projects.find(x=>x.id===id);return p?p.name:''};
const projOpts=(s,sel)=>'<option value="">— প্রজেক্ট নেই —</option>'+s.projects.filter(p=>!p.deleted&&(p.stage!==STAGES[4]||p.id===sel)).map(p=>`<option value="${p.id}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join('');
const elapsed=t=>t.acc+(t.since?Date.now()-t.since:0);

function tToday(s){
 const d=W.day||today(),st=s.settings;
 const list=s.entries.filter(e=>!e.deleted&&e.date===d).sort((a,b)=>String(a.start).localeCompare(String(b.start)));
 const total=list.reduce((a,e)=>a+e.mins,0),target=st.target*60,pct=target?Math.min(100,Math.round(total/target*100)):0;
 const byCat={};list.forEach(e=>byCat[e.cat]=(byCat[e.cat]||0)+e.mins);
 const trash=s.entries.filter(e=>e.deleted);
 const t=s.timer;
 const ed=W.editId?s.entries.find(e=>e.id===W.editId):null;
 const timerCard=t?`<div class="w85-card w85-live"><b>🔴 চলছে: ${esc(t.task)}</b><div class="w85-muted">${esc(t.cat)} • ${esc(t.place)}${t.project?' • '+esc(pname(s,t.project)):''}</div>
  <div class="w85-clock" id="w85clock">${clk(elapsed(t))}</div>
  <div class="w85-row">${t.since?'<button onclick="W85.pause()">⏸ বিরতি</button>':'<button onclick="W85.resume()">▶ আবার চালু</button>'}<button class="primary" onclick="W85.stop()">⏹ থামান ও সেভ</button></div>
  <p class="w85-muted">অ্যাপ বন্ধ করলেও টাইমার চলতে থাকবে। খুললে সঠিক সময় দেখাবে।</p></div>`
 :`<div class="w85-card"><h3>টাইমার</h3><div class="w85-field"><label>কী কাজ করছেন</label><input id="w85Task" placeholder="যেমন: বিজ্ঞাপনের ভিডিও এডিট"></div>
  <div class="w85-grid"><div class="w85-field"><label>দায়িত্ব / ধরন</label><select id="w85Cat">${opts(st.cats)}</select></div><div class="w85-field"><label>কোথায়</label><select id="w85Place">${opts(st.places)}</select></div></div>
  <div class="w85-field"><label>প্রজেক্ট</label><select id="w85Proj">${projOpts(s,'')}</select></div>
  <div class="w85-clock">${clk(0)}</div><button class="primary w85-full" onclick="W85.start()">▶ শুরু করুন</button></div>`;
 const rating=s.dayRating[d]||0;
 return `<div class="w85-field w85-daybar"><label>তারিখ</label><input type="date" value="${d}" max="${today()}" onchange="W85.setDay(this.value)"></div>
 ${timerCard}
 <div class="w85-card"><div class="w85-row"><b>${d===today()?'আজকের':dateBN(d)+'-এর'} মোট</b><b class="w85-big">${hm(total)}</b></div>
  <div class="w85-bar"><i style="width:${pct}%"></i></div><div class="w85-muted">টার্গেট ${bn(st.target)} ঘণ্টা • ${bn(pct)}% পূরণ${total>target?' • বাড়তি '+hm(total-target):''}</div>
  ${Object.keys(byCat).map(k=>`<div class="w85-line"><span>${esc(k)}</span><span>${hm(byCat[k])}</span></div>`).join('')}
  <div class="w85-line"><span>আজ কেমন কাটল</span><span>${[1,2,3,4,5].map(n=>`<button class="w85-star${n<=rating?' on':''}" aria-label="${bn(n)} স্টার" onclick="W85.rate(${n})">★</button>`).join('')}</span></div></div>
 <div class="w85-card" id="w85form"><h3>${ed?'এন্ট্রি সম্পাদনা':'ম্যানুয়াল এন্ট্রি'}</h3>
  <div class="w85-grid"><div class="w85-field"><label>তারিখ</label><input type="date" id="w85mDate" max="${today()}" value="${ed?ed.date:d}"></div>
  <div class="w85-field"><label>বিরতি (মিনিট)</label><input type="number" id="w85mBrk" min="0" value="${ed?ed.breakMins||0:0}"></div>
  <div class="w85-field"><label>শুরুর সময়</label><input type="time" id="w85mS" value="${ed?ed.start:''}"></div>
  <div class="w85-field"><label>শেষের সময়</label><input type="time" id="w85mE" value="${ed?ed.end:''}"></div></div>
  <div class="w85-field"><label>কী কাজ করেছেন</label><input id="w85mTask" value="${ed?esc(ed.task):''}" placeholder="কাজের নাম"></div>
  <div class="w85-grid"><div class="w85-field"><label>দায়িত্ব / ধরন</label><select id="w85mCat">${opts(st.cats,ed&&ed.cat)}</select></div><div class="w85-field"><label>কোথায়</label><select id="w85mPlace">${opts(st.places,ed&&ed.place)}</select></div></div>
  <div class="w85-field"><label>প্রজেক্ট</label><select id="w85mProj">${projOpts(s,ed&&ed.project)}</select></div>
  <div class="w85-field"><label>নোট (ঐচ্ছিক)</label><input id="w85mNote" value="${ed?esc(ed.note||''):''}"></div>
  <div class="w85-row"><button class="primary" onclick="W85.saveEntry()">${ed?'পরিবর্তন সেভ':'এন্ট্রি যোগ'}</button>${ed?'<button class="secondary" onclick="W85.cancelEdit()">বাতিল</button>':''}</div></div>
 <div class="w85-card"><h3>${d===today()?'আজকের':dateBN(d)+'-এর'} এন্ট্রি (${bn(list.length)})</h3>${list.map(e=>`<div class="w85-item"><div><b>${esc(e.task)}</b><small>${esc(e.start)} – ${esc(e.end)} • ${esc(e.cat)} • ${esc(e.place)}${e.project?' • '+esc(pname(s,e.project)):''}${e.breakMins?' • বিরতি '+hmS(e.breakMins):''}${e.note?'<br>'+esc(e.note):''}</small></div><div class="w85-act"><span>${hmS(e.mins)}</span><button onclick="W85.edit('${e.id}')" aria-label="সম্পাদনা">✎</button><button onclick="W85.del('${e.id}')" aria-label="মুছুন">🗑</button></div></div>`).join('')||'<p class="w85-muted">এই দিনে কোনো এন্ট্রি নেই।</p>'}</div>
 ${trash.length?`<details class="w85-card"><summary>মুছে ফেলা এন্ট্রি (${bn(trash.length)})</summary>${trash.map(e=>`<div class="w85-item"><div><b>${esc(e.task)}</b><small>${dateBN(e.date)} • ${hmS(e.mins)}</small></div><div class="w85-act"><button onclick="W85.restore('${e.id}')">ফিরিয়ে আনুন</button><button onclick="W85.purge('${e.id}')">স্থায়ী মুছুন</button></div></div>`).join('')}</details>`:''}`;
}
W.setDay=v=>{if(v){W.day=v;R()}};
W.rate=n=>{const s=S(),d=W.day||today();s.dayRating[d]=s.dayRating[d]===n?0:n;sv();R()};
W.start=()=>{
 const s=S(),task=document.getElementById('w85Task').value.trim();
 if(!task)return alert('আগে কাজের নাম লিখুন।');
 if(s.timer)return;
 s.timer={task,cat:document.getElementById('w85Cat').value,place:document.getElementById('w85Place').value,project:document.getElementById('w85Proj').value,startedAt:Date.now(),acc:0,since:Date.now()};
 sv();R();
};
W.pause=()=>{const t=S().timer;if(t&&t.since){t.acc+=Date.now()-t.since;t.since=null;sv();R()}};
W.resume=()=>{const t=S().timer;if(t&&!t.since){t.since=Date.now();sv();R()}};
W.stop=()=>{
 const s=S(),t=s.timer;if(!t)return;
 const el=elapsed(t),mins=Math.round(el/60000);
 if(mins<1){if(!confirm('১ মিনিটের কম সময় সেভ হয় না। টাইমার বাদ দেবেন?'))return;s.timer=null;sv();R();return}
 const a=new Date(t.startedAt),b=new Date();
 s.entries.push({id:uid('w'),date:iso(a),start:pad(a.getHours())+':'+pad(a.getMinutes()),end:pad(b.getHours())+':'+pad(b.getMinutes()),mins,breakMins:Math.max(0,Math.round((Date.now()-t.startedAt-el)/60000)),task:t.task,cat:t.cat,place:t.place,project:t.project||'',note:'',source:'timer',deleted:false,createdAt:new Date().toISOString(),createdBy:who()});
 W.day=iso(a);s.timer=null;sv();R();
};
W.saveEntry=()=>{
 const s=S(),v=id=>document.getElementById(id).value.trim();
 const date=v('w85mDate'),st=v('w85mS'),en=v('w85mE'),brk=Math.max(0,Number(v('w85mBrk'))||0),task=v('w85mTask');
 if(!date||!st||!en||!task)return alert('তারিখ, শুরু, শেষ ও কাজের নাম দিন।');
 if(date>today())return alert('ভবিষ্যতের তারিখে এন্ট্রি দেওয়া যাবে না।');
 const sp=span(st,en),net=sp-brk;
 if(net<=0)return alert('বিরতি মোট সময়ের চেয়ে কম হতে হবে।');
 const a=toMin(st),b=a+sp;
 const clash=s.entries.find(e=>!e.deleted&&e.id!==W.editId&&e.date===date&&e.start&&e.end&&(()=>{const a2=toMin(e.start),b2=a2+span(e.start,e.end);return a<b2&&a2<b})());
 if(clash&&!confirm('এই সময়ের সঙ্গে "'+clash.task+'" এন্ট্রির সময় মিলে যাচ্ছে। তবুও সেভ করবেন?'))return;
 const data={date,start:st,end:en,mins:net,breakMins:brk,task,cat:v('w85mCat'),place:v('w85mPlace'),project:v('w85mProj'),note:v('w85mNote')};
 if(W.editId){const e=s.entries.find(x=>x.id===W.editId);if(e)Object.assign(e,data,{editedAt:new Date().toISOString()})}
 else s.entries.push(Object.assign({id:uid('w'),source:'manual',deleted:false,createdAt:new Date().toISOString(),createdBy:who()},data));
 W.editId=null;W.day=date;sv();R();
};
W.edit=id=>{W.editId=id;R();const f=document.getElementById('w85form');if(f)f.scrollIntoView({behavior:'smooth'})};
W.cancelEdit=()=>{W.editId=null;R()};
W.del=id=>{if(!confirm('এই এন্ট্রি মুছবেন? পরে "মুছে ফেলা এন্ট্রি" থেকে ফিরিয়ে আনা যাবে।'))return;const e=S().entries.find(x=>x.id===id);if(e){e.deleted=true;e.deletedAt=new Date().toISOString();sv();R()}};
W.restore=id=>{const e=S().entries.find(x=>x.id===id);if(e){e.deleted=false;delete e.deletedAt;sv();R()}};
W.purge=id=>{if(!confirm('স্থায়ীভাবে মুছে ফেলবেন? আর ফিরিয়ে আনা যাবে না।'))return;const s=S();s.entries=s.entries.filter(x=>x.id!==id);sv();R()};

/* ---------- শেখা ---------- */
function streak(s){
 const set=new Set(s.learn.filter(l=>!l.deleted).map(l=>l.date));let d=today(),n=0;
 if(!set.has(d))d=addDays(d,-1);
 while(set.has(d)){n++;d=addDays(d,-1)}return n;
}
function dueRev(s){
 const t=today(),out=[];
 s.learn.forEach(l=>{if(l.deleted)return;const done=l.revDone||{};for(const k of STEPS){if(done[k])continue;const due=addDays(l.date,k);if(due<=t)out.push({l,k,due});break}});
 return out.sort((a,b)=>a.due.localeCompare(b.due));
}
function tLearn(s){
 const st=s.settings,m=today().slice(0,7),t=today();
 const ed=W.editLearn?s.learn.find(x=>x.id===W.editLearn):null;
 const monthCount=s.learn.filter(l=>!l.deleted&&l.date.startsWith(m)).length;
 const gp=st.learnGoal?Math.min(100,Math.round(monthCount/st.learnGoal*100)):0;
 const q=W.q.toLowerCase();
 const items=s.learn.filter(l=>!l.deleted&&(!q||(l.subject+' '+l.note+' '+(l.tags||[]).join(' ')+' '+l.cat).toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt?.localeCompare(a.createdAt||'')).slice(0,60);
 const rev=dueRev(s);
 const todayCls=s.classes.filter(c=>c.day===new Date().getDay()).sort((a,b)=>a.start.localeCompare(b.start));
 const sched=[...s.classes].sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start));
 const todos=s.todos.filter(x=>!x.deleted).sort((a,b)=>(a.done-b.done)||a.due.localeCompare(b.due));
 return `<div class="w85-stats"><div class="w85-stat"><small>এ মাসে শেখা বিষয়</small><b>${bn(monthCount)}/${bn(st.learnGoal)}</b><div class="w85-bar"><i style="width:${gp}%"></i></div></div><div class="w85-stat"><small>পরপর শেখার দিন</small><b>${bn(streak(s))} দিন</b></div></div>
 <div class="w85-card"><h3>🔁 আজ পুনরালোচনা (${bn(rev.length)})</h3>${rev.map(({l,k,due})=>`<div class="w85-item"><div><b>${esc(l.subject)}</b><small>${bn(k)} দিনের পুনরালোচনা • ${dd(t,due)>0?bn(dd(t,due))+' দিন দেরি':'আজ'}</small></div><button onclick="W85.revDone('${l.id}',${k})">✓ করেছি</button></div>`).join('')||'<p class="w85-muted">আজ কোনো পুনরালোচনা বাকি নেই।</p>'}</div>
 <div class="w85-card" id="w85lform"><h3>${ed?'নোট সম্পাদনা':'আজ যা শিখলাম'}</h3>
  <div class="w85-grid"><div class="w85-field"><label>তারিখ</label><input type="date" id="w85lDate" max="${t}" value="${ed?ed.date:t}"></div><div class="w85-field"><label>ধরন</label><select id="w85lCat">${opts(st.lcats,ed&&ed.cat)}</select></div></div>
  <div class="w85-field"><label>বিষয়</label><input id="w85lSub" value="${ed?esc(ed.subject):''}" placeholder="যেমন: কালার গ্রেডিংয়ে LUT"></div>
  <div class="w85-field"><label>নোট</label><textarea id="w85lNote" rows="3" placeholder="কী শিখলেন">${ed?esc(ed.note||''):''}</textarea></div>
  <div class="w85-grid"><div class="w85-field"><label>কতটা বুঝেছি (১-৫)</label><select id="w85lRate">${[5,4,3,2,1].map(n=>`<option value="${n}"${(ed?ed.rating:4)===n?' selected':''}>${bn(n)}</option>`).join('')}</select></div><div class="w85-field"><label>সময় (মিনিট)</label><input type="number" id="w85lMin" min="0" value="${ed?ed.mins||0:0}"></div></div>
  <div class="w85-field"><label>ট্যাগ (কমা দিয়ে)</label><input id="w85lTags" value="${ed?esc((ed.tags||[]).join(', ')):''}"></div>
  <div class="w85-field"><label>লিংক (ঐচ্ছিক)</label><input id="w85lLink" value="${ed?esc(ed.link||''):''}" placeholder="https://"></div>
  <div class="w85-row"><button class="primary" onclick="W85.saveLearn()">${ed?'পরিবর্তন সেভ':'সংরক্ষণ'}</button>${ed?'<button class="secondary" onclick="W85.cancelLearn()">বাতিল</button>':''}</div></div>
 <div class="w85-card"><h3>শেখার তালিকা</h3><div class="w85-row"><input id="w85q" value="${esc(W.q)}" placeholder="বিষয়, নোট বা ট্যাগ খুঁজুন" onchange="W85.search(this.value)"><button onclick="W85.search(document.getElementById('w85q').value)">খুঁজুন</button></div>
  ${items.map(l=>`<div class="w85-item"><div><b>${esc(l.subject)}</b>${l.rating<=2?' <span class="w85-warn">আবার পড়ুন</span>':''}<small>${dateBN(l.date)} • ${esc(l.cat)} • বোঝা ${bn(l.rating)}/৫${l.mins?' • '+hmS(l.mins):''}${l.note?'<br>'+esc(l.note):''}${(l.tags||[]).length?'<br>'+l.tags.map(x=>'#'+esc(x)).join(' '):''}${/^https?:\/\//i.test(l.link||'')?'<br><a href="'+esc(l.link)+'" target="_blank" rel="noopener">লিংক খুলুন</a>':''}</small></div><div class="w85-act"><button onclick="W85.editL('${l.id}')" aria-label="সম্পাদনা">✎</button><button onclick="W85.delL('${l.id}')" aria-label="মুছুন">🗑</button></div></div>`).join('')||'<p class="w85-muted">কিছু পাওয়া যায়নি।</p>'}</div>
 <div class="w85-card"><h3>🏫 আজকের ক্লাস (${DAYS[new Date().getDay()]})</h3>${todayCls.map(c=>{const a=s.attendance[t+'|'+c.id];return `<div class="w85-item"><div><b>${esc(c.subject)}</b><small>${esc(c.start)} – ${esc(c.end)}${c.teacher?' • '+esc(c.teacher):''}${c.place?' • '+esc(c.place):''}</small></div><div class="w85-act"><button class="${a===true?'on':''}" onclick="W85.att('${c.id}',true)">✓ উপস্থিত</button><button class="${a===false?'on bad':''}" onclick="W85.att('${c.id}',false)">✗ অনুপস্থিত</button></div></div>`}).join('')||'<p class="w85-muted">আজ কোনো ক্লাস নেই।</p>'}</div>
 <div class="w85-card"><h3>ক্লাস রুটিন</h3><div class="w85-grid"><div class="w85-field"><label>বার</label><select id="w85cDay">${DAYS.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></div><div class="w85-field"><label>বিষয়</label><input id="w85cSub"></div><div class="w85-field"><label>শুরু</label><input type="time" id="w85cS"></div><div class="w85-field"><label>শেষ</label><input type="time" id="w85cE"></div><div class="w85-field"><label>শিক্ষক / কোর্স</label><input id="w85cT"></div><div class="w85-field"><label>জায়গা</label><input id="w85cP" placeholder="অনলাইন, মাদ্রাসা…"></div></div><button class="primary" onclick="W85.saveClass()">ক্লাস যোগ</button>
  ${sched.map(c=>`<div class="w85-item"><div><b>${DAYS[c.day]} • ${esc(c.subject)}</b><small>${esc(c.start)} – ${esc(c.end)}${c.teacher?' • '+esc(c.teacher):''}${c.place?' • '+esc(c.place):''}</small></div><button onclick="W85.delClass('${c.id}')" aria-label="মুছুন">🗑</button></div>`).join('')}</div>
 <div class="w85-card"><h3>📝 হোমওয়ার্ক ও পরীক্ষা</h3><div class="w85-grid"><div class="w85-field"><label>ধরন</label><select id="w85tType"><option value="homework">হোমওয়ার্ক</option><option value="exam">পরীক্ষা</option></select></div><div class="w85-field"><label>তারিখ</label><input type="date" id="w85tDue"></div></div><div class="w85-field"><label>বিষয়</label><input id="w85tTitle"></div><button class="primary" onclick="W85.saveTodo()">যোগ করুন</button>
  ${todos.map(x=>{const n=dd(x.due,t);return `<div class="w85-item"><div><b${x.done?' style="text-decoration:line-through"':''}>${x.type==='exam'?'🧪':'📖'} ${esc(x.title)}</b><small>${dateBN(x.due)} • ${x.done?'শেষ':(n<0?bn(-n)+' দিন আগে পার':n===0?'আজই':bn(n)+' দিন বাকি')}${x.type==='exam'&&x.marks!=null?' • নম্বর '+bn(x.marks):''}</small></div><div class="w85-act"><button onclick="W85.todo('${x.id}')">${x.done?'↩':'✓'}</button>${x.type==='exam'?`<button onclick="W85.marks('${x.id}')">নম্বর</button>`:''}<button onclick="W85.delTodo('${x.id}')" aria-label="মুছুন">🗑</button></div></div>`}).join('')}</div>`;
}
W.search=v=>{W.q=String(v||'').trim();R()};
W.saveLearn=()=>{
 const s=S(),v=id=>document.getElementById(id).value.trim();
 const date=v('w85lDate'),subject=v('w85lSub');
 if(!date||!subject)return alert('তারিখ ও বিষয় দিন।');
 if(date>today())return alert('ভবিষ্যতের তারিখ দেওয়া যাবে না।');
 const link=v('w85lLink');if(link&&!/^https?:\/\//i.test(link))return alert('লিংক http:// বা https:// দিয়ে শুরু হতে হবে।');
 const data={date,subject,cat:v('w85lCat'),note:v('w85lNote'),rating:Number(v('w85lRate'))||3,mins:Math.max(0,Number(v('w85lMin'))||0),tags:list2(v('w85lTags')).map(x=>x.replace(/^#/,'')),link};
 if(W.editLearn){const l=s.learn.find(x=>x.id===W.editLearn);if(l)Object.assign(l,data)}
 else s.learn.push(Object.assign({id:uid('l'),revDone:{},deleted:false,createdAt:new Date().toISOString(),createdBy:who()},data));
 W.editLearn=null;sv();R();
};
W.editL=id=>{W.editLearn=id;R();const f=document.getElementById('w85lform');if(f)f.scrollIntoView({behavior:'smooth'})};
W.cancelLearn=()=>{W.editLearn=null;R()};
W.delL=id=>{if(!confirm('এই নোট মুছবেন?'))return;const l=S().learn.find(x=>x.id===id);if(l){l.deleted=true;sv();R()}};
W.revDone=(id,k)=>{const l=S().learn.find(x=>x.id===id);if(l){l.revDone=l.revDone||{};l.revDone[k]=true;sv();R()}};
W.att=(id,val)=>{const s=S(),k=today()+'|'+id;if(s.attendance[k]===val)delete s.attendance[k];else s.attendance[k]=val;sv();R()};
W.saveClass=()=>{
 const s=S(),v=id=>document.getElementById(id).value.trim();
 if(!v('w85cSub')||!v('w85cS')||!v('w85cE'))return alert('বিষয়, শুরু ও শেষের সময় দিন।');
 s.classes.push({id:uid('c'),day:Number(v('w85cDay')),subject:v('w85cSub'),start:v('w85cS'),end:v('w85cE'),teacher:v('w85cT'),place:v('w85cP')});
 sv();R();
};
W.delClass=id=>{if(!confirm('এই ক্লাস রুটিন থেকে বাদ দেবেন?'))return;const s=S();s.classes=s.classes.filter(x=>x.id!==id);sv();R()};
W.saveTodo=()=>{
 const s=S(),v=id=>document.getElementById(id).value.trim();
 if(!v('w85tTitle')||!v('w85tDue'))return alert('বিষয় ও তারিখ দিন।');
 s.todos.push({id:uid('t'),type:v('w85tType'),title:v('w85tTitle'),due:v('w85tDue'),done:false,marks:null,deleted:false});sv();R();
};
W.todo=id=>{const x=S().todos.find(y=>y.id===id);if(x){x.done=!x.done;sv();R()}};
W.marks=id=>{const x=S().todos.find(y=>y.id===id);if(!x)return;const r=prompt('পরীক্ষার নম্বর লিখুন',x.marks??'');if(r===null)return;const n=Number(r);if(r.trim()===''||!Number.isFinite(n)||n<0)return alert('সঠিক সংখ্যা দিন।');x.marks=n;sv();R()};
W.delTodo=id=>{if(!confirm('মুছবেন?'))return;const x=S().todos.find(y=>y.id===id);if(x){x.deleted=true;sv();R()}};

/* ---------- প্রজেক্ট ---------- */
function tProject(s){
 const ps=s.projects.filter(p=>!p.deleted),t=today();
 const mins=id=>s.entries.filter(e=>!e.deleted&&e.project===id).reduce((a,e)=>a+e.mins,0);
 const shoots=s.shoots.filter(x=>!x.deleted).sort((a,b)=>b.date.localeCompare(a.date));
 return `<div class="w85-card"><h3>নতুন প্রজেক্ট</h3><div class="w85-field"><label>প্রজেক্টের নাম</label><input id="w85pName" placeholder="যেমন: রমজানের প্রমো"></div><div class="w85-grid"><div class="w85-field"><label>ক্লায়েন্ট / বিভাগ</label><input id="w85pClient"></div><div class="w85-field"><label>ডেডলাইন</label><input type="date" id="w85pDue"></div></div><button class="primary" onclick="W85.saveProject()">প্রজেক্ট যোগ</button></div>
 ${ps.map(p=>{const n=p.deadline?dd(p.deadline,t):null;return `<div class="w85-card"><div class="w85-row"><b>${esc(p.name)}</b><span class="w85-badge">${esc(p.stage)}</span></div><div class="w85-muted">${esc(p.client||'—')}${p.deadline?' • ডেডলাইন '+dateBN(p.deadline)+(p.stage===STAGES[4]?'':(n<0?' ('+bn(-n)+' দিন পার)':n===0?' (আজই)':' ('+bn(n)+' দিন বাকি)')):''}</div>
  <div class="w85-line"><span>মোট সময়</span><b>${hm(mins(p.id))}</b></div>
  <div class="w85-line"><span>সংশোধনের সংখ্যা</span><span><button onclick="W85.rev('${p.id}',-1)" aria-label="কমান">−</button> <b>${bn(p.revisions||0)}</b> <button onclick="W85.rev('${p.id}',1)" aria-label="বাড়ান">+</button></span></div>
  <div class="w85-row"><select onchange="W85.stage('${p.id}',this.value)">${opts(STAGES,p.stage)}</select><button onclick="W85.delProject('${p.id}')" aria-label="মুছুন">🗑</button></div></div>`}).join('')||'<p class="w85-muted">এখনো কোনো প্রজেক্ট নেই।</p>'}
 <div class="w85-card"><h3>🎥 শুটিং লগ</h3><div class="w85-grid"><div class="w85-field"><label>তারিখ</label><input type="date" id="w85sDate" max="${t}" value="${t}"></div><div class="w85-field"><label>লোকেশন</label><input id="w85sLoc"></div><div class="w85-field"><label>ক্যামেরা</label><input id="w85sCam"></div><div class="w85-field"><label>লেন্স</label><input id="w85sLens"></div><div class="w85-field"><label>শুটের সময় (মিনিট)</label><input type="number" id="w85sMin" min="0"></div><div class="w85-field"><label>প্রজেক্ট</label><select id="w85sProj">${projOpts(s,'')}</select></div></div><div class="w85-field"><label>ফুটেজ কোথায় রাখা</label><input id="w85sDrive" placeholder="যেমন: হার্ড ড্রাইভ ২ / Drive ফোল্ডার"></div><button class="primary" onclick="W85.saveShoot()">লগ যোগ</button>
  ${shoots.map(x=>`<div class="w85-item"><div><b>${esc(x.location||'লোকেশন নেই')}</b><small>${dateBN(x.date)} • ${esc(x.camera||'—')} / ${esc(x.lens||'—')}${x.mins?' • '+hmS(x.mins):''}${x.project?' • '+esc(pname(s,x.project)):''}${x.footage?'<br>ফুটেজ: '+esc(x.footage):''}</small></div><button onclick="W85.delShoot('${x.id}')" aria-label="মুছুন">🗑</button></div>`).join('')}</div>
 <div class="w85-card"><div class="w85-row"><h3>🎒 যন্ত্রপাতির চেকলিস্ট</h3><button onclick="W85.gearReset()">সব রিসেট</button></div>${s.gear.map(g=>`<label class="w85-check"><input type="checkbox" ${g.checked?'checked':''} onchange="W85.gear('${g.id}')"> <span>${esc(g.name)}</span><button onclick="event.preventDefault();W85.delGear('${g.id}')" aria-label="মুছুন">✕</button></label>`).join('')}<div class="w85-row"><input id="w85gNew" placeholder="নতুন আইটেম"><button onclick="W85.addGear()">যোগ</button></div></div>`;
}
W.saveProject=()=>{const s=S(),v=id=>document.getElementById(id).value.trim();if(!v('w85pName'))return alert('প্রজেক্টের নাম দিন।');s.projects.push({id:uid('p'),name:v('w85pName'),client:v('w85pClient'),deadline:v('w85pDue'),stage:STAGES[0],revisions:0,deleted:false});sv();R()};
W.rev=(id,d)=>{const p=S().projects.find(x=>x.id===id);if(p){p.revisions=Math.max(0,(p.revisions||0)+d);sv();R()}};
W.stage=(id,v)=>{const p=S().projects.find(x=>x.id===id);if(p&&STAGES.includes(v)){p.stage=v;sv();R()}};
W.delProject=id=>{if(!confirm('প্রজেক্ট মুছবেন? আগের সময়ের এন্ট্রি থেকে যাবে।'))return;const p=S().projects.find(x=>x.id===id);if(p){p.deleted=true;sv();R()}};
W.saveShoot=()=>{const s=S(),v=id=>document.getElementById(id).value.trim();if(!v('w85sDate')||!v('w85sLoc'))return alert('তারিখ ও লোকেশন দিন।');s.shoots.push({id:uid('s'),date:v('w85sDate'),location:v('w85sLoc'),camera:v('w85sCam'),lens:v('w85sLens'),mins:Math.max(0,Number(v('w85sMin'))||0),project:v('w85sProj'),footage:v('w85sDrive'),deleted:false});sv();R()};
W.delShoot=id=>{if(!confirm('এই শুটিং লগ মুছবেন?'))return;const x=S().shoots.find(y=>y.id===id);if(x){x.deleted=true;sv();R()}};
W.gear=id=>{const g=S().gear.find(x=>x.id===id);if(g){g.checked=!g.checked;sv()}};
W.gearReset=()=>{S().gear.forEach(g=>g.checked=false);sv();R()};
W.addGear=()=>{const n=document.getElementById('w85gNew').value.trim();if(!n)return;S().gear.push({id:uid('g'),name:n,checked:false});sv();R()};
W.delGear=id=>{const s=S();s.gear=s.gear.filter(x=>x.id!==id);sv();R()};

/* ---------- রিপোর্ট ---------- */
function stats(s,m){
 const [Y,M]=m.split('-').map(Number),target=s.settings.target*60;
 const es=s.entries.filter(e=>!e.deleted&&e.date.startsWith(m));
 const days={};es.forEach(e=>days[e.date]=(days[e.date]||0)+e.mins);
 const dk=Object.keys(days).sort(),total=es.reduce((a,e)=>a+e.mins,0);
 const by=f=>{const o={};es.forEach(e=>{const k=f(e);if(k)o[k]=(o[k]||0)+e.mins});return o};
 const pm=iso(new Date(Y,M-2,1)).slice(0,7);
 const prev=s.entries.filter(e=>!e.deleted&&e.date.startsWith(pm)).reduce((a,e)=>a+e.mins,0);
 return {es,days,dk,total,wd:dk.length,avg:dk.length?total/dk.length:0,over:dk.reduce((a,k)=>a+Math.max(0,days[k]-target),0),prev,
  learn:s.learn.filter(l=>!l.deleted&&l.date.startsWith(m)).reduce((a,l)=>a+(l.mins||0),0),
  cat:by(e=>e.cat),place:by(e=>e.place),proj:by(e=>pname(s,e.project)||''),Y,M};
}
const bars=(o,total)=>Object.keys(o).sort((a,b)=>o[b]-o[a]).map(k=>`<div class="w85-brow"><div class="w85-line"><span>${esc(k)}</span><span>${hmS(o[k])}</span></div><div class="w85-bar"><i style="width:${total?Math.round(o[k]/total*100):0}%"></i></div></div>`).join('')||'<p class="w85-muted">তথ্য নেই।</p>';
function tReport(s){
 const m=W.month||today().slice(0,7),r=stats(s,m),st=s.settings,target=st.target*60;
 const diff=r.total-r.prev;
 const wk=[];for(let i=6;i>=0;i--){const d=addDays(today(),-i);wk.push({d,m:s.entries.filter(e=>!e.deleted&&e.date===d).reduce((a,e)=>a+e.mins,0)})}
 const mx=Math.max(target,...wk.map(x=>x.m),1);
 const yr=[];for(let i=1;i<=12;i++){const k=r.Y+'-'+pad(i);yr.push(s.entries.filter(e=>!e.deleted&&e.date.startsWith(k)).reduce((a,e)=>a+e.mins,0))}
 const ym=Math.max(...yr,1);
 return `<div class="w85-field w85-daybar"><label>মাস</label><input type="month" value="${m}" onchange="W85.setMonth(this.value)"></div>
 <div class="w85-stats"><div class="w85-stat"><small>${MONTHS[r.M-1]}-এ মোট</small><b>${hm(r.total)}</b></div><div class="w85-stat"><small>কাজের দিন</small><b>${bn(r.wd)} দিন</b></div><div class="w85-stat"><small>দিনে গড়</small><b>${hmS(r.avg)}</b></div><div class="w85-stat"><small>গত মাসের তুলনায়</small><b class="${diff>=0?'w85-up':'w85-down'}">${diff>=0?'+':'−'}${hmS(Math.abs(diff))}</b></div><div class="w85-stat"><small>টার্গেটের বাড়তি</small><b>${hmS(r.over)}</b></div><div class="w85-stat"><small>শেখার সময়</small><b>${hmS(r.learn)}</b></div></div>
 ${st.rate>0?`<div class="w85-card"><div class="w85-row"><span>আনুমানিক আয় (ঘণ্টা ৳${bn(st.rate)})</span><b class="w85-big">৳${bn(Math.round(r.total/60*st.rate))}</b></div></div>`:''}
 <div class="w85-card"><h3>গত ৭ দিন</h3><div class="w85-chart">${wk.map(x=>`<div class="w85-col"><i style="height:${Math.round(x.m/mx*100)}%" class="${x.m>=target?'ok':''}"></i><small>${bn(Number(x.d.slice(8)))}</small></div>`).join('')}</div><p class="w85-muted">সবুজ = টার্গেট পূরণ</p></div>
 <div class="w85-card"><h3>দায়িত্ব অনুযায়ী</h3>${bars(r.cat,r.total)}</div>
 <div class="w85-card"><h3>জায়গা অনুযায়ী</h3>${bars(r.place,r.total)}</div>
 <div class="w85-card"><h3>প্রজেক্ট অনুযায়ী</h3>${bars(r.proj,r.total)}</div>
 <div class="w85-card"><h3>দিনভিত্তিক হিসাব</h3>${r.dk.map(k=>`<div class="w85-line"><span>${dateBN(k)}${s.dayRating[k]?' • '+'★'.repeat(s.dayRating[k]):''}</span><b>${hmS(r.days[k])}</b></div>`).join('')||'<p class="w85-muted">এ মাসে কোনো এন্ট্রি নেই।</p>'}</div>
 <div class="w85-card"><h3>${bn(r.Y)} সালের মাসওয়ারি</h3><div class="w85-chart">${yr.map((x,i)=>`<div class="w85-col"><i style="height:${Math.round(x/ym*100)}%"></i><small>${bn(i+1)}</small></div>`).join('')}</div></div>
 <div class="w85-row"><button class="primary" onclick="W85.csv()">⬇ CSV (Excel)</button><button onclick="W85.print()">🖨 PDF / প্রিন্ট</button></div>`;
}
W.setMonth=v=>{if(/^\d{4}-\d{2}$/.test(v)){W.month=v;R()}};
const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
W.csv=()=>{
 const s=S(),m=W.month||today().slice(0,7),r=stats(s,m);
 const rows=[['তারিখ','শুরু','শেষ','বিরতি (মিনিট)','মোট (মিনিট)','কাজ','ধরন','জায়গা','প্রজেক্ট','নোট']].concat(r.es.sort((a,b)=>a.date.localeCompare(b.date)||String(a.start).localeCompare(String(b.start))).map(e=>[e.date,e.start,e.end,e.breakMins||0,e.mins,e.task,e.cat,e.place,pname(s,e.project),e.note||'']));
 const blob=new Blob(['\ufeff'+rows.map(x=>x.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kajer-somoy-'+m+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
};
W.print=()=>{
 const s=S(),m=W.month||today().slice(0,7),r=stats(s,m);
 const html=`<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>কাজের সময় — ${m}</title><style>body{font-family:system-ui,'Noto Sans Bengali',sans-serif;padding:24px;color:#111}h1{font-size:20px}table{border-collapse:collapse;width:100%;margin:12px 0;font-size:13px}td,th{border:1px solid #bbb;padding:6px 8px;text-align:left}th{background:#eee}</style></head><body><h1>কাজের সময় রিপোর্ট — ${MONTHS[r.M-1]} ${bn(r.Y)}</h1><p>মোট: <b>${hm(r.total)}</b> • কাজের দিন: <b>${bn(r.wd)}</b> • দিনে গড়: <b>${hmS(r.avg)}</b></p>
 <h3>দায়িত্ব অনুযায়ী</h3><table>${Object.keys(r.cat).map(k=>`<tr><td>${esc(k)}</td><td>${hmS(r.cat[k])}</td></tr>`).join('')}</table>
 <h3>দিনভিত্তিক</h3><table><tr><th>তারিখ</th><th>সময়</th></tr>${r.dk.map(k=>`<tr><td>${dateBN(k)}</td><td>${hmS(r.days[k])}</td></tr>`).join('')}</table>
 <h3>এন্ট্রি</h3><table><tr><th>তারিখ</th><th>সময়</th><th>কাজ</th><th>ধরন</th><th>জায়গা</th><th>মোট</th></tr>${r.es.sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<tr><td>${dateBN(e.date)}</td><td>${esc(e.start)}–${esc(e.end)}</td><td>${esc(e.task)}</td><td>${esc(e.cat)}</td><td>${esc(e.place)}</td><td>${hmS(e.mins)}</td></tr>`).join('')}</table></body></html>`;
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);
 f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
 setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){alert('প্রিন্ট খোলা যায়নি।')}setTimeout(()=>f.remove(),2000)},300);
};

/* ---------- সেটিংস ---------- */
function tSettings(s){
 const st=s.settings;
 return `<div class="w85-card"><h3>কাজের সেটিংস</h3><div class="w85-grid"><div class="w85-field"><label>দৈনিক টার্গেট (ঘণ্টা)</label><input type="number" id="w85zT" min="1" max="24" step="0.5" value="${st.target}"></div><div class="w85-field"><label>ঘণ্টায় রেট (৳)</label><input type="number" id="w85zR" min="0" value="${st.rate}"></div><div class="w85-field"><label>মাসিক শেখার লক্ষ্য (বিষয়)</label><input type="number" id="w85zG" min="1" value="${st.learnGoal}"></div></div>
 <div class="w85-field"><label>দায়িত্ব / ধরন (কমা দিয়ে)</label><textarea id="w85zC" rows="2">${esc(st.cats.join(', '))}</textarea></div>
 <div class="w85-field"><label>জায়গা (কমা দিয়ে)</label><textarea id="w85zP" rows="2">${esc(st.places.join(', '))}</textarea></div>
 <div class="w85-field"><label>শেখার ধরন (কমা দিয়ে)</label><textarea id="w85zL" rows="2">${esc(st.lcats.join(', '))}</textarea></div>
 <label class="w85-check"><input type="checkbox" id="w85zA" ${st.alerts?'checked':''}> <span>ক্লাসের ১৫ মিনিট আগে নোটিফিকেশন (অ্যাপ খোলা থাকলে)</span></label>
 <button class="primary" onclick="W85.saveSettings()">সেটিংস সেভ</button></div>`;
}
W.saveSettings=()=>{
 const s=S(),st=s.settings,v=id=>document.getElementById(id).value;
 const t=Number(v('w85zT')),r=Number(v('w85zR')),g=Number(v('w85zG'));
 if(!(t>=1&&t<=24))return alert('টার্গেট ১ থেকে ২৪ ঘণ্টার মধ্যে দিন।');
 if(!(r>=0)||!(g>=1))return alert('রেট ও লক্ষ্য সঠিকভাবে দিন।');
 const c=list2(v('w85zC')),p=list2(v('w85zP')),l=list2(v('w85zL'));
 if(!c.length||!p.length||!l.length)return alert('কোনো তালিকা ফাঁকা রাখা যাবে না।');
 Object.assign(st,{target:t,rate:r,learnGoal:g,cats:c,places:p,lcats:l,alerts:document.getElementById('w85zA').checked});
 if(st.alerts&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();
 sv();alert('সেটিংস সেভ হয়েছে।');R();
};

/* ---------- টাইমার টিক ও ক্লাস অ্যালার্ট ---------- */
function startTick(){
 clearInterval(tick);const s=S();if(!s||!s.timer)return;
 tick=setInterval(()=>{const el=document.getElementById('w85clock'),s2=S();if(!el||!s2||!s2.timer){clearInterval(tick);return}el.textContent=clk(elapsed(s2.timer))},1000);
}
function classAlerts(){
 try{
  const s=S();if(!s||!s.settings.alerts||!('Notification' in window)||Notification.permission!=='granted')return;
  const now=new Date(),cur=now.getHours()*60+now.getMinutes();
  s.classes.filter(c=>c.day===now.getDay()).forEach(c=>{const left=toMin(c.start)-cur,key='w85n_'+today()+c.id;if(left>=0&&left<=15&&!sessionStorage.getItem(key)){sessionStorage.setItem(key,'1');new Notification('ক্লাস শুরু হবে',{body:c.subject+' — '+c.start+(left?' ('+bn(left)+' মিনিট পর)':' এখনই')})}});
 }catch(e){}
}

/* ---------- অ্যাপে যুক্ত করা ---------- */
function ensureNav(){
 const nav=document.querySelector('#app .nav');if(!nav||document.getElementById('n-work85'))return;
 const b=document.createElement('button');b.type='button';b.className='navItem57'+(W.active?' active':'');b.id='n-work85';b.title='কাজ ও শেখা';
 b.innerHTML='<span class="navItemIcon57">⏱</span><b>কাজ ও শেখা</b>';b.onclick=()=>window.show('work85');
 const ref=document.getElementById('n-tasks')||document.getElementById('n-calendar');
 if(ref&&ref.parentNode)ref.parentNode.insertBefore(b,ref.nextSibling);else nav.appendChild(b);
}
function hook(){
 if(typeof window.show!=='function'||!document.getElementById('content')||!document.getElementById('app')){setTimeout(hook,250);return}
 if(window.show.__w85)return;
 const old=window.show;
 const wrapped=function(page,fromHistory){
  if(page==='work85'){
   old.call(this,'home',true);
   render(document.getElementById('content'));
   W.active=true;
   document.querySelectorAll('#app .nav .navItem57').forEach(x=>x.classList.toggle('active',x.id==='n-work85'));
   if(!fromHistory){try{history.pushState({page:'work85'},'','#work85')}catch(e){}}
   try{const app=document.getElementById('app');app.classList.remove('mobileNavOpen');document.body.classList.remove('ui56DrawerOpen');document.body.style.overflow=''}catch(e){}
   return;
  }
  W.active=false;
  const nb=document.getElementById('n-work85');if(nb)nb.classList.remove('active');
  return old.apply(this,arguments);
 };
 wrapped.__w85=true;window.show=wrapped;
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;ensureNav()})}).observe(document.getElementById('app'),{childList:true,subtree:true});
 ensureNav();
 setInterval(classAlerts,30000);
}
window.W85_render=render;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
})();
