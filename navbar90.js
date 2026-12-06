/* v90.7 সাইডবারে "এলার্ম ও ঘড়ি" মেনু (পিছনে/সামনে বাটন সরানো হয়েছে — ডিভাইসের ব্যাকই ব্যবহার হবে) */
(function(){'use strict';
function add(){const nav=document.querySelector('nav.nav');if(!nav||document.getElementById('n-alarm90'))return;
 const b=document.createElement('button');b.id='n-alarm90';b.type='button';b.innerHTML='<span class="ico">⏰</span><span>এলার্ম ও ঘড়ি</span>';
 b.onclick=()=>{try{window.u72Open&&window.u72Open()}catch(e){}};
 const s=document.getElementById('n-settings');s?nav.insertBefore(b,s):nav.appendChild(b)}
setInterval(add,800);
})();
