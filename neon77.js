/* Amader Poribar v77 — refined mobile navigation */
(function(){
 'use strict';
 function init(){
  var app=document.getElementById('app'),top=app&&app.querySelector(':scope > .top'),nav=app&&app.querySelector(':scope > .nav');
  if(!app||!top||!nav||app.dataset.ap77Ready==='1')return;
  app.dataset.ap77Ready='1';
  var menu=top.querySelector('.ap76-menu');
  if(!menu){menu=document.createElement('button');menu.type='button';menu.className='ap76-menu';menu.setAttribute('aria-label','মেনু খুলুন');menu.setAttribute('aria-expanded','false');menu.innerHTML='☰';var brand=top.querySelector('.brand');if(brand)top.insertBefore(menu,brand);}
  var backdrop=app.querySelector('.ap76-backdrop');
  if(!backdrop){backdrop=document.createElement('div');backdrop.className='ap76-backdrop';backdrop.setAttribute('aria-hidden','true');app.appendChild(backdrop);}
  function mobile(){return window.matchMedia('(max-width:799px)').matches}
  function close(){app.classList.remove('mobileNavOpen');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','মেনু খুলুন');document.body.style.overflow=''}
  function open(){if(!mobile())return;app.classList.add('mobileNavOpen');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','মেনু বন্ধ করুন');document.body.style.overflow='hidden'}
  if(!menu.dataset.ap77Bound){menu.addEventListener('click',function(){app.classList.contains('mobileNavOpen')?close():open()});menu.dataset.ap77Bound='1'}
  if(!backdrop.dataset.ap77Bound){backdrop.addEventListener('click',close);backdrop.dataset.ap77Bound='1'}
  if(!nav.dataset.ap77Bound){nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&mobile())setTimeout(close,120)});nav.dataset.ap77Bound='1'}
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});window.addEventListener('resize',function(){if(!mobile())close()});
  var old=app.querySelector('.appNeonDock');if(old)old.remove();
  var dock=document.createElement('div');dock.className='appNeonDock';dock.setAttribute('aria-label','মোবাইল নেভিগেশন');
  var icons={
   home:'<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></svg>',
   money:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h3"/></svg>',
   add:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
   chart:'<svg viewBox="0 0 24 24"><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-7"/></svg>',
   menu:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
  };
  var items=[
   {label:'হোম',icon:icons.home,key:'n-home',action:function(){window.show&&window.show('home')}},
   {label:'হিসাব',icon:icons.money,key:'n-hisab',action:function(){window.show&&window.show('hisab')}},
   {label:'যোগ',icon:icons.add,add:true,action:function(){if(window.show)window.show('more');else open()}},
   {label:'রিপোর্ট',icon:icons.chart,key:'n-reports',action:function(){window.show&&window.show('reports')}},
   {label:'মেনু',icon:icons.menu,action:open}
  ];
  items.forEach(function(it,i){var b=document.createElement('button');b.type='button';if(it.add)b.className='ap76-add';b.innerHTML='<span aria-hidden="true">'+it.icon+'</span><small>'+it.label+'</small>';b.addEventListener('click',function(){if(i===4){open();return}close();it.action()});dock.appendChild(b)});
  app.appendChild(dock);
  function updateActive(){var active=nav.querySelector('button.active,[aria-current="page"]'),id=active&&active.id;items.forEach(function(it,i){var b=dock.children[i];if(b)b.classList.toggle('active',!!it.key&&it.key===id)})}
  var observer=new MutationObserver(updateActive);observer.observe(nav,{subtree:true,attributes:true,attributeFilter:['class','aria-current']});
  document.addEventListener('click',function(e){if(e.target.closest('#app .nav button'))setTimeout(updateActive,160)});updateActive();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();setTimeout(init,900);
})();
