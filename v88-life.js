/* v88 — জন্মদিন কাউন্টডাউন ও সাপ্তাহিক পারিবারিক সারাংশ রিপোর্ট */
(function(){
'use strict';
const P=window.P88;if(!P)return;
const {esc,bn,pad,today,parse,iso,addDays,diff,dateBN,dateShort,ymNow,money,uid,num}=P;
const st=()=>P.S();

/* ========================= জন্মদিন ও বার্ষিকী ========================= */
const TYPES=[['জন্মদিন','🎂'],['বিবাহবার্ষিকী','💍'],['অন্যান্য বিশেষ দিন','🎉']];
const tIcon=t=>(TYPES.find(x=>x[0]===t)||[0,'🎉'])[1];
function occIn(date,y){const b=parse(date);let m=b.getMonth(),d=b.getDate();if(m===1&&d===29&&new Date(y,1,29).getMonth()!==1)d=28;return new Date(y,m,d)}
function nextOf(date){
 const b=parse(date);if(!b)return null;const now=parse(today());
 let o=occIn(date,now.getFullYear());if(o<now)o=occIn(date,now.getFullYear()+1);
 return {next:iso(o),days:Math.round((o-now)/864e5),turning:o.getFullYear()-b.getFullYear()};
}
function entries(){
 const out=[];
 P.people().forEach(p=>{if(p.dob)out.push({id:'m:'+p.name,name:p.name,date:p.dob,type:'জন্মদিন',rel:p.rel,own:false})});
 st().bdays.forEach(x=>{if(P.validDate(x.date))out.push({id:x.id,name:x.name,date:x.date,type:x.type||'জন্মদিন',rel:x.rel||'',own:true})});
 return out.map(e=>Object.assign(e,nextOf(e.date))).filter(e=>e.next).sort((a,b)=>a.days-b.days);
}
function when(days){return days===0?'আজই!':days===1?'আগামীকাল':bn(days)+' দিন পরে'}

function renderBdays(b){
 const list=entries();
 const noDob=P.people().filter(p=>!p.dob);
 const first=list[0];
 const soon=list.filter(e=>e.days<=60);
 const byMonth=Array.from({length:12},()=>[]);
 list.forEach(e=>byMonth[parse(e.date).getMonth()].push(e));
 b.innerHTML=
 (first?'<section class="p88-card p88-bdhero'+(first.days===0?' today':'')+'">'+(first.days===0?'<div class="p88-confetti" aria-hidden="true">'+Array.from({length:18},(_, i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>':'')+
  '<div class="p88-bd-ic">'+tIcon(first.type)+'</div><div class="grow"><span class="p88-eyebrow">পরের বিশেষ দিন</span><h3>'+esc(first.name)+'-এর '+esc(first.type)+'</h3><p class="p88-muted">'+dateShort(first.next)+(first.type==='জন্মদিন'?' • '+bn(first.turning)+' বছর পূর্ণ হবে':first.type==='বিবাহবার্ষিকী'?' • '+bn(first.turning)+'তম বার্ষিকী':'')+'</p></div><div class="p88-count"><b>'+(first.days===0?'🎉':bn(first.days))+'</b><span>'+(first.days===0?'আজই!':'দিন বাকি')+'</span></div></section>':
  '<div class="p88-empty"><div class="p88-empty-ic">🎂</div><b>এখনো কোনো জন্মদিন নেই</b><p>সদস্যের জন্মতারিখ বা বিশেষ দিন যোগ করলে কাউন্টডাউন দেখা যাবে।</p></div>')+
 '<div class="p88-row between"><h3 class="p88-h3 m0">আগামী ৬০ দিন</h3><div class="p88-row"><button class="p88-btn ghost sm" data-a="setdob">🎂 সদস্যের জন্মতারিখ</button><button class="p88-btn sm" data-a="new">＋ বিশেষ দিন</button></div></div>'+
 (soon.length?'<section class="p88-card"><div class="p88-list">'+soon.map(e=>'<div class="p88-li '+(e.days===0?'good':e.days<=7?'warn':'info')+'"><div class="p88-date"><b>'+bn(parse(e.next).getDate())+'</b><span>'+P.MONTHS[parse(e.next).getMonth()].slice(0,3)+'</span></div><div class="grow"><b>'+tIcon(e.type)+' '+esc(e.name)+'</b><small>'+esc(e.type)+(e.type==='জন্মদিন'?' • '+bn(e.turning)+' বছর':e.type==='বিবাহবার্ষিকী'?' • '+bn(e.turning)+'তম':'')+(e.rel?' • '+esc(e.rel):'')+'</small></div><span class="p88-pill '+(e.days===0?'good':e.days<=7?'warn':'info')+'">'+when(e.days)+'</span>'+(e.own?'<div class="p88-li-act"><button class="p88-ic danger" title="মুছুন" data-a="del" data-id="'+e.id+'">🗑</button></div>':'')+'</div>').join('')+'</div></section>':'<p class="p88-muted">আগামী ৬০ দিনে কোনো বিশেষ দিন নেই।</p>')+
 (noDob.length?'<p class="p88-note">ℹ️ '+noDob.map(p=>esc(p.name)).join(', ')+' — এই সদস্যদের জন্মতারিখ দেওয়া নেই।</p>':'')+
 '<h4 class="p88-gh pad">সারা বছরের তালিকা</h4><div class="p88-months">'+byMonth.map((arr,i)=>'<div class="p88-month'+(arr.length?' has':'')+(i===new Date().getMonth()?' cur':'')+'"><h5>'+P.MONTHS[i]+'</h5>'+(arr.length?arr.sort((a,c)=>parse(a.date).getDate()-parse(c.date).getDate()).map(e=>'<div class="m-i"><span>'+bn(parse(e.date).getDate())+'</span>'+tIcon(e.type)+' '+esc(e.name)+'</div>').join(''):'<small>—</small>')+'</div>').join('')+'</div>';
}
const BA={
 new(){
  const o=P.modal('<h3 class="p88-h3">নতুন বিশেষ দিন</h3>'+P.field('bd-name','নাম','text','','placeholder="যেমন: খালা, মামা-মামী"')+'<div class="p88-two">'+P.select('bd-type','ধরন',TYPES.map(t=>t[0]),'জন্মদিন')+P.field('bd-date','তারিখ (জন্ম/বিয়ের)','date','')+'</div>'+P.field('bd-rel','সম্পর্ক (ঐচ্ছিক)','text')+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="bd-ok">যোগ করুন</button></div>');
  o.querySelector('#bd-ok').onclick=()=>{const n=P.val('bd-name'),d=P.val('bd-date');if(!n||!P.validDate(d))return P.toast('নাম ও সঠিক তারিখ দিন।','warn');st().bdays.push({id:uid('bd'),name:n,date:d,type:P.val('bd-type'),rel:P.val('bd-rel')});P.save();P.close();P.rerender()};
 },
 setdob(){
  const ppl=P.people();if(!ppl.length)return P.toast('আগে “পরিবার” অংশে সদস্য যোগ করুন।','warn');
  const o=P.modal('<h3 class="p88-h3">সদস্যের জন্মতারিখ</h3>'+P.select('sd-who','সদস্য',ppl.map(p=>p.name),(ppl.find(p=>!p.dob)||ppl[0]).name)+P.field('sd-date','জন্মতারিখ','date','','max="'+today()+'"')+'<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="sd-ok">সংরক্ষণ</button></div>');
  const fill=()=>{const p=ppl.find(x=>x.name===P.val('sd-who'));o.querySelector('#sd-date').value=p&&p.dob||''};fill();o.querySelector('#sd-who').onchange=fill;
  o.querySelector('#sd-ok').onclick=()=>{const d=P.val('sd-date');if(!P.validDate(d))return P.toast('সঠিক তারিখ দিন।','warn');P.setDob(P.val('sd-who'),d);P.close();P.toast('সংরক্ষিত হয়েছে।','ok');P.rerender()};
 },
 del(d){const x=st().bdays.find(y=>y.id===d.id);if(!x)return;P.confirm('“'+x.name+'” মুছে ফেলবেন?','মুছুন',()=>{const s=st();s.bdays=s.bdays.filter(y=>y.id!==d.id);P.save();P.rerender()})}
};
P.reg({id:'v88bday',ic:'🎂',t:'জন্মদিন ও বিশেষ দিন',short:'জন্মদিন',d:'জন্মদিন, বিবাহবার্ষিকী ও বিশেষ দিনের কাউন্টডাউন—কখনো ভুলবেন না।',eyebrow:'আপনজন',render(b){renderBdays(b);b.onclick=e=>{const x=e.target.closest('[data-a]');if(x&&BA[x.dataset.a])BA[x.dataset.a](x.dataset)}}});
P.birthdays=entries;
P.alertSrc.bdays=function(out,t,ok){
 if(!ok('v88bday'))return;
 entries().filter(e=>e.days<=7).forEach(e=>out.push({lvl:e.days===0?'good':'info',ic:tIcon(e.type),text:e.name+'-এর '+e.type+(e.days===0?' আজ! 🎉':' '+when(e.days))+(e.type==='জন্মদিন'?' ('+bn(e.turning)+' বছর)':''),page:'v88bday',days:e.days}));
};

/* ========================= সাপ্তাহিক রিপোর্ট ========================= */
let off=0;
function range(o){const end=addDays(today(),-7*o),start=addDays(end,-6);return {start,end}}
function inR(d,r){return d&&d>=r.start&&d<=r.end}
function weekData(o){
 const r=range(o),pr=range(o+1);
 const ex=P.expenses();
 const sum=(rg,type)=>ex.filter(x=>x.type===type&&inR(P.dateOf(x),rg)).reduce((a,x)=>a+num(x.amount),0);
 const exp=sum(r,'expense'),inc=sum(r,'income'),pexp=sum(pr,'expense');
 const cat={};ex.filter(x=>x.type==='expense'&&inR(P.dateOf(x),r)).forEach(x=>{const c=P.catOf(x);cat[c]=(cat[c]||0)+num(x.amount)});
 const cats=Object.entries(cat).sort((a,b)=>b[1]-a[1]);
 const days=[];for(let i=0;i<7;i++){const d=addDays(r.start,i);days.push({d,v:ex.filter(x=>x.type==='expense'&&P.dateOf(x)===d).reduce((a,x)=>a+num(x.amount),0)})}
 const paidBills=[];st().bills.forEach(b=>Object.keys(b.pays||{}).forEach(ym=>{const p=b.pays[ym];if(inR(p.on,r))paidBills.push({title:b.title,amt:num(p.amt)})}));
 const od=P.overdueBills?P.overdueBills():[];
 const tasks=((typeof db!=='undefined'&&db.v38&&db.v38.tasks)||[]);
 const pending=tasks.filter(x=>!x.done),doneN=tasks.filter(x=>x.done).length;
 const next={start:today(),end:addDays(today(),7)};
 const up=[];
 if(o===0){
  P.birthdays().filter(e=>e.days<=7).forEach(e=>up.push({ic:'🎂',t:e.name+'-এর '+e.type,w:when(e.days),days:e.days}));
  st().bills.forEach(b=>{[ymNow(),P.ymAdd(ymNow(),1)].forEach(ym=>{const due=P.billOcc(b,ym);if(due&&!P.billPaid(b,ym)&&inR(due,next))up.push({ic:'🧾',t:b.title+' — '+money(b.amount),w:when(diff(due,today())),days:diff(due,today())})})});
  st().vax.forEach(v=>{if(!v.given&&inR(v.due,next))up.push({ic:'💉',t:v.person+' — '+v.name.split(' (')[0],w:when(diff(v.due,today())),days:diff(v.due,today())})});
  st().appts.forEach(a=>{if(!a.done&&inR(a.date,next))up.push({ic:'🩺',t:a.title+' ('+a.person+')',w:when(diff(a.date,today())),days:diff(a.date,today())})});
  ((db.events||[]).concat(db.calendarEvents||[])).forEach(e=>{const d=String(e.date||e.start||'').slice(0,10);if(inR(d,next))up.push({ic:'📅',t:e.title||'ইভেন্ট',w:when(diff(d,today())),days:diff(d,today())})});
  up.sort((a,b)=>a.days-b.days);
 }
 const lim=num(st().budget.total);const mSp=P.spentBy(r.end.slice(0,7)).total;
 return {r,exp,inc,pexp,cats,days,paidBills,od,pending,doneN,up,lim,mSp};
}
const fmtR=r=>dateShort(r.start)+' – '+dateBN(r.end);
function famName(){try{return (db.v31Settings&&db.v31Settings.familyName)||'আমাদের পরিবার'}catch(e){return 'আমাদের পরিবার'}}
function textReport(w){
 const L=[];
 L.push('📋 '+famName()+' — সাপ্তাহিক সারাংশ');L.push(fmtR(w.r));L.push('');
 L.push('💰 আয়: '+money(w.inc));L.push('🛒 খরচ: '+money(w.exp)+(w.pexp?' (আগের সপ্তাহ '+money(w.pexp)+')':''));L.push('📈 সঞ্চয়/ঘাটতি: '+money(w.inc-w.exp));
 if(w.cats.length){L.push('');L.push('সবচেয়ে বেশি খরচ:');w.cats.slice(0,5).forEach(([c,v])=>L.push('• '+c+': '+money(v)))}
 if(w.paidBills.length){L.push('');L.push('✅ পরিশোধিত বিল: '+w.paidBills.map(x=>x.title).join(', '))}
 if(w.od.length)L.push('⚠️ দেরি হয়েছে: '+w.od.map(x=>x.b.title).join(', '));
 if(w.lim>0)L.push('📊 মাসিক বাজেটের '+bn(Math.round(w.mSp/w.lim*100))+'% খরচ হয়েছে');
 if(w.pending.length)L.push('☑️ বাকি কাজ: '+bn(w.pending.length)+'টি');
 if(w.up.length){L.push('');L.push('সামনের ৭ দিন:');w.up.slice(0,8).forEach(u=>L.push('• '+u.ic+' '+u.t+' — '+u.w))}
 return L.join('\n');
}
function renderWeek(b){
 const w=weekData(off);const mx=Math.max(1,...w.days.map(x=>x.v));
 const delta=w.pexp?Math.round((w.exp-w.pexp)/w.pexp*100):null;
 b.innerHTML=
 '<div class="p88-monthnav"><button class="p88-ic" data-a="wprev" aria-label="আগের সপ্তাহ">‹</button><div><b>'+fmtR(w.r)+'</b>'+(off?'<button class="p88-link" data-a="wnow">এই সপ্তাহে ফিরুন</button>':'<small class="p88-muted">গত ৭ দিন</small>')+'</div><button class="p88-ic" data-a="wnext" '+(off===0?'disabled':'')+' aria-label="পরের সপ্তাহ">›</button></div>'+
 '<div class="p88-row"><button class="p88-btn" data-a="print">🖨 প্রিন্ট / PDF</button><button class="p88-btn ghost" data-a="copy">📋 টেক্সট কপি</button>'+(navigator.share?'<button class="p88-btn ghost" data-a="share">↗ শেয়ার</button>':'')+'</div>'+
 '<article id="p88-report" class="p88-report"><header><div><span class="p88-eyebrow">সাপ্তাহিক সারাংশ</span><h3>'+esc(famName())+'</h3><p class="p88-muted">'+fmtR(w.r)+'</p></div><div class="p88-seal" aria-hidden="true">❤</div></header>'+
 '<div class="p88-stats"><div class="p88-stat ok"><span>আয়</span><b>'+money(w.inc)+'</b></div><div class="p88-stat bad"><span>খরচ</span><b>'+money(w.exp)+'</b>'+(delta!==null?'<small class="'+(delta>0?'neg':'pos')+'">আগের সপ্তাহের চেয়ে '+bn(Math.abs(delta))+'% '+(delta>0?'বেশি':'কম')+'</small>':'')+'</div><div class="p88-stat"><span>সঞ্চয় / ঘাটতি</span><b class="'+(w.inc-w.exp<0?'neg':'pos')+'">'+money(w.inc-w.exp)+'</b></div></div>'+
 '<section><h4 class="p88-gh">দিনভিত্তিক খরচ</h4><div class="p88-trend week">'+w.days.map(x=>'<div class="col"><b>'+(x.v?money(x.v).replace('৳',''):'')+'</b><div class="bar"><i style="height:'+Math.max(2,Math.round(x.v/mx*100))+'%"></i></div><span>'+P.WDAYS[parse(x.d).getDay()].slice(0,3)+'</span></div>').join('')+'</div></section>'+
 '<section><h4 class="p88-gh">সবচেয়ে বেশি খরচ</h4>'+(w.cats.length?'<div class="p88-list">'+w.cats.slice(0,5).map(([c,v])=>'<div class="p88-li slim"><div class="grow"><div class="p88-row between"><b>'+esc(c)+'</b><span>'+money(v)+'</span></div><div class="p88-bar"><i style="width:'+Math.round(v/w.exp*100)+'%"></i></div></div></div>').join('')+'</div>':'<p class="p88-muted">এ সপ্তাহে কোনো খরচ নথিভুক্ত নেই।</p>')+'</section>'+
 '<section class="p88-twocol"><div><h4 class="p88-gh">বিল ও কিস্তি</h4>'+(w.paidBills.length?'<ul class="p88-ul">'+w.paidBills.map(x=>'<li>✅ '+esc(x.title)+' — '+money(x.amt)+'</li>').join('')+'</ul>':'<p class="p88-muted">এ সপ্তাহে কোনো বিল পরিশোধ নথিভুক্ত হয়নি।</p>')+(w.od.length?'<p class="p88-alert bad">⚠️ দেরি: '+w.od.map(x=>esc(x.b.title)).join(', ')+'</p>':'')+'</div><div><h4 class="p88-gh">কাজ ও বাজেট</h4><ul class="p88-ul"><li>☑️ বাকি কাজ: <b>'+bn(w.pending.length)+'</b>টি, সম্পন্ন: <b>'+bn(w.doneN)+'</b>টি</li>'+(w.lim>0?'<li>📊 মাসিক বাজেট: <b>'+bn(Math.round(w.mSp/w.lim*100))+'%</b> খরচ ('+money(w.mSp)+' / '+money(w.lim)+')</li>':'<li class="p88-muted">মাসিক বাজেট ঠিক করা নেই।</li>')+'</ul></div></section>'+
 (off===0?'<section><h4 class="p88-gh">সামনের ৭ দিন</h4>'+(w.up.length?'<div class="p88-list">'+w.up.map(u=>'<div class="p88-li slim"><div class="p88-ic-lg">'+u.ic+'</div><div class="grow"><b>'+esc(u.t)+'</b></div><span class="p88-pill '+(u.days<=1?'warn':'info')+'">'+u.w+'</span></div>').join('')+'</div>':'<p class="p88-muted">আগামী ৭ দিনে কোনো নির্ধারিত বিষয় নেই।</p>')+'</section>':'')+
 '<footer>'+esc(famName())+' • তৈরি: '+dateBN(today())+'</footer></article>';
}
const WA={
 wprev(){off++;P.rerender()},wnext(){if(off>0)off--;P.rerender()},wnow(){off=0;P.rerender()},
 print(){document.body.classList.add('p88-printing');const done=()=>{document.body.classList.remove('p88-printing');window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);setTimeout(()=>window.print(),60);setTimeout(done,60000)},
 async copy(){const t=textReport(weekData(off));try{await navigator.clipboard.writeText(t);P.toast('কপি হয়েছে। WhatsApp-এ পেস্ট করুন।','ok')}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');P.toast('কপি হয়েছে।','ok')}catch(_){P.toast('কপি করা যায়নি।','warn')}ta.remove()}},
 async share(){try{await navigator.share({title:famName()+' — সাপ্তাহিক সারাংশ',text:textReport(weekData(off))})}catch(e){}}
};
P.reg({id:'v88week',ic:'📋',t:'সাপ্তাহিক রিপোর্ট',short:'সাপ্তাহিক রিপোর্ট',d:'এক সপ্তাহের আয়-ব্যয়, বিল, কাজ আর সামনের ঘটনার সারাংশ—প্রিন্ট বা শেয়ার করুন।',eyebrow:'পরিবারের সারাংশ',render(b){renderWeek(b);b.onclick=e=>{const x=e.target.closest('[data-a]');if(x&&!x.disabled&&WA[x.dataset.a])WA[x.dataset.a](x.dataset)}}});
})();
