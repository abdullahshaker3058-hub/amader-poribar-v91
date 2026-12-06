/* Version 70 — স্প্ল্যাশ, প্রগ্রেস বার, শুভেচ্ছা, উপরে যান, অফলাইন/ইনস্টল বার্তা, হালকা কম্পন। ডেটা-লজিকে হাত দেয় না। */
(function(){
  var root=document.documentElement,$=function(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
  var T=function(m,o){try{(window.u69Toast||function(){})(m,o)}catch(e){}};
  var calm=function(){return root.classList.contains('v40NoAnim')||matchMedia('(prefers-reduced-motion:reduce)').matches};

  /* স্প্ল্যাশ: JS চললে তবেই দেখায়, লোড শেষে মিলিয়ে যায় */
  var sp=$('div','u70-splash','<div class="u70-sp"><div class="u70-logo">♥</div><b>আমাদের পরিবার</b></div>');
  sp.setAttribute('aria-hidden','true');(document.body||root).appendChild(sp);
  function hide(){setTimeout(function(){sp.classList.add('out');setTimeout(function(){sp.remove()},600)},calm()?0:550)}
  if(document.readyState==='complete')hide();else addEventListener('load',hide);
  setTimeout(hide,4000);

  /* পেজ বদলের প্রগ্রেস বার */
  var bar=$('div','u70-bar');document.body.appendChild(bar);var bt;
  function progress(){if(calm())return;clearTimeout(bt);bar.className='u70-bar';void bar.offsetWidth;bar.classList.add('go');bt=setTimeout(function(){bar.classList.remove('go');bar.classList.add('done')},380)}
  function hook(){if(typeof window.show!=='function'||window.show.__u70)return;var o=window.show;
    window.show=function(){progress();return o.apply(this,arguments)};window.show.__u70=true}
  hook();addEventListener('load',hook);

  /* হেডারের ছায়া ও উপরে-যান বোতাম */
  var up=$('button','u70-top','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>');
  up.type='button';up.setAttribute('aria-label','উপরে যান');up.onclick=function(){scrollTo({top:0,behavior:calm()?'auto':'smooth'})};document.body.appendChild(up);
  var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){
    root.classList.toggle('u70-scrolled',scrollY>6);up.classList.toggle('on',scrollY>420);tick=false})},{passive:true});

  /* সময় অনুযায়ী শুভেচ্ছা চিপ */
  function greet(){var h=document.querySelector('#app .dashWelcome58 h2');if(!h||h.dataset.u70)return;h.dataset.u70='1';
    var n=new Date().getHours(),g=n<5?'শুভ রাত্রি':n<12?'শুভ সকাল':n<15?'শুভ দুপুর':n<18?'শুভ বিকেল':n<20?'শুভ সন্ধ্যা':'শুভ রাত্রি';
    h.insertAdjacentHTML('afterend','<span class="u70-chip">'+g+'</span>')}
  function watch(){var c=document.getElementById('content');if(!c)return;greet();new MutationObserver(greet).observe(c,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();

  /* অফলাইন / অনলাইন বার্তা */
  addEventListener('offline',function(){T('ইন্টারনেট নেই। আপনার ডেটা ফোনে সংরক্ষিত থাকছে।',{ms:5000})});
  addEventListener('online',function(){T('ইন্টারনেট ফিরেছে।')});

  /* ফোনে ইনস্টলের প্রস্তাব (দিনে একবার) */
  var dp=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;
    var d=new Date().toDateString(),k='u70_inst';try{if(localStorage.getItem(k)===d)return;localStorage.setItem(k,d)}catch(x){}
    setTimeout(function(){T('অ্যাপটি ফোনের হোম স্ক্রিনে যোগ করুন',{label:'ইনস্টল',ms:9000,fn:function(){dp&&dp.prompt()}})},8000)});

  /* বাটনে হালকা কম্পন (সমর্থিত ফোনে) */
  document.addEventListener('pointerdown',function(e){if(calm()||!navigator.vibrate)return;
    if(e.target.closest&&e.target.closest('.primary,.nav button,.dashQuick58,.u68-theme'))navigator.vibrate(8)},{passive:true});
})();
