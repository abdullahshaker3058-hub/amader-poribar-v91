/* Version 75 — reliable mobile navigation drawer; leaves existing desktop navigation intact. */
(function(){
  'use strict';
  function init(){
    var app=document.getElementById('app');
    if(!app || app.dataset.m75Ready==='1') return;
    var nav=app.querySelector(':scope > .nav');
    var top=app.querySelector(':scope > .top');
    if(!nav || !top) return;
    app.dataset.m75Ready='1';
    var toggle=top.querySelector('.appMenuToggle');
    if(!toggle) return;
    var backdrop=nav.querySelector('.navBackdrop');
    if(!backdrop){
      backdrop=document.createElement('div');
      backdrop.className='navBackdrop';
      backdrop.setAttribute('aria-hidden','true');
      nav.insertAdjacentElement('afterend',backdrop);
    }
    function mobile(){ return window.matchMedia('(max-width:799px)').matches; }
    function open(){
      if(!mobile()) return;
      app.classList.add('mobileNavOpen');
      toggle.setAttribute('aria-expanded','true');
      toggle.setAttribute('aria-label','মেনু বন্ধ করুন');
      document.body.style.overflow='hidden';
    }
    function close(){
      app.classList.remove('mobileNavOpen');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-label','মেনু খুলুন');
      document.body.style.overflow='';
    }
    toggle.addEventListener('click',function(e){
      if(!mobile()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      app.classList.contains('mobileNavOpen') ? close() : open();
    },true);
    backdrop.addEventListener('click',close);
    nav.addEventListener('click',function(e){
      var b=e.target.closest('button,a,[role="button"]');
      if(b && mobile()) setTimeout(close,100);
    });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && app.classList.contains('mobileNavOpen')) close(); });
    window.addEventListener('resize',function(){ if(!mobile()) close(); });
    window.addEventListener('pageshow',function(){ if(!mobile()) close(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  setTimeout(init,500);
})();