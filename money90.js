/* v90.9 একক হিসাবের খাতা: db.transactions (মূল) ও db.expenses (পুরনো) সবসময় এক রাখে।
   যেখানেই খরচ/আয় লেখা, বদলানো বা মোছা হোক — সব পেজ, রিপোর্ট, বাজেট, ড্যাশবোর্ডে একই সংখ্যা আসে। */
(function(){'use strict';
const key=(t,d,ti,a)=>[t||'expense',String(d||'').slice(0,16),String(ti||''),Number(a)||0].join('|');
function sync(){
 if(typeof db==='undefined'||!db)return false;
 const T=db.transactions=Array.isArray(db.transactions)?db.transactions:[],E=db.expenses=Array.isArray(db.expenses)?db.expenses:[];
 let ch=false;const byId=new Map(T.map(x=>[x.id,x])),used=new Set(E.map(e=>e&&e.txid).filter(Boolean)),pool=new Map();
 T.forEach(x=>{if(!x||used.has(x.id))return;const k=key(x.type,x.date,x.title,x.amount);if(!pool.has(k))pool.set(k,[]);pool.get(k).push(x)});
 E.forEach(e=>{if(!e||(e.txid&&byId.has(e.txid)))return;
  const arr=pool.get(key(e.type,e.date,e.title||e.category,e.amount));
  if(arr&&arr.length){const x=arr.shift();e.txid=x.id;e.sd=x.deletedAt||null;ch=true;return}
  if(e.deletedAt||e.deleted)return;
  const id='tx_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
  const x={id,type:e.type||'expense',title:e.title||e.category||'অন্যান্য',category:e.category||'',note:e.note||'',amount:Number(e.amount)||0,date:e.date||e.createdAt||new Date().toISOString().slice(0,16),due:0,createdBy:e.createdBy||'',deletedAt:null,editHistory:[]};
  if(e.p88)x.p88=e.p88;T.push(x);byId.set(id,x);e.txid=id;e.sd=null;ch=true});
 const em=new Map();E.forEach(e=>{if(e&&e.txid)em.set(e.txid,e)});
 T.forEach(x=>{if(!x)return;const e=em.get(x.id);
  if(!e){E.push({type:x.type,date:x.date,category:x.category||x.title,title:x.title,note:x.note||'',amount:Number(x.amount)||0,createdAt:x.createdAt||new Date().toISOString(),createdBy:x.createdBy||'',txid:x.id,deletedAt:x.deletedAt||null,sd:x.deletedAt||null,p88:x.p88});ch=true;return}
  const w={type:x.type,date:x.date,title:x.title,note:x.note||'',amount:Number(x.amount)||0};
  for(const k in w)if(e[k]!==w[k]){e[k]=w[k];ch=true}
  const td=x.deletedAt||null,ed=e.deletedAt||null,sd=e.sd===undefined?null:e.sd;
  if(td!==sd){e.deletedAt=td;e.sd=td;ch=true}else if(ed!==sd){x.deletedAt=ed;e.sd=ed;ch=true}});
 return ch}

/* ===== ঋণ: পরিবারের অতিরিক্ত অংশ ↔ জীবন-সহায়ক এক করা + পরিশোধ হিসাবে যোগ ===== */
const num=v=>Number(v)||0,uid=p=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const normDir=t=>/পাব|পাওনা|নেব|আদায়/.test(String(t||''))?'আমি পাব (পাওনা)':'আমি দেব (দেনা)';
const fxSig=x=>[String(x.name||'').trim(),num(x.amount),normDir(x.dir),x.done?1:0].join('|');
const lSig=r=>[String(r.who||'').trim(),num(r.amount),r.dir||'',num(r.paid)>=num(r.amount)&&num(r.amount)>0?1:0,r.deleted?1:0].join('|');
function debtSync(){
 if(typeof db==='undefined'||!db)return false;let ch=false;
 db.extras=db.extras&&typeof db.extras==='object'?db.extras:{};const F=db.extras.debts=Array.isArray(db.extras.debts)?db.extras.debts:[];
 db.life86=db.life86&&typeof db.life86==='object'?db.life86:{};db.life86.data=db.life86.data&&typeof db.life86.data==='object'?db.life86.data:{};
 const L=db.life86.data.debts=Array.isArray(db.life86.data.debts)?db.life86.data.debts:[];
 const fById=new Map(F.map(x=>[x.id,x])),lById=new Map(L.map(r=>[r.id,r]));
 F.forEach(x=>{if(!x)return;if(!x.id){x.id=uid('x');ch=true}
  let r=x.lid&&lById.get(x.lid);
  if(!r){r={id:uid('r'),deleted:false,createdAt:new Date().toISOString(),who:x.name||'',dir:normDir(x.dir),amount:String(num(x.amount)),paid:x.done?String(num(x.amount)):'0',due:'',note:'',fid:x.id};L.push(r);lById.set(r.id,r);x.lid=r.id;x.s=fxSig(x);r.s=lSig(r);ch=true;return}
  if(fxSig(x)!==x.s&&lSig(r)===r.s){r.who=x.name||'';r.dir=normDir(x.dir);r.amount=String(num(x.amount));
   if(x.done&&num(r.paid)<num(r.amount))r.paid=String(num(r.amount));if(!x.done&&num(r.paid)>=num(r.amount)&&num(r.amount)>0)r.paid='0';
   r.deleted=false;r.fid=x.id;x.s=fxSig(x);r.s=lSig(r);ch=true}});
 L.forEach(r=>{if(!r)return;let x=r.fid&&fById.get(r.fid);
  if(!r.fid){if(r.deleted){r.s=lSig(r);return}x={id:uid('x'),name:r.who||'',amount:num(r.amount),dir:normDir(r.dir),done:num(r.paid)>=num(r.amount)&&num(r.amount)>0,at:new Date().toLocaleDateString('bn-BD'),lid:r.id};F.push(x);fById.set(x.id,x);r.fid=x.id;x.s=fxSig(x);r.s=lSig(r);ch=true;return}
  if(!x){if(lSig(r)===r.s){if(!r.deleted){r.deleted=true;r.s=lSig(r);ch=true}}
   else if(!r.deleted){x={id:r.fid,name:r.who||'',amount:num(r.amount),dir:normDir(r.dir),done:num(r.paid)>=num(r.amount)&&num(r.amount)>0,at:new Date().toLocaleDateString('bn-BD'),lid:r.id};F.push(x);fById.set(x.id,x);x.s=fxSig(x);r.s=lSig(r);ch=true}else{r.s=lSig(r)}return}
  if(lSig(r)!==r.s){if(r.deleted){const k=F.indexOf(x);if(k>=0)F.splice(k,1);fById.delete(x.id);r.s=lSig(r);ch=true}
   else{x.name=r.who||'';x.amount=num(r.amount);x.dir=normDir(r.dir);x.done=num(r.paid)>=num(r.amount)&&num(r.amount)>0;x.s=fxSig(x);r.s=lSig(r);ch=true}}});
 /* পরিশোধ → হিসাবের খাতায় (আমি দেব = খরচ, আমি পাব = আয়) */
 const T=db.transactions=Array.isArray(db.transactions)?db.transactions:[],now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())};
 L.forEach(r=>{if(!r||!r.id)return;const id='tx_debt_'+r.id,paid=r.deleted?0:Math.min(num(r.paid),num(r.amount)||num(r.paid)),inc=/পাব/.test(r.dir||''),title=(inc?'পাওনা আদায়: ':'ঋণ শোধ: ')+(r.who||''),t=T.find(x=>x.id===id);
  if(paid>0){if(!t){T.push({id,type:inc?'income':'expense',title,category:inc?'ঋণ আদায়':'ঋণ শোধ',note:'ঋণ ও কিস্তি থেকে স্বয়ংক্রিয়',amount:paid,date:now(),due:0,createdBy:(typeof me!=='undefined'&&me&&me.u)||'',deletedAt:null,editHistory:[],debt:r.id});ch=true}
   else{if(num(t.amount)!==paid){t.amount=paid;t.date=now();ch=true}if(t.title!==title){t.title=title;ch=true}if(t.type!==(inc?'income':'expense')){t.type=inc?'income':'expense';ch=true}if(t.deletedAt){t.deletedAt=null;ch=true}}}
  else if(t&&!t.deletedAt){t.deletedAt=new Date().toISOString();ch=true}});
 return ch}
