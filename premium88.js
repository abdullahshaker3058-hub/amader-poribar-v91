/* আমাদের পরিবার v88 — প্রিমিয়াম প্লাস: সার্চ, জন্মদিন কাউন্টডাউন, বাজেট সীমা, সাপ্তাহিক রিপোর্ট */
(function(){'use strict';
const K='ap88_data',bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false}),tk=n=>'৳'+bn(Math.round(+n||0));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const D0=()=>{try{return Object.assign({bd:[],budget:0},JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){return{bd:[],budget:0}}};
 const bS=()=>{try{return window.P88&&P88.S&&P88.S()}catch(e){return null}};
 const canon=()=>{const s=bS();return s&&s.budget?(+s.budget.total||0):0};
 const setCanon=v=>{const s=bS();if(s){s.budget.total=+v||0;try{P88.save()}catch(e){}}};
 const D=()=>{const d=D0(),c=canon();if(c)d.budget=c;else if(d.budget){setCanon(d.budget)}return d};
const S=d=>localStorage.setItem(K,JSON.stringify(d));
const ME=()=>{try{return me}catch(e){return null}};const isAdm=()=>(ME()||{}).role==='admin';
const PG=[['hisab','💰 হিসাব'],['health','🩺 স্বাস্থ্য'],['life86','🗂 জীবন-সহায়ক'],['reports','📑 রিপোর্ট'],['backup','💾 ব্যাকআপ'],['diary','📝 ডায়েরি'],['tasks','✅ কাজ'],['chat','💬 চ্যাট']];
const hid=()=>D().hide||[];const blocked=p=>!isAdm()&&hid().includes(p);
const A=()=>{try{return JSON.parse(localStorage.getItem('ap88_album')||'[]')}catch(e){return[]}};
const SA=a=>{try{localStorage.setItem('ap88_album',JSON.stringify(a));return 1}catch(e){alert('জায়গা শেষ — কিছু ছবি মুছুন');return 0}};
function shrink(f){return new Promise(r=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',.7))};i.onerror=()=>r(null);i.src=u})}
const DB=()=>{try{return db}catch(e){return null}};
const live=()=>((DB()||{}).transactions||[]).filter(t=>!t.deletedAt);
const isInc=t=>/income|আয়|in$/i.test(t.type||'');
function sum(list){let i=0,e=0;list.forEach(t=>{isInc(t)?i+=+t.amount||0:e+=+t.amount||0});return{i,e}}
function daysTo(m,d){const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());let x=new Date(t.getFullYear(),m-1,d);if(x<t)x=new Date(t.getFullYear()+1,m-1,d);return Math.round((x-t)/864e5)}
function bdays(){const o=D().bd.map((b,i)=>({n:b.n,dob:b.dob,i,own:1}));
 ((DB()||{}).members||[]).forEach(m=>{const v=m.dob||m.birthDate||m.birthday;if(v)o.push({n:m.name,dob:v})});
 return o.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.dob)).map(x=>{const [y,m,d]=x.dob.split('-').map(Number);return{...x,left:daysTo(m,d),age:new Date().getFullYear()-y+(daysTo(m,d)===0?0:1)-(daysTo(m,d)===0?0:0)}}).sort((a,b)=>a.left-b.left)}
function search(q){q=q.trim().toLowerCase();const dbx=DB();if(q.length<2||!dbx)return[];const out=[];
 for(const [k,v] of Object.entries(dbx)){if(!Array.isArray(v)||/audit|log|backup/i.test(k))continue;
  v.forEach(it=>{if(!it||typeof it!=='object'||it.deletedAt)return;const s=Object.values(it).filter(x=>typeof x==='string'&&x.length<400&&!/^data:/.test(x)).join(' ');
   if(s.toLowerCase().includes(q))out.push({k,t:it.title||it.name||it.category||Object.values(it).find(x=>typeof x==='string'&&x)||'—',s:s.slice(0,90)})})}
 return out.slice(0,40)}
const LBL={members:'👨‍👩‍👧 সদস্য',transactions:'💰 হিসাব',memories:'📸 স্মৃতি',novels:'📚 গল্প',tasks:'✅ কাজ',diary:'📝 ডায়েরি',events:'🗓 ইভেন্ট'};
function weekly(){const from=Date.now()-7*864e5,l=live().filter(t=>new Date(t.date).getTime()>=from),r=sum(l);
 const w=window.open('','_blank');if(!w){alert('পপ-আপ অনুমতি দিন');return}
 w.document.write(`<meta charset=utf-8><title>সাপ্তাহিক রিপোর্ট</title><body style="font-family:sans-serif;max-width:640px;margin:30px auto"><h2>আমাদের পরিবার — সাপ্তাহিক সারাংশ</h2><p>${new Date().toLocaleDateString('bn-BD')} পর্যন্ত গত ৭ দিন</p><p>আয়: <b>${tk(r.i)}</b> • খরচ: <b>${tk(r.e)}</b> • ব্যালেন্স: <b>${tk(r.i-r.e)}</b></p><table border=1 cellpadding=6 style="border-collapse:collapse;width:100%">${l.map(t=>`<tr><td>${esc((t.date||'').slice(0,10))}</td><td>${esc(t.title)}</td><td>${isInc(t)?'আয়':'খরচ'}</td><td>${tk(t.amount)}</td></tr>`).join('')||'<tr><td>কোনো লেনদেন নেই</td></tr>'}</table><script>setTimeout(()=>print(),400)<\/script>`);w.document.close()}
