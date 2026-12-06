/* v89 মোশন: ট্যাপ-রিপল, সংখ্যা গোনা, স্টাগার অ্যানিমেশন সহায়ক */
(function(){'use strict';
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const SEL='button,.tile,.categoryRow,.item,.navItem57,.p88c,a.secondary';
document.addEventListener('pointerdown',e=>{const t=e.target.closest(SEL);if(!t||t.disabled||t.matches('input,select,textarea'))return;
 const r=t.getBoundingClientRect(),s=Math.min(520,Math.max(r.width,r.height)*1.5),d=document.createElement('span');
 d.className='m89rip';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
 t.classList.add('m89host');t.appendChild(d);setTimeout(()=>d.remove(),700)},{passive:true});
const BN='০১২৩৪৫৬৭৮৯',toN=s=>+[...s].map(c=>BN.includes(c)?BN.indexOf(c):c==','?'':'x').join('');
function count(el){if(el.__m89)return;const m=el.textContent.trim().match(/^(\D*?)([০-৯][০-৯,]*)(\D*)$/);if(!m)return;const to=toN(m[2]);if(!isFinite(to)||to<2)return;el.__m89=1;
 const t0=performance.now(),D=900,f=n=>Number(n).toLocaleString('bn-BD');
 (function step(t){const p=Math.min(1,(t-t0)/D),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=m[1]+f(v)+m[3];if(p<1)requestAnimationFrame(step);else el.textContent=m[1]+m[2]+m[3]})(t0)}
let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;document.querySelectorAll('.dashStatValue58,.p88big').forEach(count)})}).observe(document.documentElement,{childList:true,subtree:true});
})();
