/* Amader Poribar v87 — বয়স ক্যালকুলেটর (স্বাস্থ্য বিভাগ) ও নির্ভুল তারিখ-হিসাব
   পদ্ধতি: জন্মতারিখে পুরো মাস যোগ করতে করতে শেষ তারিখ পর্যন্ত যাওয়া (মাসের শেষ দিন ছোট হলে সেই মাসের শেষ দিন ধরা),
   বাকি দিনগুলো দিন হিসেবে গোনা। এতে দিন কখনো ঋণাত্মক বা ভুল আসে না। */
(function(){
'use strict';
const pad=n=>String(n).padStart(2,'0');
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WD=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const MN=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];

const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayISO=()=>isoOf(new Date());
function parse(s){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)return null;
 const y=+m[1],mo=+m[2],d=+m[3],t=new Date(Date.UTC(y,mo-1,d));
 if(y<1||t.getUTCFullYear()!==y||t.getUTCMonth()!==mo-1||t.getUTCDate()!==d)return null;
 return {y,m:mo,d};
}
const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const dnum=p=>Date.UTC(p.y,p.m-1,p.d)/864e5;
function addMonths(p,n){const t=p.y*12+(p.m-1)+n,y=Math.floor(t/12),m=t-y*12+1;return {y,m,d:Math.min(p.d,dim(y,m))}}
const fmt=p=>bn(p.d)+' '+MN[p.m-1]+' '+bn(p.y);
const wday=p=>WD[new Date(Date.UTC(p.y,p.m-1,p.d)).getUTCDay()];
const fromNum=n=>{const t=new Date(n*864e5);return {y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}};

/* start/end: 'YYYY-MM-DD'. অবৈধ বা শুরু > শেষ হলে null */
function diff(a,b){
 const s=parse(a),e=parse(b);if(!s||!e||dnum(s)>dnum(e))return null;
 let months=(e.y-s.y)*12+(e.m-s.m),c=addMonths(s,months);
 if(dnum(c)>dnum(e)){months--;c=addMonths(s,months)}
 const days=dnum(e)-dnum(c),total=dnum(e)-dnum(s);
 return {years:Math.floor(months/12),months:months%12,days,totalMonths:months,totalDays:total,s,e};
}
function nextBirthday(s,e){
 let y=e.y,c={y,m:s.m,d:Math.min(s.d,dim(y,s.m))};
 if(dnum(c)<dnum(e)){y++;c={y,m:s.m,d:Math.min(s.d,dim(y,s.m))}}
 return {date:c,left:dnum(c)-dnum(e),turning:y-s.y};
}
window.AgeCalc={diff,todayISO,iso:isoOf,parse,addMonths,nextBirthday};