function render(){const c=document.getElementById('content');if(!c)return;const d=D(),n=new Date(),ms=live().filter(t=>{const x=new Date(t.date);return x.getMonth()===n.getMonth()&&x.getFullYear()===n.getFullYear()}),r=sum(ms),p=d.budget?Math.min(100,r.e/d.budget*100):0,cat={};
 ms.filter(t=>!isInc(t)).forEach(t=>cat[t.category||t.title||'অন্যান্য']=(cat[t.category||t.title||'অন্যান্য']||0)+(+t.amount||0));const cats=Object.entries(cat).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=cats[0]?cats[0][1]:1;
 c.innerHTML=`<div class="p88hero"><span>✦ প্রিমিয়াম প্লাস</span><h2>পরিবারের সব এক জায়গায়</h2><div class="p88s"><input id="p88q" placeholder="🔍 পুরো অ্যাপে খুঁজুন…" autocomplete="off"></div></div><div id="p88r"></div>
 <div class="p88g"><section class="p88c"><h3>🎂 জন্মদিন কাউন্টডাউন</h3>${bdays().slice(0,5).map(b=>`<div class="p88row"><b>${esc(b.n)}</b><span class="p88pill${b.left===0?' hot':''}">${b.left===0?'আজ 🎉':bn(b.left)+' দিন বাকি'}</span>${b.own?`<button class="p88x" onclick="P88.delB(${b.i})">✕</button>`:''}</div>`).join('')||'<p class="muted">কোনো জন্মদিন যোগ করা হয়নি</p>'}
 <div class="p88add"><input id="p88n" placeholder="নাম"><input id="p88d" type="date"><button class="primary" onclick="P88.addB()">যোগ</button></div></section>
 <section class="p88c"><h3>🎯 মাসিক বাজেট সীমা</h3><div class="p88big">${tk(r.e)} <small>/ ${d.budget?tk(d.budget):'সীমা নেই'}</small></div><div class="p88bar"><i style="width:${p}%;${p>=100?'background:#e5484d':p>=80?'background:#f5a524':''}"></i></div><p class="muted">${!d.budget?'নিচে সীমা দিন':p>=100?'⚠️ সীমা পার হয়েছে!':p>=80?'⚠️ সীমার কাছাকাছি ('+bn(Math.round(p))+'%)':'ঠিক আছে ('+bn(Math.round(p))+'% ব্যবহৃত)'}</p>
 <div class="p88add"><input id="p88b" type="number" placeholder="মাসিক সীমা (৳)" value="${d.budget||''}"><button class="primary" onclick="P88.setBud()">সেট</button></div></section>
 <section class="p88c"><h3>📊 এ মাসের খরচের খাত</h3>${cats.map(([k,v])=>`<div class="p88cat"><span>${esc(k)}</span><div class="p88bar"><i style="width:${v/mx*100}%"></i></div><b>${tk(v)}</b></div>`).join('')||'<p class="muted">এ মাসে খরচ নেই</p>'}</section>
 <section class="p88c"><h3>🗒 সাপ্তাহিক রিপোর্ট</h3><p class="muted">গত ৭ দিনের আয়-ব্যয় PDF/প্রিন্ট করুন।</p><button class="primary" onclick="P88.weekly()">রিপোর্ট খুলুন</button></section>
 <section class="p88c p88wide"><h3>🖼 ফ্যামিলি ফটো অ্যালবাম</h3><label class="p88up">＋ ছবি যোগ করুন<input type="file" accept="image/*" multiple hidden onchange="P88.upload(this)"></label><div class="p88ph">${A().map((x,i)=>`<figure><img src="${x.d}" onclick="P88.view(${i})" alt=""><figcaption>${esc(x.by)}</figcaption>${isAdm()||x.by===(ME()||{}).u?`<button class="p88x" onclick="P88.delP(${i})">✕</button>`:''}</figure>`).join('')||'<p class="muted">এখনও কোনো ছবি নেই</p>'}</div></section>
 ${isAdm()?`<section class="p88c p88wide"><h3>🔐 সদস্যদের অনুমতি</h3><p class="muted">টিক দিলে সেই অংশ সাধারণ সদস্যদের (Family Member) কাছে লুকানো থাকবে। অ্যাডমিন সবকিছু দেখবে।</p><div class="p88perm">${PG.map(([k,l])=>`<label><input type="checkbox" ${hid().includes(k)?'checked':''} onchange="P88.tog('${k}',this.checked)"> ${l}</label>`).join('')}</div></section>`:''}</div>`;
 const q=document.getElementById('p88q');q.oninput=()=>{const rs=search(q.value);document.getElementById('p88r').innerHTML=q.value.trim().length<2?'':`<div class="p88c" style="margin-bottom:14px"><h3>ফলাফল (${bn(rs.length)})</h3>${rs.map(x=>`<div class="p88row"><div><small>${LBL[x.k]||x.k}</small><br><b>${esc(x.t)}</b></div></div>`).join('')||'<p class="muted">কিছু পাওয়া যায়নি</p>'}</div>`}}
