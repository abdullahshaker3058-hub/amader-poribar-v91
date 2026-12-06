/* আমাদের পরিবার v88 — মূল কাঠামো: রাউটার, নেভিগেশন, ডেটা সংরক্ষণ, পপআপ, সতর্কবার্তা ও নোটিফিকেশন */
(function(){
'use strict';
if(window.P88)return;
const P=window.P88={pages:{},order:[],ver:'88.0.0'};

/* ---------- ছোট সহায়ক ফাংশন ---------- */
const MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const WDAYS=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const addDays=(s,n)=>{const d=parse(s);if(!d)return '';d.setDate(d.getDate()+n);return iso(d)};
const addMonths=(s,n)=>{const d=parse(s);if(!d)return '';const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)};
const diff=(a,b)=>{const x=parse(a),y=parse(b);return x&&y?Math.round((x-y)/864e5):0};
const daysIn=(y,m)=>new Date(y,m,0).getDate();
const dateBN=s=>{const d=parse(s);return d?bn(d.getDate())+' '+MONTHS[d.getMonth()]+' '+bn(d.getFullYear()):''};
const dateShort=s=>{const d=parse(s);return d?bn(d.getDate())+' '+MONTHS[d.getMonth()]:''};
const ymNow=()=>today().slice(0,7);
const ymAdd=(ym,n)=>{const [y,m]=ym.split('-').map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const ymLabel=ym=>{const [y,m]=ym.split('-').map(Number);return MONTHS[m-1]+' '+bn(y)};
const tk=n=>'৳'+bn(Math.round(Number(n)||0)).replace(/(\d)(?=(\d{2})+\d$)/g,'$1');
const money=n=>{const v=Math.round(Number(n)||0);const s=String(Math.abs(v));let out='';if(s.length>3){out=s.slice(-3);let rest=s.slice(0,-3);while(rest.length>2){out=rest.slice(-2)+','+out;rest=rest.slice(0,-2)}if(rest)out=rest+','+out}else out=s;return (v<0?'-':'')+'৳'+out.replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])};
const uid=p=>(p||'p')+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=v=>Number(v)||0;
Object.assign(P,{MONTHS,WDAYS,esc,bn,pad,iso,today,parse,addDays,addMonths,diff,daysIn,dateBN,dateShort,ymNow,ymAdd,ymLabel,tk,money,uid,num});

/* ---------- ডেটা সংরক্ষণ (db.v88 — ক্লাউড/লোকাল সিঙ্কের সাথেই যায়) ---------- */
P.S=function(){
 if(typeof db==='undefined'||!db)return null;
 const s=db.v88=(db.v88&&typeof db.v88==='object')?db.v88:{};
 ['vax','appts','bills','bdays','albums'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});
 ['perms','dob','notified'].forEach(k=>{if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={}});
 if(!s.budget||typeof s.budget!=='object')s.budget={total:0,cats:{}};
 if(!s.budget.cats||typeof s.budget.cats!=='object')s.budget.cats={};
 return s;
};
P.save=function(){try{if(typeof window.save==='function')window.save()}catch(e){console.warn('v88 save',e)}};
P.me=function(){try{return (typeof me!=='undefined'&&me)?me:null}catch(e){return null}};
P.isAdmin=function(){const m=P.me();return !!(m&&m.role==='admin')};