/* ---------- ইন্টারফেস ---------- */
let toEdited=false;
function box(label,val,sub){return `<div class="ag86-box"><small>${esc(label)}</small><b>${val}</b>${sub?`<span>${sub}</span>`:''}</div>`}
function result(){
 const dob=document.getElementById('ag86dob').value,toEl=document.getElementById('ag86to'),out=document.getElementById('ag86out');
 if(!toEdited||!toEl.value){toEl.value=todayISO();toEdited=false}
 const to=toEl.value;
 document.getElementById('ag86today').textContent='আজকের তারিখ: '+(()=>{const t=parse(todayISO());return wday(t)+', '+fmt(t)})();
 if(!dob){out.innerHTML='<p class="muted">জন্মতারিখ দিলেই এখানে হিসাব দেখাবে।</p>';return}
 const s=parse(dob),e=parse(to);
 if(!s){out.innerHTML='<p class="ag86-err">জন্মতারিখ সঠিক নয়।</p>';return}
 if(!e){out.innerHTML='<p class="ag86-err">"যে তারিখ পর্যন্ত" সঠিক নয়।</p>';return}
 if(dnum(s)>dnum(e)){out.innerHTML='<p class="ag86-err">জন্মতারিখ শেষ তারিখের পরে হতে পারে না।</p>';return}
 const r=diff(dob,to),now=new Date(),isToday=to===todayISO();
 const wk=Math.floor(r.totalDays/7),wd=r.totalDays%7;
 const hours=r.totalDays*24+(isToday?now.getHours():0);
 const nb=nextBirthday(s,e);
 const ms=Math.ceil((r.totalDays+(r.totalDays%1000===0?1:0))/1000)*1000,msDate=fromNum(dnum(s)+ms);
 const feb=s.m===2&&s.d===29&&dim(nb.date.y,2)===28;
 const summary=`${bn(r.years)} বছর ${bn(r.months)} মাস ${bn(r.days)} দিন`;
 out.innerHTML=`<div class="ag86-main"><small>${isToday?'আজকের তারিখ অনুযায়ী বয়স':fmt(e)+' তারিখে বয়স'}</small><b>${summary}</b></div>
 <div class="ag86-grid">
 ${box('মোট মাস',bn(r.totalMonths)+' মাস '+bn(r.days)+' দিন')}
 ${box('মোট সপ্তাহ',bn(wk)+' সপ্তাহ '+bn(wd)+' দিন')}
 ${box('মোট দিন',bn(r.totalDays)+' দিন')}
 ${box('মোট ঘণ্টা',bn(hours)+' ঘণ্টা',isToday?'এখন পর্যন্ত':'দিনের শেষ হিসাব ছাড়া')}
 ${box('জন্মের বার',wday(s))}
 ${box('জন্মের তারিখ',fmt(s))}
 </div>
 <div class="ag86-card">${nb.left===0?`<b>🎉 আজই আপনার ${bn(nb.turning)} তম জন্মদিন!</b>`:`<b>🎂 পরবর্তী জন্মদিন:</b> ${wday(nb.date)}, ${fmt(nb.date)}<br>আর <b>${bn(nb.left)} দিন</b> বাকি, তখন বয়স হবে ${bn(nb.turning)} বছর।`}${feb?'<br><span class="muted">২৯ ফেব্রুয়ারি জন্ম হলে সাধারণ বছরে ২৮ ফেব্রুয়ারি ধরা হয়েছে।</span>':''}</div>
 <div class="ag86-card">📅 <b>${bn(ms)} দিন</b> পূর্ণ হবে ${wday(msDate)}, ${fmt(msDate)} (আর ${bn(ms-r.totalDays)} দিন বাকি)</div>
 <div class="ag86-row"><button class="secondary" onclick="AgeUI.copy()">📋 ফলাফল কপি করুন</button></div>`;
 AgeUI.last=`জন্মতারিখ: ${fmt(s)}\n${isToday?'আজকের তারিখ':'হিসাবের তারিখ'}: ${fmt(e)}\nবয়স: ${summary}\nমোট: ${bn(r.totalMonths)} মাস ${bn(r.days)} দিন / ${bn(wk)} সপ্তাহ ${bn(wd)} দিন / ${bn(r.totalDays)} দিন`;
}
const AgeUI=window.AgeUI={
 last:'',
 show(){
  toEdited=false;
  const html=`<h3>🎂 বয়স ক্যালকুলেটর</h3><p class="muted">জন্মতারিখ দিলে আজকের তারিখ অনুযায়ী বছর, মাস, দিনসহ সব হিসাব দেখাবে। চাইলে অন্য যেকোনো তারিখ পর্যন্তও হিসাব করা যায়।</p>
  <p class="muted" id="ag86today"></p>
  <div class="field"><label>জন্মতারিখ</label><input id="ag86dob" type="date" max="${todayISO()}" oninput="AgeUI.calc()" onchange="AgeUI.calc()"></div>
  <div class="field"><label>যে তারিখ পর্যন্ত হিসাব (ডিফল্ট: আজ)</label><div class="ag86-row"><input id="ag86to" type="date" oninput="AgeUI.edit()" onchange="AgeUI.edit()"><button class="secondary" onclick="AgeUI.reset()">আজ</button></div></div>
  <div id="ag86out"></div><button class="secondary" onclick="closeM()">বন্ধ</button>`;
  open(html);
  AgeUI.calc();
 },
 calc(){try{result()}catch(e){const o=document.getElementById('ag86out');if(o)o.innerHTML='<p class="ag86-err">হিসাব করা যায়নি।</p>'}},
 edit(){toEdited=true;AgeUI.calc()},
 reset(){toEdited=false;document.getElementById('ag86to').value=todayISO();AgeUI.calc()},
 async copy(){try{await navigator.clipboard.writeText(AgeUI.last);alert('কপি হয়েছে।')}catch(e){alert('কপি করা যায়নি।')}}
};

/* ---------- স্বাস্থ্য বিভাগে টাইল ---------- */
let tries=0;
function install(){
 if(typeof V38==='undefined'||typeof V38.render!=='function'){if(++tries<60)setTimeout(install,300);return}
 if(V38.render.__ag86)return;
 const old=V38.render;
 V38.render=function(c){
  old.apply(this,arguments);
  try{
   const target=c&&c.querySelector('.grid');
   if(target&&!target.querySelector('.ag86Tile')){
    const b=document.createElement('button');b.className='tile healthOnlyTile ag86Tile';
    b.innerHTML='<span class="ico">🎂</span><b>বয়স ক্যালকুলেটর</b><span class="muted">জন্মতারিখ থেকে বছর, মাস, দিন, ঘণ্টা ও জন্মদিন</span>';
    b.onclick=()=>AgeUI.show();
    target.insertBefore(b,target.firstChild);
   }
  }catch(e){}
 };
 V38.render.__ag86=true;V38.ageCalculator=()=>AgeUI.show();
}
install();
})();