window.P88={weekly,async upload(el){const a=A();for(const f of [...el.files]){const d=await shrink(f);if(d)a.push({d,by:(ME()||{}).u||'—',t:Date.now()})}if(SA(a.slice(-60)))render()},delP(i){if(!confirm('ছবিটি মুছবেন?'))return;const a=A();a.splice(i,1);SA(a);render()},view(i){const x=A()[i];if(!x)return;const o=document.createElement('div');o.className='p88lb';o.innerHTML='<img src="'+x.d+'"><span>✕</span>';o.onclick=()=>o.remove();document.body.appendChild(o)},tog(k,on){const d=D();d.hide=(d.hide||[]).filter(x=>x!==k);if(on)d.hide.push(k);S(d);navPerm()},addB(){const n=p88n.value.trim(),v=p88d.value;if(!n||!v)return alert('নাম ও তারিখ দিন');const d=D();d.bd.push({n,dob:v});S(d);render()},delB(i){const d=D();d.bd.splice(i,1);S(d);render()},setBud(){const v=+p88b.value||0;setCanon(v);const d=D0();d.budget=v;S(d);render()}};
function navPerm(){PG.forEach(([k])=>{const b=document.getElementById('n-'+k);if(b){if(blocked(k))b.style.setProperty('display','none','important');else b.style.removeProperty('display')}})}
function nav(){navPerm();if(document.getElementById('n-p88'))return;const nv=document.querySelector('#app .nav');if(!nv)return;const b=document.createElement('button');b.id='n-p88';b.className='navItem57';b.innerHTML='<span class="navItemIcon57">✨</span><b>প্রিমিয়াম প্লাস</b>';b.onclick=()=>window.show('p88');const ref=document.getElementById('n-life86')||nv.lastElementChild;ref&&ref.parentNode?ref.parentNode.insertBefore(b,ref.nextSibling):nv.appendChild(b)}
function hook(){if(typeof window.show!=='function'||!document.getElementById('app')){return setTimeout(hook,250)}if(window.show.__p88)return;const old=window.show;
 const w=function(page,h){if(blocked(page)){alert('এই অংশে আপনার প্রবেশের অনুমতি নেই');return old.call(this,'home',h)}if(page==='p88'){old.call(this,'home',true);render();document.querySelectorAll('#app .nav button').forEach(x=>x.classList.toggle('active',x.id==='n-p88'));if(!h)try{history.pushState({page:'p88'},'','#p88')}catch(e){}try{document.getElementById('app').classList.remove('mobileNavOpen');document.body.classList.remove('ui56DrawerOpen');document.body.style.overflow=''}catch(e){}return}
  const r=old.apply(this,arguments);if(page==='home')homeCard();return r};w.__p88=1;window.show=w;
 new MutationObserver(()=>nav()).observe(document.getElementById('app'),{childList:true,subtree:true});nav()}
function homeCard(){const c=document.getElementById('content');if(!c||document.getElementById('p88home'))return;const b=bdays()[0],d=D();if(!b&&!d.budget)return;const n=new Date(),r=sum(live().filter(t=>{const x=new Date(t.date);return x.getMonth()===n.getMonth()&&x.getFullYear()===n.getFullYear()}));
 const e=document.createElement('div');e.id='p88home';e.className='p88strip';e.innerHTML=(b?`<div onclick="show('p88')">🎂 <b>${esc(b.n)}</b> — ${b.left===0?'আজ জন্মদিন!':bn(b.left)+' দিন বাকি'}</div>`:'')+(d.budget?`<div onclick="show('p88')">🎯 বাজেট <b>${bn(Math.round(r.e/d.budget*100))}%</b> ব্যবহৃত</div>`:'');c.insertBefore(e,c.children[1]||null)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
})();
