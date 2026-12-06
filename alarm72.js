/* Version 72 — ক্লক: অ্যালার্ম (চাকা দিয়ে সময়, নিজের গান, স্নুজ, কম্পন, ঘুমের মোড), বিশ্ব ঘড়ি, স্টপওয়াচ, টাইমার।
   অ্যালার্ম localStorage 'u71_alarms'-এ, গান IndexedDB 'u72music'-এ থাকে (শুধু এই ডিভাইসে)। */
(function(){
  var K='u71_alarms',WK='u72_wc',$=function(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  var T=function(m,o){try{window.u69Toast&&window.u69Toast(m,o)}catch(e){}};
  var bn=function(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})},p2=function(n){return (n<10?'0':'')+n};
  var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var DN=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'],ORD=[6,0,1,2,3,4,5],BI={soft:'মৃদু সুর',beep:'ক্লাসিক বিপ',bell:'ঘণ্টা'};
  var A=[];try{A=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
  var WC=[];try{WC=JSON.parse(localStorage.getItem(WK)||'[["ঢাকা","Asia/Dhaka"],["মক্কা","Asia/Riyadh"]]')}catch(e){}
  var CITY=[['ঢাকা','Asia/Dhaka'],['মক্কা','Asia/Riyadh'],['দুবাই','Asia/Dubai'],['কলকাতা','Asia/Kolkata'],['ইস্তানবুল','Europe/Istanbul'],['লন্ডন','Europe/London'],['নিউ ইয়র্ক','America/New_York'],['টরন্টো','America/Toronto'],['কুয়ালালামপুর','Asia/Kuala_Lumpur'],['সিঙ্গাপুর','Asia/Singapore'],['টোকিও','Asia/Tokyo'],['সিডনি','Australia/Sydney']];
  function save(){try{localStorage.setItem(K,JSON.stringify(A))}catch(e){}}
  function parts(t){var h=+t.slice(0,2);return {tm:bn(h%12||12)+':'+bn(t.slice(3)),pr:h<5?'রাত':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকেল':h<20?'সন্ধ্যা':'রাত'}}
  function lab(t){var p=parts(t);return p.pr+' '+p.tm}
  function rep(a){var d=a.d;return !d.length?'একবার':d.length==7?'প্রতিদিন':ORD.filter(function(x){return d.indexOf(x)>=0}).map(function(x){return DN[x]}).join(', ')}
  function next(a){var n=Date.now(),i,d;for(i=0;i<8;i++){d=new Date();d.setDate(d.getDate()+i);d.setHours(+a.t.slice(0,2),+a.t.slice(3),0,0);if(d.getTime()>n&&(!a.d.length||a.d.indexOf(d.getDay())>=0))return d}return null}
  function nextAll(){var b=null;A.forEach(function(a){if(!a.on)return;var d=next(a);if(d&&(!b||d<b.d))b={a:a,d:d}});return b}
  function until(d){var m=Math.max(0,Math.round((d-Date.now())/60000)),dy=Math.floor(m/1440),h=Math.floor(m%1440/60);return (dy?bn(dy)+' দিন ':'')+(h?bn(h)+' ঘণ্টা ':'')+bn(m%60)+' মিনিট পর'}

  /* ---------- নিজের গান (IndexedDB) ---------- */
  var MT={};
  function idb(mode,fn){return new Promise(function(res,rej){var q=indexedDB.open('u72music',1);q.onupgradeneeded=function(){q.result.createObjectStore('m',{keyPath:'id'})};q.onerror=rej;
    q.onsuccess=function(){var d=q.result,t=d.transaction('m',mode),r=fn(t.objectStore('m'));t.oncomplete=function(){res(r&&r.result)};t.onerror=rej}})}
  try{idb('readonly',function(s){return s.getAll()}).then(function(l){(l||[]).forEach(function(x){MT[x.id]={name:x.name,url:URL.createObjectURL(x.blob)}})}).catch(function(){})}catch(e){}
  function addMusic(files){
    var n=0;[].forEach.call(files,function(f,i){var id='m'+Date.now()+i,name=f.name.replace(/\.[^.]+$/,'');
      idb('readwrite',function(s){return s.put({id:id,name:name,blob:f})}).then(function(){MT[id]={name:name,url:URL.createObjectURL(f)};if(modal&&modal.adv)modal.e.s=id;n++;render();T('গান যোগ হয়েছে: '+name)}).catch(function(){T('গানটি সংরক্ষণ করা যায়নি')})});
  }
  var fileIn=$('input');fileIn.type='file';fileIn.accept='audio/*';fileIn.multiple=true;fileIn.hidden=true;fileIn.onchange=function(){if(fileIn.files.length)addMusic(fileIn.files);fileIn.value=''};document.body.appendChild(fileIn);
  function sname(s){return BI[s]||(MT[s]?MT[s].name:'মৃদু সুর')}

  /* ---------- সুর বাজানো ---------- */
  var ctx;function ac(){if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ctx&&ctx.state==='suspended')ctx.resume();return ctx}
  function tone(kind,grad,vol){vol=vol||1;var c=ac();if(!c)return function(){};var m=c.createGain();m.gain.value=(grad?.04:.9)*vol;if(grad)m.gain.linearRampToValueAtTime(vol,c.currentTime+40);m.connect(c.destination);
    function b(f,d,ty,v,w){setTimeout(function(){var o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(m);o.start();o.stop(c.currentTime+d)},w||0)}
    function loop(){if(kind==='beep'){b(880,.15,'square',.3);b(880,.15,'square',.3,250);b(880,.15,'square',.3,500)}else if(kind==='bell'){b(784,1.4,'sine',.6);b(1568,.8,'sine',.25)}else{b(523,1,'sine',.5);b(659,1,'sine',.5,250);b(784,1,'sine',.5,500)}}
    loop();var iv=setInterval(loop,kind==='bell'?2200:1600);return function(){clearInterval(iv);try{m.disconnect()}catch(e){}}}
  function play(s,grad,vol){vol=vol||1;
    if(MT[s]){var a=new Audio(MT[s].url),vi,fb=null;a.loop=true;a.volume=grad?.05:vol;
      a.play().catch(function(){fb=tone('soft',grad,vol)});
      if(grad){vi=setInterval(function(){a.volume=Math.min(vol,a.volume+.025)},1000)}
      return function(){clearInterval(vi);a.pause();fb&&fb()}}
    return tone(BI[s]?s:'soft',grad,vol);
  }

  /* ---------- বাজার পর্দা ---------- */
  var ringing=null,snz=[];
  function ring(a){
    if(ringing)return;var o=$('div','u71-ring');o.setAttribute('role','alertdialog');
    o.innerHTML='<div class="u71-rc"><div class="u71-pulse"></div><div class="u71-big">'+lab(a.t)+'</div><div class="u71-lbl"></div><button class="u71-z" data-a="z">স্নুজ '+bn(a.z)+' মিনিট</button><button class="u71-x" data-a="x">বন্ধ করুন</button></div>';
    o.querySelector('.u71-lbl').textContent=a.l||'অ্যালার্ম';document.body.appendChild(o);
    var stop=play(a.s,a.g,a.vol),vi=a.v&&navigator.vibrate?setInterval(function(){navigator.vibrate([600,300,600])},1500):0,auto=setTimeout(function(){end(true)},90000);
    function end(sn){clearInterval(vi);clearTimeout(auto);stop();try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}o.remove();ringing=null;
      if(sn){snz.push({a:a,at:Date.now()+a.z*60000});T('স্নুজ: '+bn(a.z)+' মিনিট পর আবার বাজবে')}else if(!a.d.length&&!a.tm){a.on=false;save();render()}}
    o.onclick=function(e){var x=e.target.dataset&&e.target.dataset.a;if(x)end(x==='z')};ringing=o;
    try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(a.l||'অ্যালার্ম',{body:lab(a.t)})}catch(e){}
  }

  /* ---------- ঘুমের মোড ---------- */
  var sleepEl,wl;
  function lock(){try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(function(l){wl=l}).catch(function(){})}catch(e){}}
  function sleep(){
    if(sleepEl)return;ac();
    sleepEl=$('div','u71-sleep','<div class="u71-sc"><div class="u71-sclock"></div><div class="u71-snext"></div><p>ফোন চার্জে রাখুন, এই পর্দা খোলা রাখুন এবং সাইলেন্ট মোড বন্ধ রাখুন, নইলে অ্যালার্ম বাজবে না।</p><button data-a="wake">ঘুমের মোড বন্ধ</button></div>');
    sleepEl.onclick=function(e){if(e.target.dataset&&e.target.dataset.a==='wake'){closeSleep();hs()}};
    document.body.appendChild(sleepEl);lock();sleepTick();hs();
  }
  function sleepTick(){var n=new Date(),nx=nextAll();sleepEl.querySelector('.u71-sclock').textContent=bn(n.getHours()%12||12)+':'+bn(p2(n.getMinutes()));
    sleepEl.querySelector('.u71-snext').textContent=nx?'পরের অ্যালার্ম: '+lab(nx.a.t)+' ('+until(nx.d)+')':'কোনো অ্যালার্ম চালু নেই'}
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&sleepEl)lock()});

  /* ---------- স্টপওয়াচ ও টাইমার অবস্থা ---------- */
  var SW={run:false,t0:0,acc:0,laps:[]},TM={left:300000,total:300000,run:false,end:0};
  function swMs(){return SW.acc+(SW.run?Date.now()-SW.t0:0)}
  function fsw(ms){return bn(p2(Math.floor(ms/60000)))+':'+bn(p2(Math.floor(ms/1000)%60))+'.'+bn(p2(Math.floor(ms/10)%100))}
  function ftm(ms){var s=Math.ceil(ms/1000),h=Math.floor(s/3600);return (h?bn(h)+':':'')+bn(p2(Math.floor(s/60)%60))+':'+bn(p2(s%60))}

  /* ---------- পর্দার অংশ ---------- */
  var panel,tab='alarm',modal=null,menu=false;
  function card(a,i){var p=parts(a.t);return '<div class="u72-card'+(a.on?'':' off')+'"><div class="u72-ct" data-a="e" data-i="'+i+'"><b>'+p.tm+'<small>'+p.pr+'</small></b><span>'+esc(a.l?a.l+' · ':'')+rep(a)+'</span></div><label class="u72-sw"><input type="checkbox" data-a="t" data-i="'+i+'"'+(a.on?' checked':'')+' aria-label="চালু/বন্ধ"><i></i></label></div>'}
  var FULL=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
  function dayWord(d){var t=new Date(),k=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);return k===0?'আজ':k===1?'আগামীকাল':FULL[d.getDay()]}
  function banner(){var nx=nextAll();return nx?'পরের অ্যালার্ম: <b>'+lab(nx.a.t)+'</b> ('+dayWord(nx.d)+')<br><span>'+until(nx.d)+'</span>':'সব অ্যালার্ম বন্ধ'}
  function vAlarm(){return '<div class="u72-nb" id="u72nb">'+banner()+'</div><div class="u72-q"><span>এখন থেকে ঘুম:</span>'+[6,7,7.5,8].map(function(h){return '<button data-a="q" data-h="'+h+'">'+bn(h)+' ঘণ্টা</button>'}).join('')+'</div><button class="u72-sl" data-a="sleep">ঘুমের মোড চালু করুন</button>'+
    (A.length?A.map(card).join(''):'<p class="u72-empty">কোনো অ্যালার্ম নেই। + বোতামে চাপ দিন।</p>')+'<button class="u72-fab" data-a="new" aria-label="নতুন অ্যালার্ম">+</button>'}
  function face(){var s='<svg class="u72-an" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#262626"/>',i,a;
    for(i=0;i<60;i++){a=i*6*Math.PI/180;s+='<line x1="'+(100+Math.sin(a)*(i%5?90:86)).toFixed(1)+'" y1="'+(100-Math.cos(a)*(i%5?90:86)).toFixed(1)+'" x2="'+(100+Math.sin(a)*93).toFixed(1)+'" y2="'+(100-Math.cos(a)*93).toFixed(1)+'" stroke="#777" stroke-width="'+(i%5?1:2)+'"/>'}
    for(i=1;i<=12;i++){a=i*30*Math.PI/180;s+='<text x="'+(100+Math.sin(a)*70).toFixed(1)+'" y="'+(108-Math.cos(a)*70).toFixed(1)+'" fill="#fff" font-size="20" text-anchor="middle">'+bn(i)+'</text>'}
    return s+'<line id="u72h" x1="100" y1="100" x2="100" y2="58" stroke="#fff" stroke-width="5" stroke-linecap="round"/><line id="u72m" x1="100" y1="100" x2="100" y2="38" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><line id="u72s" x1="100" y1="112" x2="100" y2="30" stroke="#2f7bff" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="#2f7bff"/></svg>'}
  function wtime(z){var d=new Date(),f=function(o){return new Intl.DateTimeFormat('bn-BD',Object.assign({timeZone:z},o)).format(d)};
    var day=function(zz){return +new Intl.DateTimeFormat('en-US',{timeZone:zz,day:'numeric'}).format(d)};var rel=day(z)-day(Intl.DateTimeFormat().resolvedOptions().timeZone);
    return {t:f({hour:'numeric',minute:'2-digit',hour12:true}),r:rel===0?'আজ':rel===1||rel<-20?'আগামীকাল':'গতকাল'}}
  function vWorld(){return '<div class="u72-wrap">'+face()+'</div><div class="u72-dig" id="u72dg"></div><div class="u72-sub" id="u72dt"></div>'+
    (WC.length?WC.map(function(c,i){var w=wtime(c[1]);return '<div class="u72-card"><div class="u72-ct"><b style="font-size:22px">'+esc(c[0])+'</b><span>'+w.r+'</span></div><div class="u72-wt">'+w.t+'</div><button class="u72-x2" data-a="wdel" data-i="'+i+'" aria-label="মুছুন">✕</button></div>'}).join(''):'<p class="u72-empty">কোনো শহর নেই। উপরের + বোতামে যোগ করুন।</p>')}
  function vStop(){return '<div class="u72-big2" id="u72sw">'+fsw(swMs())+'</div><div class="u72-row"><button class="u72-b2" data-a="swl">'+(SW.run?'ল্যাপ':'রিসেট')+'</button><button class="u72-b1" data-a="sws">'+(SW.run?'থামুন':'শুরু')+'</button></div>'+
    SW.laps.map(function(l,i){return '<div class="u72-lap"><span>ল্যাপ '+bn(SW.laps.length-i)+'</span><span>'+fsw(l)+'</span></div>'}).reverse().join('')}
  function vTimer(){return '<div class="u72-big2" id="u72tm">'+ftm(TM.left)+'</div><div class="u72-chips">'+[[1,'১ মি'],[5,'৫ মি'],[10,'১০ মি'],[15,'১৫ মি'],[30,'৩০ মি'],[60,'১ ঘণ্টা']].map(function(x){return '<button data-a="tp" data-m="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'+
    '<div class="u72-row"><button class="u72-b2" data-a="tr">রিসেট</button><button class="u72-b1" data-a="ts">'+(TM.run?'থামুন':'শুরু')+'</button></div>'}

  /* ---------- অ্যালার্ম সম্পাদনা (চাকা) ---------- */
  function wheel(c,items,sel){return '<div class="u72-wh '+c+'" data-sel="'+sel+'">'+items.map(function(x){return '<div>'+x+'</div>'}).join('')+'</div>'}
  function blank(){var d=new Date(Date.now()+3600000);return {i:-1,id:Date.now(),t:p2(d.getHours())+':'+p2(d.getMinutes()),l:'',d:[],on:true,s:'soft',v:true,z:5,g:true,vol:1,last:''}}
  function modalHtml(){var e=modal.e,h=+e.t.slice(0,2),m=+e.t.slice(3),nx=next({t:e.t,d:e.d});
    if(!modal.adv)return '<div class="u72-ov"><div class="u72-md"><h3>'+(e.i>=0?'অ্যালার্ম সম্পাদনা':'নতুন অ্যালার্ম')+'</h3><div class="u72-sb" id="u72sb">'+(nx?'অ্যালার্ম '+until(nx):'')+'</div><div class="u72-whs"><div class="u72-band"></div>'+
      wheel('wa',['সকাল','বিকেল'],h>=12?1:0)+wheel('wh',Array.apply(null,Array(12)).map(function(_,i){return bn(p2(i+1))}),(h%12||12)-1)+wheel('wm',Array.apply(null,Array(60)).map(function(_,i){return bn(p2(i))}),m)+'</div>'+
      '<div class="u72-fb"><button class="u72-b3" data-a="adv">অতিরিক্ত সেটিংস</button><button class="u72-b1" data-a="done">সম্পন্ন</button></div><button class="u72-b3" data-a="mclose" style="width:100%;margin-top:10px">বাতিল</button></div></div>';
    return '<div class="u72-ov"><div class="u72-md u72-adv"><h3>অতিরিক্ত সেটিংস</h3>'+
      '<label>নাম<input type="text" class="u72-l" maxlength="40" placeholder="যেমন: ফজর, অফিস"></label>'+'<div class="u72-lp">'+['ফজর','কাজ','ওষুধ','স্কুল','ঘুম'].map(function(x){return '<button type="button" data-a="lp" data-l="'+x+'">'+x+'</button>'}).join('')+'</div>'+
      '<div class="u72-days">'+ORD.map(function(d){return '<button type="button" data-a="d" data-d="'+d+'" class="'+(e.d.indexOf(d)>=0?'on':'')+'">'+DN[d]+'</button>'}).join('')+'</div>'+
      '<label>সুর / গান<select class="u72-s">'+Object.keys(BI).map(function(k){return '<option value="'+k+'"'+(e.s===k?' selected':'')+'>'+BI[k]+'</option>'}).join('')+Object.keys(MT).map(function(k){return '<option value="'+k+'"'+(e.s===k?' selected':'')+'>গান: '+esc(MT[k].name)+'</option>'}).join('')+'</select></label>'+
      '<div class="u72-fb"><button class="u72-b3" data-a="addm">+ আমার গান যোগ</button><button class="u72-b3" data-a="test">শুনুন</button>'+(MT[e.s]?'<button class="u72-b3" data-a="delm">গান মুছুন</button>':'')+'</div>'+
      '<label>আওয়াজ: <span id="u72vv">'+bn(Math.round((e.vol||1)*100))+'%</span><input type="range" class="u72-vol" min="20" max="100" step="10" value="'+Math.round((e.vol||1)*100)+'"></label>'+'<label>স্নুজ<select class="u72-z2">'+[5,10,15].map(function(x){return '<option value="'+x+'"'+(e.z===x?' selected':'')+'>'+bn(x)+' মিনিট</option>'}).join('')+'</select></label>'+
      '<label class="u72-ck"><input type="checkbox" class="u72-v"'+(e.v?' checked':'')+'> কম্পন</label><label class="u72-ck"><input type="checkbox" class="u72-g"'+(e.g?' checked':'')+'> আওয়াজ ধীরে ধীরে বাড়বে</label>'+
      '<div class="u72-fb"><button class="u72-b3" data-a="back">পেছনে</button><button class="u72-b1" data-a="done">সম্পন্ন</button></div>'+(modal.e.i>=0?'<div class="u72-fb"><button class="u72-b3" data-a="dup">কপি করুন</button><button class="u72-del" data-a="del" style="margin:0">মুছুন</button></div>':'')+'</div></div>'}
  function sync(){if(!modal||!panel)return;var e=modal.e,q=function(s){return panel.querySelector(s)},idx=function(el){return Math.round(el.scrollTop/52)};
    if(q('.wa')){var pm=idx(q('.wa')),h=idx(q('.wh'))+1,m=idx(q('.wm'));e.t=p2((h%12)+(pm?12:0))+':'+p2(m)}
    if(q('.u72-l')){e.l=q('.u72-l').value.trim();e.s=q('.u72-s').value;e.z=+q('.u72-z2').value;e.v=q('.u72-v').checked;e.g=q('.u72-g').checked;e.vol=+q('.u72-vol').value/100;e.d=[].map.call(panel.querySelectorAll('.u72-days .on'),function(b){return +b.dataset.d})}}

  /* ---------- মূল পর্দা ---------- */
  var ICO={alarm:'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/>',world:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',stop:'<circle cx="12" cy="14" r="7"/><path d="M12 10v4M10 3h4M12 3v4"/>',timer:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>'};
  var NM={alarm:'অ্যালার্ম',world:'বিশ্ব ঘড়ি',stop:'স্টপওয়াচ',timer:'টাইমার'};
  function render(){
    if(!panel)return;var sc=panel.querySelector('.u72-main');var st=sc?sc.scrollTop:0;
    panel.innerHTML='<div class="u72-top"><button data-a="close" class="u72-back" aria-label="ফিরে যান"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span>'+(tab==='world'?'<button data-a="wadd" aria-label="শহর যোগ">+</button>':'')+(tab==='alarm'?'<button data-a="menu" aria-label="আরও">⋮</button>':'')+'</span></div><h1 class="u72-h">'+NM[tab]+'</h1><div class="u72-main">'+({alarm:vAlarm,world:vWorld,stop:vStop,timer:vTimer})[tab]()+'</div>'+
      '<nav class="u72-nav">'+Object.keys(NM).map(function(k){return '<button data-a="tab" data-k="'+k+'" class="'+(k===tab?'on':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg>'+NM[k]+'</button>'}).join('')+'</nav>'+
      (menu?'<div class="u72-mn"><button data-a="sleep">ঘুমের মোড</button><button data-a="addm2">আমার গান যোগ করুন</button><button data-a="alloff">সব অ্যালার্ম বন্ধ</button></div>':'')+(modal?modalHtml():'');
    var m=panel.querySelector('.u72-main');if(m)m.scrollTop=st;
    panel.querySelectorAll('.u72-wh').forEach(function(w){w.scrollTop=+w.dataset.sel*52});
    var l=panel.querySelector('.u72-l');if(l&&modal&&modal.e)l.value=modal.e.l||'';hs();
  }
  function click(ev){
    var x=ev.target.closest&&ev.target.closest('[data-a]');if(!x)return;var a=x.dataset.a,i=+x.dataset.i;ac();
    if(menu&&a!=='menu'){menu=false}
    if(a==='close'){closePanel();hs()}
    else if(a==='mclose'){modal=null;render()}
    else if(a==='tab'){tab=x.dataset.k;modal=null;render()}
    else if(a==='menu'){menu=!menu;render()}
    else if(a==='new'){modal={e:blank(),adv:false};render()}
    else if(a==='e'){var e=JSON.parse(JSON.stringify(A[i]));e.i=i;modal={e:e,adv:false};render()}
    else if(a==='t'){A[i].on=x.checked;save();var c=x.closest('.u72-card');if(c)c.classList.toggle('off',!x.checked);var s=panel.querySelector('#u72nb');if(s)s.innerHTML=banner()}
    else if(a==='adv'){sync();modal.adv=true;render()}
    else if(a==='back'){sync();modal.adv=false;render()}
    else if(a==='d'){x.classList.toggle('on')}
    else if(a==='addm'||a==='addm2'){sync();fileIn.click()}
    else if(a==='test'){sync();var st=play(modal.e.s,false,modal.e.vol);setTimeout(st,4000)}
    else if(a==='delm'){sync();var id=modal.e.s;idb('readwrite',function(s){return s.delete(id)}).then(function(){delete MT[id];A.forEach(function(z){if(z.s===id)z.s='soft'});modal.e.s='soft';save();render();T('গান মুছে ফেলা হয়েছে')})}
    else if(a==='del'){A.splice(modal.e.i,1);save();modal=null;render();T('অ্যালার্ম মুছে ফেলা হয়েছে')}
    else if(a==='done'){sync();var o=modal.e;delete o.i;o.on=true;o.last='';if(A.some(function(z){return z.id===o.id}))A=A.map(function(z){return z.id===o.id?o:z});else A.push(o);
      A.sort(function(p,q){return p.t<q.t?-1:1});save();modal=null;render();var nx=next(o);T('অ্যালার্ম সেট: '+lab(o.t)+(nx?' ('+until(nx)+')':''));
      try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}}
    else if(a==='q'){var qd=new Date(Date.now()+ +x.dataset.h*3600000),qt=p2(qd.getHours())+':'+p2(qd.getMinutes());A.push({id:Date.now(),t:qt,l:'ঘুমের অ্যালার্ম',d:[],on:true,s:'soft',v:true,z:5,g:true,vol:1,last:''});A.sort(function(p,q){return p.t<q.t?-1:1});save();render();T('বাজবে '+lab(qt)+' ('+bn(x.dataset.h)+' ঘণ্টা পর)')}
    else if(a==='lp'){sync();modal.e.l=x.dataset.l;render()}
    else if(a==='dup'){sync();var o2=JSON.parse(JSON.stringify(modal.e));delete o2.i;o2.id=Date.now();o2.last='';A.push(o2);A.sort(function(p,q){return p.t<q.t?-1:1});save();modal=null;render();T('অ্যালার্মের কপি তৈরি হয়েছে')}
    else if(a==='sleep'){sleep();render()}
    else if(a==='alloff'){A.forEach(function(z){z.on=false});save();render()}
    else if(a==='wadd'){modal={wc:true};render()}
    else if(a==='wdel'){WC.splice(i,1);try{localStorage.setItem(WK,JSON.stringify(WC))}catch(e){}render()}
    else if(a==='sws'){if(SW.run){SW.acc=swMs();SW.run=false}else{SW.t0=Date.now();SW.run=true}render()}
    else if(a==='swl'){if(SW.run)SW.laps.push(swMs());else{SW={run:false,t0:0,acc:0,laps:[]}}render()}
    else if(a==='tp'){TM.total=TM.left=+x.dataset.m*60000;TM.run=false;render()}
    else if(a==='ts'){if(TM.run){TM.left=Math.max(0,TM.end-Date.now());TM.run=false}else{if(TM.left<=0)TM.left=TM.total;TM.end=Date.now()+TM.left;TM.run=true}render()}
    else if(a==='tr'){TM.left=TM.total;TM.run=false;render()}
  }
  /* ---------- Back বোতাম: ফোন/কম্পিউটারের Back চাপলে সবচেয়ে ওপরের স্তর বন্ধ হয় ---------- */
  var pushed=0,ign=0;
  function depth(){return (panel?1:0)+(modal?1:0)+(menu?1:0)+(sleepEl?1:0)}
  function hs(){var d=depth();while(pushed<d){try{history.pushState({u72:++pushed},'',location.href)}catch(e){pushed=d}}
    if(pushed>d){var n=pushed-d;pushed=d;ign++;try{history.go(-n)}catch(e){ign--}}}
  function closeSleep(){if(sleepEl){sleepEl.remove();sleepEl=null;try{wl&&wl.release()}catch(x){}}}
  function closePanel(){if(panel){panel.remove();panel=null}modal=null;menu=false}
  function closeTop(){
    if(sleepEl)closeSleep();else if(menu){menu=false;render()}
    else if(modal&&modal.adv){sync();modal.adv=false;render()}
    else if(modal){modal=null;render()}else closePanel();
    hs();
  }
  window.addEventListener('popstate',function(e){
    if(ign>0){ign--;e.stopImmediatePropagation();return}
    if(pushed<=0)return;
    pushed--;e.stopImmediatePropagation();closeTop();
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(panel||sleepEl)&&!ringing)closeTop()});
  function open(){
    if(panel)return;ac();panel=$('div','u72-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    panel.onclick=click;panel.oninput=function(e){if(e.target.classList.contains('u72-vol')){var v=panel.querySelector('#u72vv');if(v)v.textContent=bn(e.target.value)+'%'}};panel.onchange=function(e){var t=e.target;if(t.dataset&&t.dataset.a==='t')click(e)};
    panel.addEventListener('scroll',function(e){if(e.target.classList&&e.target.classList.contains('u72-wh')){var q=function(s){return panel.querySelector(s)};
      var h=Math.round(q('.wh').scrollTop/52)+1,m=Math.round(q('.wm').scrollTop/52),pm=Math.round(q('.wa').scrollTop/52),n=next({t:p2((h%12)+(pm?12:0))+':'+p2(m),d:modal.e.d});
      var sb=q('#u72sb');if(sb&&n)sb.textContent='অ্যালার্ম '+until(n)}},true);
    document.body.appendChild(panel);render();
  }
  window.u72Open=open;

  /* ---------- শহর যোগের ছোট তালিকা (বিশ্ব ঘড়ি) ---------- */
  document.addEventListener('click',function(ev){var x=ev.target.closest&&ev.target.closest('.u72-city');if(!x||!panel)return;var c=CITY[+x.dataset.c];if(!WC.some(function(w){return w[1]===c[1]}))WC.push(c);try{localStorage.setItem(WK,JSON.stringify(WC))}catch(e){}modal=null;render()});
  var _mh=modalHtml;modalHtml=function(){return modal.wc?'<div class="u72-ov"><div class="u72-md"><h3>শহর যোগ করুন</h3><div class="u72-cities">'+CITY.map(function(c,i){return '<button class="u72-city" data-c="'+i+'">'+c[0]+'</button>'}).join('')+'</div><button class="u72-b3" data-a="back2" style="width:100%;margin-top:10px">বাতিল</button></div></div>':_mh()};
  var _c=click;click=function(ev){if(ev.target.classList&&ev.target.classList.contains('u72-ov')){modal=null;render();return}var x=ev.target.closest&&ev.target.closest('[data-a="back2"]');if(x){modal=null;render();return}_c(ev)};

  /* ---------- টিক: অ্যালার্ম ও পর্দা হালনাগাদ ---------- */
  var ls=-1;
  setInterval(function(){
    var n=new Date();
    if(n.getSeconds()!==ls){ls=n.getSeconds();var hm=p2(n.getHours())+':'+p2(n.getMinutes()),k=n.toDateString()+hm;
      A.forEach(function(a){if(a.on&&a.t===hm&&a.last!==k&&(!a.d.length||a.d.indexOf(n.getDay())>=0)){a.last=k;save();ring(a)}});
      snz=snz.filter(function(s){if(Date.now()>=s.at){ring(s.a);return false}return true});
      if(sleepEl)sleepTick();
      if(panel){if(tab==='world'){var hh=n.getHours()%12+n.getMinutes()/60,g=function(id,d){var e=panel.querySelector(id);if(e)e.style.transform='rotate('+d+'deg)'};
          [['#u72h',hh*30],['#u72m',n.getMinutes()*6+n.getSeconds()/10],['#u72s',n.getSeconds()*6]].forEach(function(z){var e=panel.querySelector(z[0]);if(e){e.style.transformOrigin='100px 100px';e.style.transform='rotate('+z[1]+'deg)'}});
          var dg=panel.querySelector('#u72dg');if(dg)dg.textContent=n.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
          var dt=panel.querySelector('#u72dt');if(dt)dt.textContent='স্থানীয় সময় · '+n.toLocaleDateString('bn-BD',{day:'numeric',month:'long',weekday:'long'})}
        if(tab==='alarm'&&!modal){var s=panel.querySelector('#u72nb');if(s)s.innerHTML=banner()}}}
    if(panel&&tab==='stop'){var e=panel.querySelector('#u72sw');if(e)e.textContent=fsw(swMs())}
    if(TM.run){TM.left=TM.end-Date.now();if(TM.left<=0){TM.left=0;TM.run=false;ring({t:p2(n.getHours())+':'+p2(n.getMinutes()),l:'টাইমার শেষ',d:[],tm:1,s:'bell',v:true,z:1,g:false});if(panel&&tab==='timer')render()}
      else if(panel&&tab==='timer'){var t=panel.querySelector('#u72tm');if(t)t.textContent=ftm(TM.left)}}
  },100);

  function btn(){
    var box=document.querySelector('.topActions');if(!box||box.querySelector('.u72-btn'))return;
    var b=$('button','u68-theme u72-btn','<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/></svg>');
    b.type='button';b.setAttribute('aria-label','ক্লক ও অ্যালার্ম');b.onclick=function(e){e.stopPropagation();open()};box.insertBefore(b,box.firstChild);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',btn);else btn();
  addEventListener('load',btn);
})();
