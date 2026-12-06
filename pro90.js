/* v90.2 অফলাইন সুরক্ষা: অনলাইন/অফলাইন স্ট্যাটাস, স্থায়ী স্টোরেজ, ব্যবহৃত জায়গা */
(function(){'use strict';
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
let el=null,info='';
function paint(){if(!el)return;const on=navigator.onLine;el.className='pro90pill '+(on?'on':'off');
 el.innerHTML='<i></i><b>'+(on?'অনলাইন':'অফলাইন')+'</b><small>'+(on?'':'সব তথ্য এই ডিভাইসে নিরাপদ ')+info+'</small>'}
async function storage(){try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();
 if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();info='· ব্যবহৃত '+bn((e.usage/1048576).toFixed(1))+' MB'}}catch(x){}paint()}
function init(){el=document.createElement('div');el.id='pro90';document.body.appendChild(el);paint();storage();
 addEventListener('online',()=>{paint();try{window.AP89&&AP89.run(false)}catch(e){}});addEventListener('offline',paint);setInterval(storage,6e5)}
document.readyState==='loading'?addEventListener('DOMContentLoaded',init):init();
})();
