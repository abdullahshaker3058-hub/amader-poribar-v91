/* আমাদের পরিবার — Version 68 মোশন স্তর: stagger, count-up, ripple, থিম সুইচ। ডেটা বা সেভ-লজিকে হাত দেয় না। */
(function(){
  var root=document.documentElement,timer;
  var BN='০১২৩৪৫৬৭৮৯';
  function toNum(s){return parseFloat(s.replace(/[০-৯]/g,function(d){return BN.indexOf(d)}).replace(/,/g,''))}

  function countUp(el){
    var t=el.textContent,m=t.match(/[০-৯0-9][০-৯0-9,]*(?:\.[০-৯0-9]+)?/);
    if(!m)return;var n=toNum(m[0]);if(!isFinite(n)||n<=0)return;
    var bn=/[০-৯]/.test(m[0]),dec=(m[0].split('.')[1]||'').length,pre=t.slice(0,m.index),post=t.slice(m.index+m[0].length),s=null;
    function fmt(v){return v.toLocaleString(bn?'bn-BD':'en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})}
    function f(ts){if(!s)s=ts;var k=Math.min((ts-s)/1000,1),v=n*(1-Math.pow(1-k,3));
      el.textContent=k<1?pre+fmt(v)+post:t;if(k<1)requestAnimationFrame(f)}
    requestAnimationFrame(f);
  }

  function enter(){
    var list=document.querySelectorAll('#app :is(.dashStat58,.dashQuick58,.dashPanel58,.card,.tile)');
    list.forEach(function(e,i){e.style.setProperty('--i',Math.min(i,12))});
    root.classList.add('u68-enter');clearTimeout(timer);
    timer=setTimeout(function(){root.classList.remove('u68-enter')},1300);
    if(!root.classList.contains('v40NoAnim')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
      document.querySelectorAll('.dashStatValue58').forEach(countUp);
  }

  /* পেজ বদলালে একবারই এনিমেশন; ডেটা সিঙ্কে রি-রেন্ডার হলে ঝিলিক দেবে না */
  function hookShow(){
    if(typeof window.show!=='function'||window.show.__u68)return;
    var old=window.show;
    window.show=function(){var r=old.apply(this,arguments);requestAnimationFrame(enter);return r};
    window.show.__u68=true;
  }

  function themeBtn(){
    var box=document.querySelector('.topActions');if(!box||box.querySelector('.u68-theme'))return;
    var b=document.createElement('button');b.type='button';b.className='u68-theme';b.setAttribute('aria-label','লাইট/ডার্ক থিম বদলান');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path id="u68i" d=""/></svg>';
    var SUN='M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M4 12H2M22 12h-2M4.9 19.1l-1.4 1.4M20.5 3.5l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
        MOON='M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z';
    function paint(){b.querySelector('path').setAttribute('d',root.classList.contains('v38dark')?MOON:SUN)}
    b.addEventListener('click',function(){
      try{db.v38.dark=!db.v38.dark;root.classList.toggle('v38dark',db.v38.dark);save()}
      catch(e){root.classList.toggle('v38dark')}
      paint();
    });
    box.insertBefore(b,box.firstChild);paint();
  }

  document.addEventListener('pointerdown',function(e){
    var t=e.target.closest&&e.target.closest('.primary,.secondary,.danger,.dashQuick58,.u68-theme');if(!t)return;
    var r=t.getBoundingClientRect(),d=Math.max(r.width,r.height),s=document.createElement('span');
    s.className='u68-rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    t.appendChild(s);setTimeout(function(){s.remove()},650);
  },{passive:true});

  function init(){hookShow();themeBtn();enter()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.addEventListener('load',function(){hookShow();themeBtn()});
})();
