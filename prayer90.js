/* v90.11 নামাজের সময় — ইন্টারনেট ছাড়াও ডিভাইসেই হিসাব হয় (করাচি পদ্ধতি, aladhan method=1 এর সমান)।
   ইন্টারনেট থাকলে আগের মতো লাইভ সময় নেয় ও মনে রাখে। */
(function(){'use strict';
const R=Math.PI/180,sin=d=>Math.sin(d*R),cos=d=>Math.cos(d*R),tan=d=>Math.tan(d*R),asin=x=>Math.asin(x)/R,acos=x=>Math.acos(x)/R,at2=(y,x)=>Math.atan2(y,x)/R,acot=x=>Math.atan(1/x)/R;
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sun(jd){const D=jd-2451545,g=fix(357.529+0.98560028*D,360),q=fix(280.459+0.98564736*D,360),L=fix(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*D,RA=fix(at2(cos(e)*sin(L),cos(L))/15,24);return{decl:asin(sin(e)*sin(L)),eq:q/15-RA}}
function calc(y,m,d,lat,lon,tz,asrF){
 const jd=julian(y,m,d)-lon/(15*24),mid=t=>fix(12-sun(jd+t).eq,24);
 const ang=(a,t,ccw)=>{const s=sun(jd+t),v=(-sin(a)-sin(s.decl)*sin(lat))/(cos(s.decl)*cos(lat));if(v>1||v<-1)return NaN;return mid(t)+(ccw?-1:1)*acos(v)/15};
 const asr=(f,t)=>{const s=sun(jd+t);return ang(-acot(f+tan(Math.abs(lat-s.decl))),t,false)};
 let t={fajr:5/24,sr:6/24,dh:12/24,as:13/24,mg:18/24,is:18/24},o;
 for(let i=0;i<2;i++){o={fajr:ang(18,t.fajr,true),sr:ang(.833,t.sr,true),dh:mid(t.dh),as:asr(asrF,t.as),mg:ang(.833,t.mg,false),is:ang(18,t.is,false)};
  t={fajr:o.fajr/24,sr:o.sr/24,dh:o.dh/24,as:o.as/24,mg:o.mg/24,is:o.is/24}}
 return [o.fajr,o.sr,o.dh,o.as,o.mg,o.is].map(h=>{if(isNaN(h))return null;h=fix(h+tz-lon/15+.5/60,24);const H=Math.floor(h),M=Math.floor((h-H)*60);return String(H).padStart(2,'0')+':'+String(M).padStart(2,'0')})}
function tzOff(z,d){try{const f=new Intl.DateTimeFormat('en-US',{timeZone:z,hour12:false,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(d),o={};f.forEach(x=>{o[x.type]=+x.value});return (Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)-Math.floor(d.getTime()/1000)*1000)/3600000}catch(e){return 6}}
function today(z){const p=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),o={};p.forEach(x=>{o[x.type]=x.value});return{y:+o.year,m:+o.month,d:+o.day,str:o.day+'-'+o.month+'-'+o.year}}
window.AP90P={calc,tzOff,today};
async function load(){
 const box=document.getElementById('prayerTimesLocal');if(!box)return;
 const loc=(typeof getSelectedLocation==='function'?getSelectedLocation():null)||{lat:23.8103,lon:90.4125};
 const names=['ফজর','সূর্যোদয়','যোহর','আসর','মাগরিব','ইশা'],z=localStorage.getItem('family_timezone')||'Asia/Dhaka',td=today(z),fmt=typeof formatPrayerTime==='function'?formatPrayerTime:(x=>x);
 const acc=document.getElementById('clockAccuracy'),label=localStorage.getItem('family_zone_label')||(z==='Asia/Dhaka'?'ঢাকা • Asia/Dhaka':z);
 const show=(v,msg)=>{box.innerHTML=names.map((n,i)=>'<div class="pt"><b>'+n+'</b><small>'+(v[i]?fmt(v[i]):'--')+'</small></div>').join('');
  const sr=document.getElementById('sunriseTime'),is=document.getElementById('ishaTime');if(sr&&v[1])sr.textContent=fmt(v[1]);if(is&&v[5])is.textContent=fmt(v[5]);if(acc)acc.textContent=msg};
 const ck='p90_'+td.str+'_'+(+loc.lat).toFixed(2)+'_'+(+loc.lon).toFixed(2);
 let local;try{local=calc(td.y,td.m,td.d,+loc.lat,+loc.lon,tzOff(z,new Date()),1)}catch(e){local=['','','','','','']}
 let cached=null;try{cached=JSON.parse(localStorage.getItem(ck)||'null')}catch(e){}
 if(cached)show(cached,'● সংরক্ষিত • '+label);else show(local,'● ডিভাইসে হিসাব (ইন্টারনেট ছাড়া) • '+label);
 if(!navigator.onLine)return;
 try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);let r;
  try{r=await fetch('https://api.aladhan.com/v1/timings/'+td.str+'?latitude='+encodeURIComponent(loc.lat)+'&longitude='+encodeURIComponent(loc.lon)+'&method=1',{signal:c.signal})}finally{clearTimeout(to)}
  if(!r.ok)throw 0;const j=await r.json(),t=(j&&j.data&&j.data.timings)||{},v=[t.Fajr,t.Sunrise,t.Dhuhr,t.Asr,t.Maghrib,t.Isha].map(x=>x?String(x).slice(0,5):'');
  if(v.every(Boolean)){try{localStorage.setItem(ck,JSON.stringify(v))}catch(e){}show(v,'● লাইভ • '+label)}}catch(e){}}
window.loadPrayerTimes=load;
addEventListener('online',()=>{try{load()}catch(e){}});
})();
