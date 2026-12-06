/* আমাদের পরিবার — Version 69 অতিরিক্ত স্তর: টোস্ট, স্বাগত গাইড, কনফেত্তি, PIN লক, ব্যাকআপ, টুলস মেনু।
   নিজের ছোট তথ্য (u69_*) localStorage-এ রাখে; অ্যাপের মূল ডেটা-লজিকে হাত দেয় না। */
(function(){
  var $=function(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
  var LS={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},r:function(k){try{localStorage.removeItem(k)}catch(e){}}};

  /* ---------- টোস্ট (alert-এর সুন্দর বিকল্প) ---------- */
  var box;
  function toast(msg,opt){
    opt=opt||{};if(!box){box=$('div','u69-toasts');document.body.appendChild(box)}
    var t=$('div','u69-toast');t.setAttribute('role','status');t.appendChild($('span','',''));t.firstChild.textContent=msg;
    if(opt.label){var b=$('button','u69-tact');b.textContent=opt.label;b.onclick=function(){try{opt.fn&&opt.fn()}catch(e){}close()};t.appendChild(b)}
    box.appendChild(t);function close(){t.classList.add('out');setTimeout(function(){t.remove()},300)}
    setTimeout(close,opt.ms||Math.min(6000,2200+msg.length*35));
  }
  window.u69Toast=toast;
  var nativeAlert=window.alert.bind(window);
  window.alert=function(m){m=String(m==null?'':m);if(m.length>160||m.split('\n').length>3)return nativeAlert(m);toast(m)};

  /* ---------- কনফেত্তি ---------- */
  function confetti(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('v40NoAnim'))return;
    var c=$('canvas','u69-confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
    var cols=['#176b58','#d7a94b','#2f8f74','#e9c46a','#5fb89e'],p=[],i;
    for(i=0;i<70;i++)p.push({x:c.width/2,y:c.height*.6,vx:(Math.random()-.5)*11,vy:-Math.random()*13-4,r:Math.random()*5+3,k:cols[i%5],a:Math.random()*6});
    var n=0;(function f(){x.clearRect(0,0,c.width,c.height);p.forEach(function(q){q.vy+=.35;q.x+=q.vx;q.y+=q.vy;q.a+=.2;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.k;x.fillRect(-q.r,-q.r/2,q.r*2,q.r);x.restore()});
      if(++n<110)requestAnimationFrame(f);else c.remove()})();
  }
  window.u69Confetti=confetti;

  /* ---------- স্বাগত গাইড (প্রথমবার) ---------- */
  function onboarding(){
    var S=[['ti','স্বাগতম, আমাদের পরিবারে','পরিবারের হিসাব, স্বাস্থ্য, স্মৃতি ও ইসলামিক কর্নার — সব এক জায়গায়।'],
           ['sy','সবার ফোনে একসাথে','এক অ্যাকাউন্টে লগইন করলে মোবাইল ও কম্পিউটারে পরিবর্তন নিজে থেকে মিলে যায়।'],
           ['sf','আপনার তথ্য আপনার হাতে','উপরের টুলস মেনু থেকে PIN লক দিন ও যেকোনো সময় ব্যাকআপ নামান।']];
    var i=0,o=$('div','u69-ob');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    function draw(){var s=S[i];o.innerHTML='<div class="u69-obc"><div class="u69-obi">'+['♥','⇄','✓'][i]+'</div><h2>'+s[1]+'</h2><p>'+s[2]+'</p><div class="u69-dots">'+S.map(function(_,j){return '<i class="'+(j==i?'on':'')+'"></i>'}).join('')+'</div><div class="u69-obb"><button class="secondary" data-a="skip">এড়িয়ে যান</button><button class="primary" data-a="next">'+(i==2?'শুরু করি':'পরের ধাপ')+'</button></div></div>'}
    o.onclick=function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(!a)return;if(a==='next'&&i<2){i++;draw();return}LS.s('u69_ob','1');o.remove();if(a==='next'){confetti();toast('সব ঠিক আছে, শুরু করুন!')}};
    draw();document.body.appendChild(o);
  }

  /* ---------- PIN লক ---------- */
  function sha(s){try{return crypto.subtle.digest('SHA-256',new TextEncoder().encode('ap69'+s)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')})}catch(e){return Promise.resolve(btoa('ap69'+s))}}
  function pad(title,done,cancel){
    var v='',o=$('div','u69-lock');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    o.innerHTML='<div class="u69-lc"><div class="u69-obi">🔒</div><h2></h2><div class="u69-pd"><i></i><i></i><i></i><i></i></div><div class="u69-keys"></div></div>';
    o.querySelector('h2').textContent=title;var k=o.querySelector('.u69-keys'),d=o.querySelectorAll('.u69-pd i');
    '123456789c0b'.split('').forEach(function(c){var b=$('button','u69-key');b.type='button';b.textContent=c==='c'?(cancel?'বাতিল':''):c==='b'?'⌫':c;b.dataset.k=c;if(c==='c'&&!cancel)b.style.visibility='hidden';k.appendChild(b)});
    function paint(){d.forEach(function(e,j){e.className=j<v.length?'on':''})}
    function close(){o.remove()}
    function bad(){o.querySelector('.u69-lc').classList.add('shake');v='';setTimeout(function(){o.querySelector('.u69-lc').classList.remove('shake');paint()},450)}
    k.onclick=function(e){var c=e.target.dataset&&e.target.dataset.k;if(!c)return;
      if(c==='c'){close();cancel&&cancel();return}if(c==='b')v=v.slice(0,-1);else if(v.length<4)v+=c;paint();
      if(v.length===4)setTimeout(function(){done(v,close,bad)},120)};
    document.body.appendChild(o);
  }
  function lockNow(){var h=LS.g('u69_pin');if(!h||document.querySelector('.u69-lock'))return;
    pad('PIN দিয়ে খুলুন',function(v,close,bad){sha(v).then(function(x){x===h?close():bad()})})}
  function togglePin(){
    if(LS.g('u69_pin')){pad('বন্ধ করতে বর্তমান PIN দিন',function(v,close,bad){sha(v).then(function(x){if(x===LS.g('u69_pin')){LS.r('u69_pin');close();toast('PIN লক বন্ধ হয়েছে')}else bad()})},function(){});return}
    pad('নতুন ৪ সংখ্যার PIN দিন',function(a,c1){c1();pad('আবার একই PIN দিন',function(b,c2,bad){if(a!==b){bad();return}sha(b).then(function(x){LS.s('u69_pin',x);c2();toast('PIN লক চালু হয়েছে')})},function(){})},function(){});
  }
  var hid=0;document.addEventListener('visibilitychange',function(){if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>60000)lockNow()});

  /* ---------- ব্যাকআপ ---------- */
  function backup(){
    var data;try{data=JSON.stringify(db,null,1)}catch(e){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('u69_pin')<0)o[k]=localStorage.getItem(k)}data=JSON.stringify(o,null,1)}
    var a=$('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='amader-poribar-backup-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast('ব্যাকআপ ফাইল নামানো হয়েছে');
  }

  /* ---------- টুলস মেনু ---------- */
  function menu(){
    var box2=document.querySelector('.topActions');if(!box2||box2.querySelector('.u69-tools'))return;
    var b=$('button','u68-theme u69-tools','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>');b.type='button';b.setAttribute('aria-label','টুলস মেনু');
    var m=$('div','u69-menu');m.hidden=true;document.body.appendChild(m);
    function fill(){m.innerHTML='<button data-a="b">ব্যাকআপ নামান</button><button data-a="p">'+(LS.g('u69_pin')?'PIN লক বন্ধ করুন':'PIN লক চালু করুন')+'</button><button data-a="o">স্বাগত গাইড আবার দেখুন</button><button data-a="t">উপরে যান</button>'}
    b.onclick=function(e){e.stopPropagation();fill();m.hidden=!m.hidden};
    m.onclick=function(e){var a=e.target.dataset&&e.target.dataset.a;if(!a)return;m.hidden=true;({b:backup,p:togglePin,o:onboarding,t:function(){scrollTo({top:0,behavior:'smooth'})}})[a]()};
    document.addEventListener('click',function(){m.hidden=true});
    box2.insertBefore(b,box2.firstChild);
  }

  function init(){menu();lockNow();
    if(LS.g('u69_ob'))return;
    var w=setInterval(function(){var a=document.getElementById('app');
      if(a&&a.offsetParent!==null&&!document.querySelector('.u69-lock')){clearInterval(w);setTimeout(onboarding,700)}},900);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.addEventListener('load',menu);
})();