/* ---------- ছোট বার্তা (টোস্ট) ---------- */
P.toast=function(msg,kind){
 let box=document.getElementById('p88-toasts');
 if(!box){box=document.createElement('div');box.id='p88-toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
 const t=document.createElement('div');t.className='p88-toast '+(kind||'');t.textContent=msg;box.appendChild(t);
 requestAnimationFrame(()=>t.classList.add('in'));
 setTimeout(()=>{t.classList.remove('in');setTimeout(()=>t.remove(),350)},2800);
};

/* ---------- পপআপ ---------- */
let lastFocus=null;
P.modal=function(html,opt){
 P.close(true);
 lastFocus=document.activeElement;
 const o=document.createElement('div');o.id='p88-modal';o.className='p88-overlay';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML='<div class="p88-sheet'+(opt&&opt.wide?' wide':'')+'"><button type="button" class="p88-x" aria-label="বন্ধ করুন" data-p88-close>×</button><div class="p88-sheet-body">'+html+'</div></div>';
 o.addEventListener('mousedown',e=>{if(e.target===o)P.close()});
 o.addEventListener('click',e=>{if(e.target.closest('[data-p88-close]'))P.close()});
 document.body.appendChild(o);document.body.classList.add('p88-lock');
 requestAnimationFrame(()=>{o.classList.add('in');const f=o.querySelector('input:not([type=hidden]),select,textarea');if(f&&!(opt&&opt.noFocus))f.focus()});
 return o;
};
P.close=function(silent){
 const o=document.getElementById('p88-modal');
 if(o){o.remove();document.body.classList.remove('p88-lock');if(!silent&&lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')P.close()});
P.confirm=function(text,okLabel,cb){
 const o=P.modal('<h3 class="p88-h3">নিশ্চিত করুন</h3><p class="p88-p">'+esc(text)+'</p><div class="p88-actions"><button type="button" class="p88-btn ghost" data-p88-close>বাতিল</button><button type="button" class="p88-btn danger" id="p88-ok">'+esc(okLabel||'হ্যাঁ')+'</button></div>',{noFocus:1});
 o.querySelector('#p88-ok').onclick=()=>{P.close();cb()};
};
P.field=function(id,label,type,val,extra){
 return '<label class="p88-field"><span>'+esc(label)+'</span><input id="'+id+'" type="'+(type||'text')+'" value="'+esc(val==null?'':val)+'" '+(extra||'')+'></label>';
};
P.select=function(id,label,opts,val){
 return '<label class="p88-field"><span>'+esc(label)+'</span><select id="'+id+'">'+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>';
};
P.val=id=>{const e=document.getElementById(id);return e?String(e.value||'').trim():''};

/* ---------- মানুষ, জন্মতারিখ ---------- */
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!!parse(s);
P.validDate=validDate;
P.people=function(){
 const out=[],seen=new Set();
 const add=(name,rel,dob,src)=>{name=String(name||'').trim();if(!name)return;const k=name.toLowerCase();
  if(seen.has(k)){const e=out.find(x=>x.name.toLowerCase()===k);if(e&&!e.dob&&validDate(dob))e.dob=dob;return}
  seen.add(k);out.push({name,rel:rel||'',dob:validDate(dob)?dob:'',src})};
 const s=P.S()||{dob:{}};
 const profs=(typeof db!=='undefined'&&Array.isArray(db.memberProfiles))?db.memberProfiles:[];
 ((typeof db!=='undefined'&&db.members)||[]).forEach((m,i)=>{
  const pr=profs.find(p=>p&&p.memberIndex===i);
  add(m.name,m.rel,(s.dob&&s.dob[m.name])||(pr&&pr.birthDate),'member');
 });
 try{(db.v41&&db.v41.children||[]).forEach(c=>add(c.name,'শিশু',c.birth,'v41'))}catch(e){}
 try{(db.v43&&db.v43.people||[]).forEach(c=>add(c.name,'',c.birth,'v43'))}catch(e){}
 try{const m=P.me();if(m)add(m.name||m.u,'আমি',(s.dob&&s.dob[m.name||m.u]),'me')}catch(e){}
 Object.keys(s.dob||{}).forEach(n=>add(n,'',s.dob[n],'v88'));
 return out;
};
P.setDob=function(name,date){const s=P.S();if(!s||!name)return;if(validDate(date))s.dob[name]=date;else delete s.dob[name];P.save()};
P.ageText=function(dob,onDate){
 const b=parse(dob),n=parse(onDate||today());if(!b||!n||n<b)return '';
 let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();
 if(d<0){m--;d+=daysIn(n.getFullYear(),n.getMonth()===0?12:n.getMonth())}
 if(m<0){y--;m+=12}
 if(y<=0)return m>0?bn(m)+' মাস'+(d>0?' '+bn(d)+' দিন':''):bn(d)+' দিন';
 return bn(y)+' বছর'+(m>0?' '+bn(m)+' মাস':'');
};

/* ---------- খরচের রেকর্ড (বিদ্যমান db.expenses) ---------- */
P.expenses=function(){return ((typeof db!=='undefined'&&db.expenses)||[]).filter(x=>x&&!x.deletedAt&&!x.deleted)};
P.dateOf=x=>String(x&&x.date||'').slice(0,10);
P.catOf=x=>String((x&&(x.category||x.title))||'অন্যান্য').trim()||'অন্যান্য';
P.addExpense=function(o){
 if(typeof db==='undefined')return null;
 const date=o.date||today();const id='tx_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
 const by=(P.me()||{}).u||'';
 (db.transactions=db.transactions||[]).push({id,type:'expense',title:o.title,note:o.note||'',amount:o.amount,date:date+'T00:00',due:0,createdBy:by,deletedAt:null,editHistory:[],p88:o.ref||''});
 (db.expenses=db.expenses||[]).push({type:'expense',date:date+'T00:00',category:o.category||o.title,title:o.title,note:o.note||'',amount:o.amount,createdAt:new Date().toISOString(),createdBy:by,p88:o.ref||''});
 return id;
};
P.removeExpenseByRef=function(ref){
 if(!ref||typeof db==='undefined')return;
 db.expenses=(db.expenses||[]).filter(x=>x.p88!==ref);
 db.transactions=(db.transactions||[]).filter(x=>x.p88!==ref);
};

/* ---------- পেজ নিবন্ধন ও রাউটার ---------- */
P.reg=function(def){P.pages[def.id]=def;if(!P.order.includes(def.id))P.order.push(def.id)};
P.cur=null;
P.rerender=function(){
 const c=document.getElementById('content');const d=P.pages[P.cur];
 if(!c||!d)return;
 const y=window.scrollY;c.innerHTML='';
 const wrap=document.createElement('div');wrap.className='p88-page';wrap.dataset.page=d.id;
 wrap.innerHTML='<header class="p88-head"><div class="p88-head-ic" aria-hidden="true">'+d.ic+'</div><div><p class="p88-eyebrow">'+esc(d.eyebrow||'পরিবার প্লাস')+'</p><h2>'+esc(d.t)+'</h2><p class="p88-sub">'+esc(d.d||'')+'</p></div>'+(d.actions?'<div class="p88-head-actions">'+d.actions()+'</div>':'')+'</header>'+tabStrip(d.id)+'<div class="p88-body" id="p88-body"></div>';
 c.appendChild(wrap);
 const body=wrap.querySelector('#p88-body');
 try{d.render(body)}catch(e){console.error('v88 render',d.id,e);body.innerHTML='<div class="p88-empty"><b>পেজটি দেখাতে সমস্যা হয়েছে।</b><p>পেজ রিফ্রেশ করে আবার চেষ্টা করুন।</p></div>'}
 window.scrollTo(0,y);
};
function tabStrip(cur){
 const ids=P.order.filter(id=>P.pages[id]&&!P.pages[id].hideTab&&P.allowed(id));
 return '<nav class="p88-tabs" aria-label="পরিবার প্লাস">'+ids.map(id=>'<button type="button" class="p88-tab'+(id===cur?' on':'')+'" data-p88-go="'+id+'"><span aria-hidden="true">'+P.pages[id].ic+'</span>'+esc(P.pages[id].short||P.pages[id].t)+'</button>').join('')+'</nav>';
}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-p88-go]');
 if(g){e.preventDefault();window.show&&window.show(g.dataset.p88Go)}
});
P.go=function(id){if(typeof window.show==='function')window.show(id)};

/* ---------- অনুমতি (ভূমিকা) ---------- */
P.blockedSet=function(){
 const m=P.me();if(!m||m.role==='admin')return new Set();
 const s=P.S();const pr=s&&s.perms&&s.perms[m.u];
 return new Set((pr&&Array.isArray(pr.blocked))?pr.blocked:[]);
};
P.allowed=function(page){
 if(page==='home'||page==='profile'||page==='settings')return true;
 if(page==='v88roles')return P.isAdmin();
 return !P.blockedSet().has(page);
};

/* ---------- নেভিগেশনে যুক্ত করা ---------- */
function ensureNav(){
 const nav=document.querySelector('#app .nav');if(!nav)return;
 const anchor=document.getElementById('n-life86')||document.getElementById('n-work85')||document.getElementById('n-tasks')||document.getElementById('n-calendar');
 let ref=anchor;
 if(!document.getElementById('p88-navlabel')&&anchor&&anchor.parentNode){
  const l=document.createElement('div');l.id='p88-navlabel';l.className='p88-navlabel';l.textContent='পরিবার প্লাস';
  anchor.parentNode.insertBefore(l,anchor.nextSibling);ref=l;
 }else if(document.getElementById('p88-navlabel'))ref=document.getElementById('p88-navlabel');
 P.order.forEach(id=>{
  const d=P.pages[id];if(!d||d.hideNav)return;
  let b=document.getElementById('n-'+id);
  if(!b){
   b=document.createElement('button');b.type='button';b.className='navItem57 p88-nav';b.id='n-'+id;b.title=d.t;
   b.innerHTML='<span class="navItemIcon57">'+d.ic+'</span><b>'+esc(d.short||d.t)+'</b>';
   b.onclick=()=>window.show(id);
   if(ref&&ref.parentNode){ref.parentNode.insertBefore(b,ref.nextSibling)}else nav.appendChild(b);
  }
  ref=b;
  b.style.display=P.allowed(id)?'':'none';
  b.classList.toggle('active',P.cur===id);
 });
}
P.ensureNav=ensureNav;

function hook(){
 if(typeof window.show!=='function'||!document.getElementById('content')||!document.getElementById('app')){setTimeout(hook,250);return}
 if(window.show.__p88)return;
 const old=window.show;
 const wrapped=function(page,fromHistory){
  if(typeof page==='string'&&page.indexOf('v88')===0&&P.pages[page]){
   if(!P.allowed(page)){P.toast('এই অংশ দেখার অনুমতি নেই।','warn');return old.call(this,'home',fromHistory)}
   old.call(this,'home',true);
   P.cur=page;P.rerender();
   document.querySelectorAll('#app .nav button').forEach(x=>x.classList.toggle('active',x.id==='n-'+page));
   if(!fromHistory){try{history.pushState({page:page},'','#'+page)}catch(e){}}
   try{document.getElementById('app').classList.remove('mobileNavOpen');document.body.classList.remove('ui56DrawerOpen');document.body.style.overflow=''}catch(e){}
   window.scrollTo(0,0);
   return;
  }
  if(typeof page==='string'&&page!=='home'&&!P.allowed(page)){
   P.toast('এই অংশ দেখার অনুমতি নেই।','warn');return old.call(this,'home',fromHistory);
  }
  P.cur=null;
  document.querySelectorAll('#app .nav .p88-nav').forEach(x=>x.classList.remove('active'));
  return old.apply(this,arguments);
 };
 wrapped.__p88=true;window.show=wrapped;
 let q=false;
 new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;ensureNav();P.applyPerms();if(P.onMutate)P.onMutate()})}).observe(document.getElementById('app'),{childList:true,subtree:true});
 ensureNav();P.applyPerms();
 /* পেজ খোলার সময় hash থাকলে */
 const h=(location.hash||'').replace('#','');if(P.pages[h]&&P.me())setTimeout(()=>window.show(h,true),400);
}

