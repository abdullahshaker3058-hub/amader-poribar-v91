/* v81 — non-blocking success/error feedback (replaces alert popups; confirm() is unchanged) */
(function(){'use strict';
function box(){var b=document.getElementById('ap81Toasts');if(!b){b=document.createElement('div');b.id='ap81Toasts';b.setAttribute('role','status');b.setAttribute('aria-live','polite');document.body.appendChild(b)}return b}
function toast(msg){var m=String(msg==null?'':msg);var bad=/ব্যর্থ|ভুল|error|fail|সমস্যা|অনুমতি|পারেনি|দিন|প্রয়োজন/i.test(m);var el=document.createElement('div');el.className='ap81Toast '+(bad?'err':'ok');el.textContent=m;box().appendChild(el);setTimeout(function(){el.remove()},Math.min(7000,2800+m.length*40))}
window.apToast=toast;window.alert=toast;
})();
