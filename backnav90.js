/* v90.4 ব্যাক বাটন: ভেতরের ধাপ → পেজের শুরু → আগের পেজ → হোম → (২ বার চাপলে) বের */
(function(){'use strict';
let inShow=0,lastUser=0,ready=false,lastGuard=0,toastEl=null;
const touch=()=>{lastUser=Date.now()};
['pointerdown','keydown','touchstart'].forEach(e=>document.addEventListener(e,touch,true));
function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.className='bn90toast';document.body.appendChild(toastEl)}
 toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>toastEl.classList.remove('on'),1800)}
function wrapShow(){if(typeof window.show!=='function'||window.show.__bn90)return;const o=window.show;
 const w=function(){inShow++;try{return o.apply(this,arguments)}finally{setTimeout(()=>{inShow=Math.max(0,inShow-1)},450)}};w.__bn90=1;window.show=w}
function setup(){if(ready)return;ready=true;const h=location.hash.replace('#','')||'home';
 try{history.replaceState({guard:1},'',location.pathname+location.search);history.pushState({page:h},'','#'+h)}catch(e){}}
function watch(){const c=document.getElementById('content');if(!c||c.__bn90)return;c.__bn90=1;
 new MutationObserver(()=>{if(window.AP_NOPUSH){window.AP_NOPUSH=0;return}if(!ready||inShow)return;if(Date.now()-lastUser>1800)return;
  const s=history.state||{};if(s.guard||s.sub)return;const p=s.page||location.hash.replace('#','')||'home';
  try{history.pushState({page:p,sub:1},'',location.href)}catch(e){}}).observe(c,{childList:true})}
addEventListener('popstate',e=>{if(!ready)return;const s=e.state||{};
 if(s.guard){const n=Date.now();if(n-lastGuard<2200){ready=false;history.back();return}
  lastGuard=n;toast('আবার ব্যাক চাপলে অ্যাপ বন্ধ হবে');try{history.pushState({page:'home'},'','#home')}catch(x){}}});
let want=false;
setInterval(()=>{wrapShow();watch();if(typeof me!=='undefined'&&me){want=true}else{want=false;ready=false}},400);
/* মোবাইল Chrome: ব্যবহারকারীর স্পর্শ ছাড়া যোগ করা history ধাপ ব্যাকে বাদ পড়ে — তাই প্রথম স্পর্শেই সেটআপ */
['click','touchend','pointerup','keydown'].forEach(ev=>addEventListener(ev,()=>{if(want&&!ready)setup()},true));
const st=document.createElement('style');st.textContent='.bn90toast{position:fixed;left:50%;bottom:90px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:99999;background:#0f1b2d;color:#fff;padding:10px 18px;border-radius:99px;font-size:13.5px;font-weight:700;transition:.25s}.bn90toast.on{opacity:1;transform:translate(-50%,0)}';document.head.appendChild(st);
})();
