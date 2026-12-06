/* Amader Poribar v83 — member-linked health profiles */
(function(){
 'use strict';
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const bn = v => Number(v||0).toLocaleString('bn-BD');
 const todayISO = () => {const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const dbx=()=>db;
 const store=()=>{const d=dbx();d.health83=d.health83||{profiles:{}};return d.health83};
 const members=()=>Array.isArray(dbx().members)?dbx().members:[];
 const key=m=>String(m.id||m.memberId||m.name);
 const ensureMemberIds=()=>{
  let changed=false;const d=store();
  members().forEach((m,i)=>{
   if(!m.id&&!m.memberId){
    const oldKey=String(m.name||'member_'+i);
    m.id='member_'+Date.now().toString(36)+'_'+i+'_'+Math.random().toString(36).slice(2,7);
    if(d.profiles[oldKey]&&!d.profiles[m.id])d.profiles[m.id]=d.profiles[oldKey];
    changed=true;
   }
  });
  if(changed)save();
 };
 const age=(dob,now=new Date())=>{
  if(!dob)return null;
  if(window.AgeCalc){const r=window.AgeCalc.diff(String(dob).slice(0,10),window.AgeCalc.iso(now));return r?{years:r.years,months:r.months,days:r.days,totalDays:r.totalDays,weeks:Math.floor(r.totalDays/7)}:null}const [y,mo,da]=dob.split('-').map(Number);const b=new Date(y,mo-1,da),n=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(!Number.isFinite(b.getTime())||b>n||b.getFullYear()!==y||b.getMonth()!==mo-1||b.getDate()!==da)return null;
  let yy=n.getFullYear()-y,mm=n.getMonth()-(mo-1),dd=n.getDate()-da;
  if(dd<0){mm--;dd+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}
  if(mm<0){yy--;mm+=12}
  return {years:yy,months:mm,days:dd,totalDays:Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(y,mo-1,da))/86400000),weeks:Math.floor(Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(y,mo-1,da))/86400000)/7)};
 };
 const dateBN=v=>{if(!v)return '—';const [y,m,d]=v.split('-').map(Number);return `${bn(d)}/${bn(m)}/${bn(y)}`};
 const cmFrom=(ft,inch)=>Number(ft||0)*30.48+Number(inch||0)*2.54;
 const fmtHeight=cm=>{const total=cm/2.54,ft=Math.floor(total/12),inch=total-ft*12;return `${bn(ft)}′ ${bn(inch.toFixed(1))}″ (${bn(cm.toFixed(1))} সেমি)`};
 const open=(html)=>{if(typeof window.open==='function')window.open(html);else alert('এই পেজে ডায়ালগ খোলা যাচ্ছে না।')};
 const save=()=>{if(typeof window.save==='function')window.save()};
 const profileFor=m=>store().profiles[key(m)]||{dob:'',bengaliDob:'',gender:'',blood:'',heightCm:'',measurements:[],notes:''};
 function home(){
  ensureMemberIds();const ms=members(),profiles=store().profiles;
  const rows=ms.map(m=>({m,p:profileFor(m),a:age(profileFor(m).dob)}));
  const completed=rows.filter(x=>x.p.dob).length;
  let html=`<div class="h83-head"><div><div class="h83-eyebrow">FAMILY HEALTH</div><h2>ব্যক্তিগত স্বাস্থ্য প্রোফাইল</h2><p>পরিবারের প্রত্যেক সদস্যের বয়স, জন্মতারিখ, ওজন ও উচ্চতার তথ্য এক জায়গায় রাখুন।</p></div><div class="h83-pulse">♥</div></div>
   <div class="h83-stats"><div class="h83-stat"><span>পরিবারের সদস্য</span><b>${bn(ms.length)}</b></div><div class="h83-stat"><span>জন্মতারিখ যোগ হয়েছে</span><b>${bn(completed)}</b></div><div class="h83-stat"><span>স্বাস্থ্য প্রোফাইল বাকি</span><b>${bn(Math.max(0,ms.length-completed))}</b></div></div>`;
  if(!ms.length)html+=`<div class="h83-empty"><b>এখনো পরিবারের সদস্য যোগ করা হয়নি</b><p>প্রথমে পরিবার বিভাগে সদস্য যোগ করুন। তারপর এখানে তাদের স্বাস্থ্য প্রোফাইল তৈরি করতে পারবেন।</p><button class="h83-btn" onclick="show('family')">পরিবার বিভাগ খুলুন</button></div>`;
  else html+=`<div class="h83-member-grid">${rows.map(({m,p,a})=>{const last=(p.measurements||[]).slice().sort((x,y)=>y.date.localeCompare(x.date))[0];return `<article class="h83-member"><div class="h83-member-top"><div class="h83-avatar">${esc((m.name||'?').trim().slice(0,1))}</div><div class="h83-member-name"><b>${esc(m.name||'নাম নেই')}</b><small>${esc(m.rel||'পরিবারের সদস্য')}</small></div><span class="h83-dot"></span></div><div class="h83-age">${a?`${bn(a.years)} বছর ${bn(a.months)} মাস ${bn(a.days)} দিন`:'জন্মতারিখ যোগ করা হয়নি'}</div><div class="h83-mini"><span>সর্বশেষ ওজন</span><b>${last?bn(last.weight)+' কেজি':'—'}</b><span>উচ্চতা</span><b>${p.heightCm?fmtHeight(Number(p.heightCm)):'—'}</b></div><button class="h83-btn" onclick="V83Health.profile('${encodeURIComponent(key(m))}')">প্রোফাইল খুলুন</button></article>`}).join('')}</div>`;
  if(ms.length)html+=`<div class="h83-note">গোপনীয়তা: স্বাস্থ্য তথ্য সদস্যভিত্তিকভাবে সংরক্ষিত। বাস্তব multi-user access control আপনার সার্ভারের permission settings-এর ওপরও নির্ভর করবে।</div>`;
  document.getElementById('content').innerHTML=html;
 }
 function profile(encoded){
  ensureMemberIds();const id=decodeURIComponent(encoded),m=members().find(x=>key(x)===id);if(!m)return alert('সদস্যটি পাওয়া যায়নি।');
  const p=profileFor(m),a=age(p.dob),history=(p.measurements||[]).slice().sort((x,y)=>y.date.localeCompare(x.date)),last=history[0],prev=history[1],delta=last&&prev?Number((last.weight-prev.weight).toFixed(1)):null;
  const bmi=last&&p.heightCm?last.weight/Math.pow(Number(p.heightCm)/100,2):null;
  const ageText=a?`${bn(a.years)} বছর ${bn(a.months)} মাস ${bn(a.days)} দিন`:'জন্মতারিখ যোগ করুন';
  const ageBox=a?`<div class="h83-age-grid"><div><b>${bn(a.years)}</b><span>বছর</span></div><div><b>${bn(a.months)}</b><span>মাস</span></div><div><b>${bn(a.days)}</b><span>দিন</span></div></div><div class="h83-total"><span>জন্ম থেকে মোট দিন</span><b>${bn(a.totalDays)} দিন</b><span>${bn(a.weeks)} সপ্তাহ</span></div>`:'<div class="h83-empty">জন্মতারিখ যোগ করলে সঠিক বয়স ও মোট দিনের হিসাব দেখা যাবে।</div>';
  const html=`<div class="h83-profile-head"><button class="h83-back" onclick="V83Health.home()">← স্বাস্থ্য প্রোফাইল</button><div class="h83-member-top"><div class="h83-avatar large">${esc((m.name||'?').trim().slice(0,1))}</div><div class="h83-member-name"><h2>${esc(m.name)}</h2><small>${esc(m.rel||'পরিবারের সদস্য')}</small></div></div><button class="h83-btn" onclick="V83Health.edit('${encodeURIComponent(id)}')">প্রোফাইল তথ্য সম্পাদনা</button></div>
   <section class="h83-panel"><div class="h83-panel-title"><div><h3>বয়স ও জন্মতারিখ</h3><p>আজকের তারিখ অনুযায়ী স্বয়ংক্রিয় হিসাব</p></div><span>📅</span></div><div class="h83-birth-row"><div><small>ইংরেজি জন্মতারিখ</small><b>${p.dob?dateBN(p.dob):'—'}</b></div><div><small>বাংলা জন্মতারিখ</small><b>${esc(p.bengaliDob||'যোগ করা হয়নি')}</b></div></div>${ageBox}</section>
   <section class="h83-panel"><div class="h83-panel-title"><div><h3>ওজন ও উচ্চতা</h3><p>সর্বশেষ সংরক্ষিত পরিমাপ</p></div><span>⚖️</span></div><div class="h83-metric-grid"><div><small>সর্বশেষ ওজন</small><b>${last?bn(last.weight)+' কেজি':'—'}</b>${delta!==null?`<small>${delta>0?'+':''}${bn(delta)} কেজি পরিবর্তন</small>`:''}</div><div><small>উচ্চতা</small><b>${p.heightCm?fmtHeight(Number(p.heightCm)):'—'}</b></div><div><small>BMI (প্রাপ্তবয়স্ক)</small><b>${a&&a.years>=18&&bmi?bn(bmi.toFixed(1)):'প্রযোজ্য নয়'}</b></div></div><button class="h83-btn" onclick="V83Health.measure('${encodeURIComponent(id)}')">+ নতুন ওজন যোগ করুন</button></section>
   <section class="h83-panel"><div class="h83-panel-title"><div><h3>ওজনের ইতিহাস</h3><p>পুরোনো রেকর্ড অক্ষত থাকবে</p></div></div>${history.length?`<div class="h83-history">${history.map(x=>`<div><span>${dateBN(x.date)}</span><b>${bn(x.weight)} কেজি</b></div>`).join('')}</div>`:'<div class="h83-empty">এখনো ওজনের রেকর্ড নেই।</div>'}</section>
   <div class="h83-note">স্বাস্থ্য নির্দেশনা: BMI কেবল প্রাথমিক স্ক্রিনিং। ১৮ বছরের কম বয়সীদের ক্ষেত্রে প্রাপ্তবয়স্ক BMI সীমা প্রযোজ্য নয়; বয়স ও লিঙ্গ অনুযায়ী WHO growth reference দিয়ে মূল্যায়ন করতে হবে।</div>`;
  document.getElementById('content').innerHTML=html;
 }
 function edit(encoded){
  ensureMemberIds();const id=decodeURIComponent(encoded),m=members().find(x=>key(x)===id);if(!m)return;
  const p=profileFor(m),ft=p.heightCm?Math.floor(Number(p.heightCm)/30.48):'',inch=p.heightCm?(Number(p.heightCm)/2.54-ft*12).toFixed(1):'';
  open(`<h3>👤 ${esc(m.name)} — স্বাস্থ্য প্রোফাইল</h3><p class="muted">ইংরেজি জন্মতারিখ থেকে বয়স নির্ভুলভাবে গণনা হবে। বাংলা জন্মতারিখ ঐচ্ছিকভাবে লিখুন, যেমন ১২ ফাল্গুন ১৪০০।</p><div class="field"><label>ইংরেজি জন্মতারিখ</label><input id="h83dob" type="date" max="${todayISO()}" value="${esc(p.dob)}"></div><div class="field"><label>বাংলা জন্মতারিখ (ঐচ্ছিক)</label><input id="h83bdob" placeholder="যেমন: ১২ ফাল্গুন ১৪০০" value="${esc(p.bengaliDob)}"></div><div class="field"><label>লিঙ্গ</label><select id="h83gender"><option value="">নির্বাচন করুন</option><option value="male" ${p.gender==='male'?'selected':''}>পুরুষ</option><option value="female" ${p.gender==='female'?'selected':''}>নারী</option><option value="unspecified" ${p.gender==='unspecified'?'selected':''}>উল্লেখ করতে চাই না</option></select></div><div class="field"><label>রক্তের গ্রুপ (ঐচ্ছিক)</label><select id="h83blood"><option value="">নির্বাচন করুন</option>${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(x=>`<option ${p.blood===x?'selected':''}>${x}</option>`).join('')}</select></div><h4>উচ্চতা</h4><div class="row"><div class="field" style="flex:1"><label>ফুট</label><input id="h83ft" type="number" min="1" max="8" value="${ft}"></div><div class="field" style="flex:1"><label>ইঞ্চি</label><input id="h83in" type="number" min="0" max="11.9" step=".1" value="${inch}"></div></div><p class="muted small">ফুট-ইঞ্চি দিলে সেন্টিমিটারে রূপান্তর করে সংরক্ষণ হবে।</p><div class="field"><label>অথবা উচ্চতা সেন্টিমিটারে</label><input id="h83cm" type="number" min="30" max="250" step=".1" value="${esc(p.heightCm||'')}" placeholder="যেমন ১৬৫"></div><button class="primary" onclick="V83Health.saveProfile('${encodeURIComponent(id)}')">তথ্য সংরক্ষণ</button> <button class="secondary" onclick="closeM()">বাতিল</button>`);
 }
 function saveProfile(encoded){
  const id=decodeURIComponent(encoded),dob=document.getElementById('h83dob').value,bdob=document.getElementById('h83bdob').value.trim(),gender=document.getElementById('h83gender').value,blood=document.getElementById('h83blood').value;
  if(dob&&!age(dob))return alert('জন্মতারিখ সঠিক নয়। ভবিষ্যতের তারিখ দেওয়া যাবে না।');
  const cm=Number(document.getElementById('h83cm').value),ft=Number(document.getElementById('h83ft').value),inch=Number(document.getElementById('h83in').value||0);
  let height=cm||((ft||inch)?cmFrom(ft,inch):0);
  if(height&&(height<30||height>250||!Number.isFinite(height)))return alert('উচ্চতা ৩০–২৫০ সেমির মধ্যে দিন।');
  const p=store().profiles[id]||{measurements:[]};Object.assign(p,{dob,bengaliDob:bdob,gender,blood,heightCm:height?Number(height.toFixed(1)):'',updatedAt:new Date().toISOString()});p.measurements=p.measurements||[];store().profiles[id]=p;save();if(typeof window.closeM==='function')window.closeM();profile(encodeURIComponent(id));
 }
 function measure(encoded){
  ensureMemberIds();const id=decodeURIComponent(encoded),m=members().find(x=>key(x)===id);if(!m)return;
  open(`<h3>⚖️ নতুন ওজন যোগ করুন — ${esc(m.name)}</h3><div class="field"><label>তারিখ</label><input id="h83mdate" type="date" max="${todayISO()}" value="${todayISO()}"></div><div class="field"><label>ওজন (কেজি)</label><input id="h83weight" type="number" min="1" max="400" step=".1" placeholder="যেমন ৬৮.৫"></div><div class="field"><label>নোট (ঐচ্ছিক)</label><input id="h83wnote" placeholder="যেমন সকালে মাপা হয়েছে"></div><button class="primary" onclick="V83Health.saveMeasure('${encodeURIComponent(id)}')">ওজন সংরক্ষণ</button> <button class="secondary" onclick="closeM()">বাতিল</button>`);
 }
 function saveMeasure(encoded){
  const id=decodeURIComponent(encoded),date=document.getElementById('h83mdate').value,weight=Number(document.getElementById('h83weight').value),note=document.getElementById('h83wnote').value.trim();
  if(!date||date>todayISO()||!(weight>0&&weight<=400))return alert('সঠিক তারিখ ও ওজন দিন।');
  const p=store().profiles[id]||{measurements:[]};p.measurements=p.measurements||[];p.measurements.push({id:'h83_'+Date.now().toString(36),date,weight:Number(weight.toFixed(1)),note,createdAt:new Date().toISOString(),createdBy:me?.u||me?.name||'admin'});store().profiles[id]=p;save();if(typeof window.closeM==='function')window.closeM();profile(encodeURIComponent(id));
 }
 window.V83Health={home,profile,edit,saveProfile,measure,saveMeasure};
 // Keep new profile card inside the existing health department only.
 const oldBody=typeof V38!=='undefined'?V38.bodyCalculator:null;
 if(typeof V38!=='undefined'&&typeof oldBody==='function'){
  const oldRender=V38.render;
  V38.render=function(c){oldRender.call(this,c);const target=c.querySelector('.grid');if(target){const b=document.createElement('button');b.className='tile healthOnlyTile';b.innerHTML='<span class="ico">👤</span><b>ব্যক্তিগত স্বাস্থ্য প্রোফাইল</b><span class="muted">জন্মতারিখ, বয়স, ওজন ও উচ্চতার ইতিহাস</span>';b.onclick=home;target.appendChild(b)}};
 }
})();