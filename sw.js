const CACHE='amader-poribar-v91-0';
const SHELL=['./','./index.html','./supabase-config.js','./family-extras.js','./ui68.css','./ui68.js','./ui69.css','./ui69.js','./ui70.css','./ui70.js','./alarm71.css','./alarm72.css','./alarm72.js','./manifest.webmanifest','./update.json','./icon-192.png','./icon-512.png','./ui75-mobile.css','./ui75-mobile.js','./neon76.css','./neon76.js','./neon77.css','./neon77.js','./ui81.css','./ui81.js','./ui82-theme.css','./ui82-theme.js','./health83.css','./health83.js','./work85.css','./work85.js','./life86.css','./life86.js','./age86.css','./age86.js','./premium88.css','./premium88.js','./motion89.js','./backup89.js','./dash90.css','./pro90.js','./backnav90.js','./money90.js','./prayer90.js','./healthguide90.js','./navbar90.js','./v91-features.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{await cache.put('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',await fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',{mode:'no-cors'}))}catch(_){}
  await Promise.all(SHELL.map(async path=>{
    try { const response=await fetch(path,{cache:'reload'}); if(response.ok) await cache.put(path,response); }
    catch(_) {}
  }));
  await self.skipWaiting();
})()));
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('amader-poribar-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.hostname==='cdn.jsdelivr.net'){event.respondWith((async()=>{try{const r=await fetch(event.request);const c=await caches.open(CACHE);c.put(event.request,r.clone()).catch(()=>{});return r}catch(_){return (await caches.match(event.request))||(await caches.match('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'))||Response.error()}})());return}
  if(url.origin!==self.location.origin)return;
  const critical=url.pathname.endsWith('/update.json')||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/sw.js')||url.pathname.endsWith('/manifest.webmanifest');
  if(critical){
    event.respondWith((async()=>{
      try { const response=await fetch(event.request,{cache:'no-store'}); if(response.ok){const cache=await caches.open(CACHE);cache.put(event.request,response.clone()).catch(()=>{});} return response; }
      catch(_) { return (await caches.match(event.request))||(await caches.match('./index.html')); }
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const r=await Promise.race([fetch(event.request,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),4000))]);
      if(r&&r.ok)cache.put(event.request,r.clone()).catch(()=>{});
      return r;
    }catch(_){
      return (await caches.match(event.request,{ignoreSearch:true}))||(await caches.match('./index.html'));
    }
  })());
});