function debtTotals(){try{const L=((db.life86||{}).data||{}).debts||[];let owe=0,get=0;L.filter(r=>!r.deleted).forEach(r=>{const b=Math.max(0,num(r.amount)-num(r.paid));/পাব/.test(r.dir||'')?get+=b:owe+=b});/* v91: গ্রাহক/সরবরাহকারীর বাকি — আগে মোট দেনা-পাওনায় ধরা হতো না */(Array.isArray(db.customers)?db.customers:[]).forEach(c=>{get+=Math.max(0,num(c.due))});(Array.isArray(db.suppliers)?db.suppliers:[]).forEach(s=>{owe+=Math.max(0,num(s.due))});return{owe,get}}catch(e){return{owe:0,get:0}}}
/* ===== বাজেট: পরিবারের বাজেট ↔ মূল বাজেট (v88) এক করা, খরচ আসে হিসাব থেকে ===== */
function budgetSync(){
 if(typeof db==='undefined'||!db)return false;let ch=false;
 db.extras=db.extras&&typeof db.extras==='object'?db.extras:{};const F=db.extras.budget=Array.isArray(db.extras.budget)?db.extras.budget:[];
 db.v88=db.v88&&typeof db.v88==='object'?db.v88:{};if(!db.v88.budget||typeof db.v88.budget!=='object')db.v88.budget={total:0,cats:{}};
 const C=db.v88.budget.cats=db.v88.budget.cats&&typeof db.v88.budget.cats==='object'?db.v88.budget.cats:{};
 const bl=db.extras.bl=Array.isArray(db.extras.bl)?db.extras.bl:[];
 F.forEach(x=>{const k=String(x.name||'').trim();if(!k)return;const sig=k+'|'+num(x.limit);
  if(!bl.includes(k)){bl.push(k);C[k]=num(x.limit);x.s=sig;ch=true;return}
  if(x.s!==sig){C[k]=num(x.limit);x.s=sig;ch=true}else if(C[k]!==undefined&&num(C[k])!==num(x.limit)){x.limit=num(C[k]);x.s=k+'|'+num(x.limit);ch=true}});
 const names=new Set(F.map(x=>String(x.name||'').trim()));
 for(let i=bl.length-1;i>=0;i--){const k=bl[i];if(!names.has(k)){delete C[k];bl.splice(i,1);ch=true}else if(C[k]===undefined){const j=F.findIndex(x=>String(x.name||'').trim()===k);if(j>=0)F.splice(j,1);bl.splice(i,1);ch=true}}
 Object.keys(C).forEach(k=>{if(!bl.includes(k)&&num(C[k])>0){F.push({id:uid('x'),name:k,limit:num(C[k]),s:k+'|'+num(C[k]),done:false,at:new Date().toLocaleDateString('bn-BD')});bl.push(k);ch=true}});
 return ch}
