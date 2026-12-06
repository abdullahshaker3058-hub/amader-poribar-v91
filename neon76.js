/* Amader Poribar v76 — restrained mobile app shell and navigation */
(function(){
 'use strict';
 function init(){
  var app=document.getElementById('app'),top=app&&app.querySelector(':scope > .top'),nav=app&&app.querySelector(':scope > .nav');
  if(!app||!top||!nav||app.dataset.ap76Ready==='1')return;
  app.dataset.ap76Ready='1';
  var brand=top.querySelector('.brand');
  var menu=document.createElement('button');menu.type='button';menu.className='ap76-menu';menu.setAttribute('aria-label','মেনু খুলুন');menu.setAttribute('aria-expanded','false');menu.innerHTML='☰';
  if(brand)top.insertBefore(menu,brand);
  var backdrop=document.createElement('div');backdrop.className='ap76-backdrop';backdrop.setAttribute('aria-hidden','true');app.appendChild(backdrop);
  function mobile(){return window.matchMedia('(max-width:799px)').matches}
  function close(){app.classList.remove('mobileNavOpen');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','মেনু খুলুন');document.body.style.overflow=''}
  function open(){if(!mobile())return;app.classList.add('mobileNavOpen');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','মেনু বন্ধ করুন');document.body.style.overflow='hidden'}
  menu.addEventListener('click',function(){app.classList.contains('mobileNavOpen')?close():open()});backdrop.addEventListener('click',close);
  nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&mobile())setTimeout(close,120)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});window.addEventListener('resize',function(){if(!mobile())close()});
  var dock=document.createElement('div');dock.className='appNeonDock';dock.setAttribute('aria-label','মোবাইল নেভিগেশন');
  var items=[
   {label:'হোম',icon:'⌂',action:function(){if(typeof window.show==='function')window.show('home')}},
   {label:'পরিবার',icon:'♧',action:function(){if(typeof window.show==='function')window.show('family')}},
   {label:'যোগ',icon:'＋',add:true,action:function(){if(typeof window.show==='function')window.show('more');else open()}},
   {label:'ইসলামিক',icon:'☪',action:function(){if(typeof window.show==='function')window.show('islamic')}},
   {label:'মেনু',icon:'▦',action:open}
  ];
  items.forEach(function(it,i){var b=document.createElement('button');b.type='button';if(it.add)b.classList.add('ap76-add');b.innerHTML='<span aria-hidden="true">'+it.icon+'</span><small>'+it.label+'</small>';b.addEventListener('click',function(){if(i===4){open();return}close();it.action()});dock.appendChild(b)});
  app.appendChild(dock);
  function updateActive(){var active=nav.querySelector('button.active,[aria-current="page"]');var key=active&&active.id||'';var map={'n-home':0,'n-family':1,'n-islamic':3};Array.prototype.forEach.call(dock.children,function(b,i){b.classList.toggle('active',map[key]===i)})}
  var observer=new MutationObserver(updateActive);observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['class','aria-current']});
  document.addEventListener('click',function(e){if(e.target.closest('#app .nav button'))setTimeout(updateActive,160)});
  updateActive();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 setTimeout(init,700);
})();
