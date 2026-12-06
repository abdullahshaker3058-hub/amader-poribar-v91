/* v88 — বিল ও কিস্তি ট্র্যাকার, মাসিক বাজেট ও ক্যাটেগরি চার্ট */
(function(){
'use strict';
const P=window.P88;if(!P)return;
const {esc,bn,pad,today,parse,diff,daysIn,dateBN,dateShort,ymNow,ymAdd,ymLabel,money,uid,num}=P;
const st=()=>P.S();

/* ========================= বিল ও কিস্তি ========================= */
const KINDS=[['বাড়িভাড়া','🏠'],['বিদ্যুৎ','💡'],['গ্যাস','🔥'],['পানি','💧'],['ইন্টারনেট','📶'],['মোবাইল','📱'],['কিস্তি / ঋণ','🏦'],['স্কুল / কোচিং ফি','🎓'],['বীমা','🛡️'],['অন্যান্য','🧾']];
const kIcon=k=>(KINDS.find(x=>x[0]===k)||[0,'🧾'])[1];
const FREQ=[['monthly','প্রতি মাসে'],['yearly','প্রতি বছরে'],['once','একবারের']];
let billYm=ymNow();

function monthsBetween(a,b){const [y1,m1]=a.split('-').map(Number),[y2,m2]=b.split('-').map(Number);return (y2-y1)*12+(m2-m1)}
/* কোনো মাসে বিলের নির্ধারিত তারিখ (না থাকলে null) */
function occ(b,ym){
 if(b.active===false)return null;
 if(b.freq==='once')return (b.date&&b.date.slice(0,7)===ym)?b.date:null;
 const [y,m]=ym.split('-').map(Number);
 const start=b.start||ym;
 if(ym<start)return null;
 if(b.freq==='yearly'){if(Number(b.month)!==m)return null}
 else if(num(b.total)>0&&monthsBetween(start,ym)+1>num(b.total))return null;
 return ym+'-'+pad(Math.min(Math.max(1,num(b.day)||1),daysIn(y,m)));
}
const paidOf=(b,ym)=>(b.pays&&b.pays[ym])||null;
function stat(b,ym,due){
 const p=paidOf(b,ym);if(p)return {k:'ok',t:'✓ পরিশোধিত • '+dateShort(p.on),d:9999};
 const d=diff(due,today());
 if(d<0)return {k:'bad',t:bn(-d)+' দিন দেরি',d};
 if(d===0)return {k:'warn',t:'আজই দেওয়ার দিন',d};
 if(d<=num(b.remind||3))return {k:'warn',t:bn(d)+' দিন বাকি',d};
 return {k:'info',t:bn(d)+' দিন পরে',d};
}
function overdueList(){
 const out=[],t=today(),now=ymNow();
 st().bills.forEach(b=>{
  if(b.active===false)return;
  let from=b.start||b.date&&b.date.slice(0,7)||now;
  const floor=ymAdd(now,-12);if(from<floor)from=floor;
  for(let ym=from;ym<=now;ym=ymAdd(ym,1)){
   const due=occ(b,ym);if(!due||paidOf(b,ym))continue;
   if(diff(due,t)<0)out.push({b,ym,due});
  }
 });
 return out.sort((a,b)=>a.due.localeCompare(b.due));
}
function paidCount(b){return Object.keys(b.pays||{}).length}

function billRow(b,ym,due,compact){
 const s=stat(b,ym,due);const p=paidOf(b,ym);
 const inst=num(b.total)>0?'<small>কিস্তি '+bn(monthsBetween(b.start||ym,ym)+1)+'/'+bn(b.total)+'</small>':'';
 return '<div class="p88-li '+s.k+'"><div class="p88-ic-lg" aria-hidden="true">'+kIcon(b.kind)+'</div><div class="grow"><b>'+esc(b.title)+'</b><small>'+esc(b.kind||'')+' • '+(compact?ymLabel(ym)+' • ':'')+'শেষ তারিখ '+dateBN(due)+'</small>'+inst+'</div><div class="p88-amt">'+money(p?p.amt:b.amount)+'</div><span class="p88-pill '+s.k+'">'+esc(s.t)+'</span><div class="p88-li-act">'+(p?'<button class="p88-ic" title="পরিশোধ বাতিল" data-a="unpay" data-id="'+b.id+'" data-ym="'+ym+'">↺</button>':'<button class="p88-btn sm" data-a="pay" data-id="'+b.id+'" data-ym="'+ym+'">পরিশোধ</button>')+'</div></div>';
}

function renderBills(b){
 const s=st();const t=today();
 const items=[];s.bills.forEach(x=>{const due=occ(x,billYm);if(due)items.push({b:x,due})});
 items.sort((a,c)=>a.due.localeCompare(c.due));
 const total=items.reduce((a,x)=>a+num((paidOf(x.b,billYm)||x.b).amt||x.b.amount),0);
 const paid=items.filter(x=>paidOf(x.b,billYm)).reduce((a,x)=>a+num(paidOf(x.b,billYm).amt),0);
 const od=overdueList();const odAmt=od.reduce((a,x)=>a+num(x.b.amount),0);
 const pct=total?Math.min(100,Math.round(paid/total*100)):0;
 b.innerHTML=
 '<div class="p88-monthnav"><button class="p88-ic" data-a="bprev" aria-label="আগের মাস">‹</button><div><b>'+ymLabel(billYm)+'</b>'+(billYm!==ymNow()?'<button class="p88-link" data-a="bnow">এই মাসে ফিরুন</button>':'')+'</div><button class="p88-ic" data-a="bnext" aria-label="পরের মাস">›</button></div>'+
 '<div class="p88-stats"><div class="p88-stat"><span>এ মাসের মোট</span><b>'+money(total)+'</b></div><div class="p88-stat ok"><span>পরিশোধিত</span><b>'+money(paid)+'</b></div><div class="p88-stat warn"><span>বাকি</span><b>'+money(total-paid)+'</b></div><div class="p88-stat '+(od.length?'bad':'')+'"><span>দেরি হয়েছে</span><b>'+(od.length?bn(od.length)+'টি • '+money(odAmt):'নেই')+'</b></div></div>'+
 '<div class="p88-bar big" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><p class="p88-muted center">'+bn(pct)+'% পরিশোধ হয়েছে</p>'+
 (od.length&&billYm===ymNow()?'<section class="p88-card bad"><h4 class="p88-gh">⚠️ দেরি হয়ে গেছে</h4><div class="p88-list">'+od.map(x=>billRow(x.b,x.ym,x.due,true)).join('')+'</div></section>':'')+
 '<div class="p88-row between"><h3 class="p88-h3 m0">'+ymLabel(billYm)+'-এর বিল ও কিস্তি</h3><button class="p88-btn" data-a="bnew">＋ নতুন বিল</button></div>'+
 (items.length?'<section class="p88-card"><div class="p88-list">'+items.filter(x=>!(od.some(o=>o.b.id===x.b.id&&o.ym===billYm)&&billYm===ymNow())).map(x=>billRow(x.b,billYm,x.due)).join('')+'</div></section>':'<div class="p88-empty"><div class="p88-empty-ic">🧾</div><b>এ মাসে কোনো বিল নেই</b><p>বাড়িভাড়া, বিদ্যুৎ, ইন্টারনেট বা কিস্তি যোগ করুন—প্রতি মাসে নিজে থেকে তালিকায় আসবে।</p></div>')+
 (s.bills.length?'<h4 class="p88-gh pad">সব নিয়মিত বিল ও কিস্তি</h4><section class="p88-card"><div class="p88-list">'+s.bills.map(x=>{
  const pc=paidCount(x);const done=num(x.total)>0&&pc>=num(x.total);
  return '<div class="p88-li'+(x.active===false||done?' dim':'')+'"><div class="p88-ic-lg">'+kIcon(x.kind)+'</div><div class="grow"><b>'+esc(x.title)+'</b><small>'+money(x.amount)+' • '+(FREQ.find(f=>f[0]===x.freq)||FREQ[0])[1]+(x.freq==='monthly'?' • প্রতি '+bn(x.day)+' তারিখ':x.freq==='yearly'?' • '+P.MONTHS[(x.month||1)-1]+' '+bn(x.day):x.freq==='once'?' • '+dateBN(x.date):'')+'</small>'+(num(x.total)>0?'<div class="p88-bar"><i style="width:'+Math.min(100,Math.round(pc/num(x.total)*100))+'%"></i></div><small>'+bn(pc)+'/'+bn(x.total)+' কিস্তি পরিশোধ'+(done?' — শেষ 🎉':'')+'</small>':'')+'</div><div class="p88-li-act"><button class="p88-ic" title="'+(x.active===false?'চালু করুন':'বিরতি')+'" data-a="btoggle" data-id="'+x.id+'">'+(x.active===false?'▶':'⏸')+'</button><button class="p88-ic" title="সম্পাদনা" data-a="bedit" data-id="'+x.id+'">✎</button><button class="p88-ic danger" title="মুছুন" data-a="bdel" data-id="'+x.id+'">🗑</button></div></div>'}).join('')+'</div></section>':'');
}

function billForm(x){
 x=x||{};
 const o=P.modal('<h3 class="p88-h3">'+(x.id?'বিল সম্পাদনা':'নতুন বিল / কিস্তি')+'</h3>'+
  P.field('bl-title','নাম','text',x.title,'placeholder="যেমন: ফ্ল্যাট ভাড়া, ব্র্যাক ব্যাংক কিস্তি"')+
  '<div class="p88-two">'+P.select('bl-kind','ধরন',KINDS.map(k=>k[0]),x.kind||'বিদ্যুৎ')+P.field('bl-amt','টাকা','number',x.amount,'min="0" inputmode="numeric"')+'</div>'+
  '<div class="p88-two">'+P.select('bl-freq','কত দিন পরপর',FREQ,x.freq||'monthly')+P.field('bl-day','মাসের কত তারিখে','number',x.day||10,'min="1" max="31"')+'</div>'+
  '<div id="bl-yearly" class="p88-two" style="display:none">'+P.select('bl-month','কোন মাসে',P.MONTHS.map((m,i)=>[i+1,m]),x.month||1)+'<span></span></div>'+
  '<div id="bl-once" style="display:none">'+P.field('bl-date','তারিখ','date',x.date||today())+'</div>'+
  '<div id="bl-inst" class="p88-two">'+P.field('bl-total','মোট কিস্তি (না থাকলে ফাঁকা)','number',x.total||'','min="0"')+P.field('bl-start','শুরুর মাস','month',x.start||ymNow())+'</div>'+
  P.select('bl-remind','কয়দিন আগে মনে করাবে',[[1,'১ দিন আগে'],[3,'৩ দিন আগে'],[5,'৫ দিন আগে'],[7,'৭ দিন আগে']],x.remind||3)+
  '<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="bl-save">সংরক্ষণ</button></div>');
 const sync=()=>{const f=P.val('bl-freq');o.querySelector('#bl-yearly').style.display=f==='yearly'?'':'none';o.querySelector('#bl-once').style.display=f==='once'?'':'none';o.querySelector('#bl-inst').style.display=f==='monthly'?'':'none';o.querySelector('#bl-day').closest('.p88-field').style.display=f==='once'?'none':''};
 o.querySelector('#bl-freq').onchange=sync;sync();
 o.querySelector('#bl-save').onclick=()=>{
  const title=P.val('bl-title'),amount=num(P.val('bl-amt')),f=P.val('bl-freq');
  if(!title)return P.toast('বিলের নাম দিন।','warn');
  if(!(amount>0))return P.toast('সঠিক টাকার পরিমাণ দিন।','warn');
  if(f==='once'&&!P.validDate(P.val('bl-date')))return P.toast('তারিখ দিন।','warn');
  const day=Math.min(31,Math.max(1,num(P.val('bl-day'))||1));
  const rec=Object.assign({},x,{id:x.id||uid('bl'),title,kind:P.val('bl-kind'),amount,freq:f,day,month:num(P.val('bl-month'))||1,date:f==='once'?P.val('bl-date'):'',total:f==='monthly'?Math.max(0,Math.floor(num(P.val('bl-total')))):0,start:P.val('bl-start')||ymNow(),remind:num(P.val('bl-remind'))||3,active:x.active!==false,pays:x.pays||{}});
  const s=st();const i=s.bills.findIndex(y=>y.id===rec.id);if(i>=0)s.bills[i]=rec;else s.bills.push(rec);
  P.save();P.close();P.toast('সংরক্ষিত হয়েছে।','ok');P.rerender();
 };
}

function payForm(b,ym){
 const due=occ(b,ym)||today();
 const o=P.modal('<h3 class="p88-h3">পরিশোধ — '+esc(b.title)+'</h3><p class="p88-p">'+ymLabel(ym)+' • শেষ তারিখ '+dateBN(due)+'</p>'+
  '<div class="p88-two">'+P.field('py-amt','টাকা','number',b.amount,'min="0"')+P.field('py-date','পরিশোধের তারিখ','date',today(),'max="'+today()+'"')+'</div>'+
  '<label class="p88-check"><input type="checkbox" id="py-exp" checked><span>“হিসাব” অংশে খরচ হিসেবেও যোগ করুন</span></label>'+
  '<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="py-ok">পরিশোধ হয়েছে</button></div>');
 o.querySelector('#py-ok').onclick=()=>{
  const amt=num(P.val('py-amt')),on=P.val('py-date');
  if(!(amt>0)||!P.validDate(on))return P.toast('সঠিক টাকা ও তারিখ দিন।','warn');
  const rec={on,amt,ref:''};
  if(o.querySelector('#py-exp').checked){
   rec.ref=uid('bp');
   P.addExpense({title:b.title,category:b.kind&&b.kind!=='অন্যান্য'?b.kind:b.title,amount:amt,date:on,note:'বিল/কিস্তি — '+ymLabel(ym),ref:rec.ref});
  }
  b.pays=b.pays||{};b.pays[ym]=rec;
  P.save();P.close();P.toast('পরিশোধ নথিভুক্ত হয়েছে।','ok');P.rerender();
 };
}

/* ========================= বাজেট ========================= */
let budYm=ymNow();
const PRESET=['বাজার','বিল','যাতায়াত','চিকিৎসা','শিক্ষা','বিনোদন','কেনাকাটা','অন্যান্য'];
const COLORS=['#10b981','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#84cc16','#f97316','#64748b'];
function spentBy(ym){
 const map={};let total=0,undated=0;
 P.expenses().forEach(x=>{
  if(x.type!=='expense')return;
  const d=P.dateOf(x);if(!d){undated++;return}
  if(d.slice(0,7)!==ym)return;
  const c=P.catOf(x),a=num(x.amount);map[c]=(map[c]||0)+a;total+=a;
 });
 return {map,total,undated};
}
function donut(entries,total){
 if(!total)return '<div class="p88-donut empty"><span>খরচ নেই</span></div>';
 const r=54,c=2*Math.PI*r;let off=0;
 const segs=entries.map(([n,v],i)=>{const len=v/total*c;const s='<circle cx="70" cy="70" r="'+r+'" fill="none" stroke="'+COLORS[i%COLORS.length]+'" stroke-width="20" stroke-dasharray="'+len.toFixed(2)+' '+(c-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 70 70)"><title>'+esc(n)+': '+money(v)+'</title></circle>';off+=len;return s}).join('');
 return '<svg class="p88-donut" viewBox="0 0 140 140" role="img" aria-label="খরচের ভাগ"><circle cx="70" cy="70" r="'+r+'" fill="none" class="track" stroke-width="20"/>'+segs+'<text x="70" y="66" text-anchor="middle" class="l">মোট খরচ</text><text x="70" y="86" text-anchor="middle" class="n">'+esc(money(total))+'</text></svg>';
}
function budLevel(spent,limit){if(!(limit>0))return 'info';const p=spent/limit;return p>=1?'bad':p>=.8?'warn':'ok'}

function renderBudget(b){
 const s=st();const sp=spentBy(budYm);
 const entries=Object.entries(sp.map).sort((a,c)=>c[1]-a[1]);
 const limitTotal=num(s.budget.total);
 const cats=Array.from(new Set(entries.map(e=>e[0]).concat(Object.keys(s.budget.cats))));
 cats.sort((a,c)=>(sp.map[c]||0)-(sp.map[a]||0));
 const pct=limitTotal?Math.round(sp.total/limitTotal*100):0;
 const lv=budLevel(sp.total,limitTotal);
 const isNow=budYm===ymNow();
 const dLeft=isNow?daysIn(...ymNow().split('-').map(Number))-parse(today()).getDate()+1:0;
 const prev=spentBy(ymAdd(budYm,-1)).total;
 const trend=[];for(let i=5;i>=0;i--){const ym=ymAdd(budYm,-i);trend.push([ym,spentBy(ym).total])}
 const mx=Math.max(1,...trend.map(x=>x[1]));
 b.innerHTML=
 '<div class="p88-monthnav"><button class="p88-ic" data-a="gprev" aria-label="আগের মাস">‹</button><div><b>'+ymLabel(budYm)+'</b>'+(isNow?'':'<button class="p88-link" data-a="gnow">এই মাসে ফিরুন</button>')+'</div><button class="p88-ic" data-a="gnext" aria-label="পরের মাস">›</button></div>'+
 '<section class="p88-card p88-budhero '+lv+'"><div class="p88-row between"><div><span class="p88-muted">মাসিক মোট বাজেট</span><h3 class="p88-big">'+(limitTotal?money(limitTotal):'ঠিক করা নেই')+'</h3></div><button class="p88-btn sm" data-a="gset">⚙ বাজেট ঠিক করুন</button></div>'+
  (limitTotal?'<div class="p88-bar big '+lv+'"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="p88-row between"><span>খরচ হয়েছে <b>'+money(sp.total)+'</b> ('+bn(pct)+'%)</span><span>'+(sp.total>limitTotal?'<b class="neg">'+money(sp.total-limitTotal)+' বেশি</b>':'বাকি <b>'+money(limitTotal-sp.total)+'</b>')+'</span></div>'+
   (isNow&&sp.total<limitTotal&&dLeft>0?'<p class="p88-muted">মাস শেষ হতে '+bn(dLeft)+' দিন বাকি — দিনে গড়ে '+money((limitTotal-sp.total)/dLeft)+' খরচ করতে পারবেন।</p>':'')+
   (lv==='bad'?'<p class="p88-alert bad">⚠️ বাজেটের সীমা পেরিয়ে গেছে।</p>':lv==='warn'?'<p class="p88-alert warn">⚠️ বাজেটের ৮০% ছাড়িয়েছে, সাবধানে খরচ করুন।</p>':''):
   '<p class="p88-muted">মাসিক বাজেট ঠিক করলে খরচ সীমার কাছাকাছি গেলে সতর্ক করা হবে।</p>')+
  (prev>0?'<p class="p88-muted">গত মাসের খরচ: '+money(prev)+(sp.total?' • '+(sp.total>prev?'<b class="neg">'+bn(Math.round((sp.total-prev)/prev*100))+'% বেশি</b>':'<b class="pos">'+bn(Math.round((prev-sp.total)/prev*100))+'% কম</b>'):'')+'</p>':'')+
 '</section>'+
 '<div class="p88-grid2"><section class="p88-card"><h4 class="p88-gh">ক্যাটেগরি অনুযায়ী ভাগ</h4><div class="p88-donutwrap">'+donut(entries,sp.total)+'<ul class="p88-legend">'+entries.slice(0,8).map(([n,v],i)=>'<li><i style="background:'+COLORS[i%COLORS.length]+'"></i><span>'+esc(n)+'</span><b>'+bn(Math.round(v/sp.total*100))+'%</b></li>').join('')+'</ul></div></section>'+
 '<section class="p88-card"><h4 class="p88-gh">গত ৬ মাসের খরচ</h4><div class="p88-trend">'+trend.map(([ym,v])=>'<div class="col'+(ym===budYm?' on':'')+'"><b>'+(v?money(v).replace('৳',''):'')+'</b><div class="bar"><i style="height:'+Math.max(2,Math.round(v/mx*100))+'%"></i></div><span>'+P.MONTHS[Number(ym.slice(5))-1].slice(0,3)+'</span></div>').join('')+'</div></section></div>'+
 '<section class="p88-card"><div class="p88-row between"><h4 class="p88-gh m0">ক্যাটেগরি বাজেট</h4><button class="p88-btn ghost sm" data-a="gset">সম্পাদনা</button></div>'+
 (cats.length?'<div class="p88-list">'+cats.map(c=>{const sp1=sp.map[c]||0,lim=num(s.budget.cats[c]);const l=budLevel(sp1,lim);const p=lim?Math.min(100,Math.round(sp1/lim*100)):0;
  return '<div class="p88-li slim"><div class="grow"><div class="p88-row between"><b>'+esc(c)+'</b><span>'+money(sp1)+(lim?' / '+money(lim):'')+'</span></div>'+(lim?'<div class="p88-bar '+l+'"><i style="width:'+p+'%"></i></div>':'<small>সীমা ঠিক করা নেই</small>')+'</div>'+(lim?'<span class="p88-pill '+l+'">'+bn(Math.round(sp1/lim*100))+'%</span>':'')+'</div>'}).join('')+'</div>':'<div class="p88-empty small"><b>এ মাসে কোনো খরচ নেই</b><p>“হিসাব” অংশে খরচ যোগ করলে এখানে চার্ট ও হিসাব আসবে।</p></div>')+'</section>'+
 (sp.undated?'<p class="p88-note">ℹ️ তারিখ ছাড়া '+bn(sp.undated)+'টি খরচের রেকর্ড চার্টে ধরা হয়নি।</p>':'');
}

function budgetForm(){
 const s=st();const sp=spentBy(budYm);
 const cats=Array.from(new Set(PRESET.concat(Object.keys(sp.map),Object.keys(s.budget.cats))));
 const dflt=num(s.budget.total)||num((db.v38||{}).budget)||'';
 const o=P.modal('<h3 class="p88-h3">বাজেট ঠিক করুন</h3><p class="p88-muted">প্রতি মাসের জন্য প্রযোজ্য। ফাঁকা রাখলে ওই ক্যাটেগরির সীমা থাকবে না।</p>'+
  P.field('bg-total','মাসিক মোট বাজেট (৳)','number',dflt,'min="0" inputmode="numeric"')+
  '<h4 class="p88-gh">ক্যাটেগরি অনুযায়ী সীমা</h4><div class="p88-catgrid">'+cats.map((c,i)=>'<label class="p88-field"><span>'+esc(c)+'</span><input type="number" min="0" inputmode="numeric" data-cat="'+esc(c)+'" value="'+esc(s.budget.cats[c]||'')+'"></label>').join('')+'</div>'+
  '<div class="p88-two">'+P.field('bg-newc','নতুন ক্যাটেগরি','text','','placeholder="যেমন: ঈদ"')+P.field('bg-newv','সীমা (৳)','number','','min="0"')+'</div>'+
  '<div class="p88-actions"><button class="p88-btn ghost" data-p88-close>বাতিল</button><button class="p88-btn" id="bg-ok">সংরক্ষণ</button></div>',{wide:1});
 o.querySelector('#bg-ok').onclick=()=>{
  const b=st().budget;b.total=Math.max(0,num(P.val('bg-total')));b.cats={};
  o.querySelectorAll('[data-cat]').forEach(i=>{const v=num(i.value);if(v>0)b.cats[i.dataset.cat]=v});
  const nc=P.val('bg-newc'),nv=num(P.val('bg-newv'));if(nc&&nv>0)b.cats[nc]=nv;
  P.save();P.close();P.toast('বাজেট সংরক্ষিত হয়েছে।','ok');P.rerender();
 };
}

const A={
 bprev(){billYm=ymAdd(billYm,-1);P.rerender()},bnext(){billYm=ymAdd(billYm,1);P.rerender()},bnow(){billYm=ymNow();P.rerender()},
 bnew(){billForm()},
 bedit(d){const x=st().bills.find(y=>y.id===d.id);if(x)billForm(x)},
 btoggle(d){const x=st().bills.find(y=>y.id===d.id);if(x){x.active=x.active===false;P.save();P.rerender()}},
 bdel(d){const x=st().bills.find(y=>y.id===d.id);if(!x)return;P.confirm('“'+x.title+'” ও এর পরিশোধের ইতিহাস মুছে ফেলবেন? (“হিসাব”-এ যোগ হওয়া খরচ থেকে যাবে।)','মুছুন',()=>{const s=st();s.bills=s.bills.filter(y=>y.id!==d.id);P.save();P.rerender()})},
 pay(d){const x=st().bills.find(y=>y.id===d.id);if(x)payForm(x,d.ym)},
 unpay(d){const x=st().bills.find(y=>y.id===d.id);if(!x||!x.pays||!x.pays[d.ym])return;
  P.confirm('এই পরিশোধ বাতিল করবেন? “হিসাব”-এ আপনার যোগ করা খরচটিও মুছে যাবে।','বাতিল করুন',()=>{const p=x.pays[d.ym];if(p&&p.ref)P.removeExpenseByRef(p.ref);delete x.pays[d.ym];P.save();P.rerender()})},
 gprev(){budYm=ymAdd(budYm,-1);P.rerender()},gnext(){budYm=ymAdd(budYm,1);P.rerender()},gnow(){budYm=ymNow();P.rerender()},
 gset(){budgetForm()}
};
const bind=b=>{b.onclick=e=>{const x=e.target.closest('[data-a]');if(x&&A[x.dataset.a])A[x.dataset.a](x.dataset,x)}};

P.reg({id:'v88bill',ic:'🧾',t:'বিল ও কিস্তি',short:'বিল ও কিস্তি',d:'বাড়িভাড়া, ইউটিলিটি, কিস্তি ও ফি—শেষ তারিখ, পরিশোধ আর দেরির হিসাব।',eyebrow:'অর্থ ব্যবস্থাপনা',render(b){bind(b);renderBills(b)}});
P.reg({id:'v88budget',ic:'📊',t:'মাসিক বাজেট',short:'বাজেট',d:'খরচের সীমা ঠিক করুন, ক্যাটেগরির চার্টে দেখুন কোথায় কত যাচ্ছে।',eyebrow:'অর্থ ব্যবস্থাপনা',render(b){bind(b);renderBudget(b)}});

/* সতর্কবার্তা */
P.alertSrc.bills=function(out,t,ok){
 if(!ok('v88bill'))return;
 const od=overdueList();
 if(od.length)out.push({lvl:'bad',ic:'🧾',text:bn(od.length)+'টি বিল/কিস্তির সময় পেরিয়েছে ('+od.slice(0,2).map(x=>x.b.title).join(', ')+(od.length>2?'…':'')+')',page:'v88bill',days:-1});
 const now=ymNow();
 [now,ymAdd(now,1)].forEach(ym=>st().bills.forEach(b=>{
  const due=occ(b,ym);if(!due||paidOf(b,ym))return;
  const d=diff(due,t);if(d>=0&&d<=num(b.remind||3))out.push({lvl:d<=1?'warn':'info',ic:kIcon(b.kind),text:b.title+' — '+money(b.amount)+(d===0?' আজই দেওয়ার দিন':' '+bn(d)+' দিন পরে'),page:'v88bill',days:d});
 }));
};
P.alertSrc.budget=function(out,t,ok){
 if(!ok('v88budget'))return;
 const s=st();const lim=num(s.budget.total);const sp=spentBy(ymNow());
 if(lim>0){const l=budLevel(sp.total,lim);if(l==='bad')out.push({lvl:'bad',ic:'📊',text:'এ মাসের বাজেট ছাড়িয়েছে ('+money(sp.total)+' / '+money(lim)+')',page:'v88budget',days:-1});else if(l==='warn')out.push({lvl:'warn',ic:'📊',text:'এ মাসের বাজেটের '+bn(Math.round(sp.total/lim*100))+'% খরচ হয়ে গেছে',page:'v88budget',days:0})}
 Object.keys(s.budget.cats).forEach(c=>{const v=sp.map[c]||0,l=num(s.budget.cats[c]);if(l>0&&v>=l)out.push({lvl:'warn',ic:'📊',text:c+'-এর সীমা ('+money(l)+') পেরিয়েছে',page:'v88budget',days:0})});
};
P.spentBy=spentBy;P.billOcc=occ;P.billPaid=paidOf;P.overdueBills=overdueList;
})();