/* বাটন/টাইল লুকানো (অনুমতি নেই এমন পেজের) */
P.applyPerms=function(){
 const bl=P.blockedSet();
 const app=document.getElementById('app');if(!app)return;
 document.querySelectorAll('#app .nav button[id^="n-"]').forEach(b=>{
  const id=b.id.slice(2);
  if(id.indexOf('v88')===0)return;
  b.style.display=bl.has(id)?'none':'';
 });
 if(!bl.size){app.querySelectorAll('[data-p88-hid]').forEach(e=>{e.style.display='';e.removeAttribute('data-p88-hid')});return}
 app.querySelectorAll('[onclick*="show("]').forEach(e=>{
  const m=/show\(\s*['"]([\w-]+)['"]/.exec(e.getAttribute('onclick')||'');
  if(m&&bl.has(m[1])){e.style.display='none';e.setAttribute('data-p88-hid','1')}
 });
};

/* ---------- সতর্কবার্তা (হোম উইজেট ও নোটিফিকেশনের জন্য) ---------- */
P.alerts=function(){
 const out=[];const t=today();
 const bl=P.blockedSet();
 const ok=id=>!bl.has(id);
 ['bills','vax','appts','bdays','budget'].forEach(k=>{
  const f=P.alertSrc&&P.alertSrc[k];if(!f)return;
  try{f(out,t,ok)}catch(e){console.warn('v88 alert',k,e)}
 });
 const rank={bad:0,warn:1,good:2,info:3};
 out.sort((a,b)=>(rank[a.lvl]-rank[b.lvl])||(a.days-b.days));
 return out;
};
P.alertSrc={};

/* ---------- ব্রাউজার নোটিফিকেশন (দিনে একবার) ---------- */
P.notifyOn=async function(){
 if(!('Notification' in window)){P.toast('এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।','warn');return}
 try{
  const r=await Notification.requestPermission();
  if(r==='granted'){P.toast('নোটিফিকেশন চালু হয়েছে।','ok');P.notifyDaily(true)}
  else P.toast('অনুমতি পাওয়া যায়নি।','warn');
 }catch(e){P.toast('নোটিফিকেশন চালু করা যায়নি।','warn')}
 if(P.onMutate)P.onMutate(true);
};
P.notifyDaily=function(force){
 try{
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const s=P.S();if(!s)return;const t=today();
  if(!force&&s.notified.last===t)return;
  const al=P.alerts().filter(a=>a.lvl==='bad'||a.lvl==='warn'||a.days<=1).slice(0,4);
  if(!al.length)return;
  s.notified.last=t;P.save();
  const body=al.map(a=>a.text).join('\n');
  const opts={body,icon:'./icon-192.png',badge:'./icon-192.png',tag:'p88-daily'};
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){
   navigator.serviceWorker.getRegistration().then(r=>{if(r&&r.showNotification)r.showNotification('আমাদের পরিবার — আজকের নজর',opts);else new Notification('আমাদের পরিবার — আজকের নজর',opts)}).catch(()=>{try{new Notification('আমাদের পরিবার — আজকের নজর',opts)}catch(e){}});
  }else new Notification('আমাদের পরিবার — আজকের নজর',opts);
 }catch(e){}
};
setInterval(()=>{if(P.me())P.notifyDaily()},60*60*1000);
setTimeout(()=>{if(P.me())P.notifyDaily()},6000);

/* ---------- শুরু ---------- */
P.boot=function(){hook()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',P.boot);else P.boot();
})();