function spent(name){try{const mk=new Date().toISOString().slice(0,7),n=String(name||'').trim().toLowerCase(),cat=(window.P88&&P88.catOf)?P88.catOf:(x=>x.category||x.title||'অন্যান্য');
 return (db.expenses||[]).filter(x=>x&&!x.deletedAt&&!x.deleted&&(x.type||'expense')!=='income'&&String(x.date||x.createdAt||'').slice(0,7)===mk&&String(cat(x)).trim().toLowerCase()===n).reduce((s,x)=>s+num(x.amount),0)}catch(e){return 0}}
function all(){let c=false;try{c=budgetSync()||c}catch(e){}try{c=debtSync()||c}catch(e){}try{c=sync()||c}catch(e){}return c}
function run(){try{if(all()&&typeof window.save==='function')window.save()}catch(e){}}
/* ===== ড্যাশবোর্ড ও রিপোর্টে মোট দেনা-পাওনা কার্ড ===== */
const tk=n=>'৳'+Number(Math.round(n)).toLocaleString('bn-BD',{useGrouping:true});
function cards(){try{const t=debtTotals();
 const g=document.querySelector('.dashboardStats58');if(g){let c=document.getElementById('dc90');
  const html='<span class="dashStatIcon58" style="--icon-color:#b54708;--icon-bg:#fff4e0">🤝</span><div class="dashStatCopy58"><span class="dashStatLabel58">দেনা / পাওনা বাকি</span><b class="dashStatValue58">'+tk(t.owe)+' / '+tk(t.get)+'</b><small>দেনা / পাওনা • ট্যাপ করুন</small></div>';
  if(!c){c=document.createElement('article');c.id='dc90';c.className='dashStat58';c.style.cursor='pointer';c.onclick=()=>{try{show('life86');setTimeout(()=>{try{L86.go('debts')}catch(e){}},400)}catch(e){}};g.appendChild(c)}
  if(c.dataset.h!==html){c.innerHTML=html;c.dataset.h=html}}
 const r=document.querySelector('.extraCards57');if(r&&!document.getElementById('rc90')){const d=document.createElement('div');d.id='rc90';d.className='extraMetric57';d.innerHTML='<span>মোট দেনা বাকি</span><b>'+tk(t.owe)+'</b>';const e=document.createElement('div');e.id='rc90b';e.className='extraMetric57';e.innerHTML='<span>মোট পাওনা বাকি</span><b>'+tk(t.get)+'</b>';r.appendChild(d);r.appendChild(e)}}catch(e){}}
function wrap(){
 if(typeof window.save==='function'&&!window.save.__m90){const o=window.save;const w=function(){try{all()}catch(e){}return o.apply(this,arguments)};w.__m90=1;window.save=w}
 if(typeof window.show==='function'&&!window.show.__m90){const o=window.show;const w=function(){run();return o.apply(this,arguments)};w.__m90=1;window.show=w}}
window.AP90={sync,run,all,spent,debtTotals};
setInterval(()=>{wrap();run();cards()},1500);wrap();
})();
