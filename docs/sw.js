const VERSION='0.4.12';
const PREFIX='sitra:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const ROOT=new URL('./',self.registration.scope);
const CORE=['./','index.html','style.css','pwa.js','config.js','boot.js','app.js','updates.js','enhancements.js','calculin.js','patch.js','release.json','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable.png'];
const VENDORS=['sweetalert2.all.min.js','supabase.min.js','xlsx.full.min.js','jspdf.umd.min.js','jspdf.plugin.autotable.min.js'];
const CDNS=['https://cdn.jsdelivr.net/npm/sweetalert2@11.17.2/dist/sweetalert2.all.min.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.3/dist/jspdf.plugin.autotable.min.js'];
const abs=p=>new URL(p,ROOT).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(abs));
 let vendorLocal=false;try{vendorLocal=(await (await cache.match(abs('release.json'))).json()).vendorLocal===true}catch{}
 await Promise.all(VENDORS.map(async(f,i)=>{if(vendorLocal){try{await cache.add(abs('vendor/'+f));return}catch{}}try{await cache.add(CDNS[i])}catch{}}));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||req.headers.has('Authorization'))return;
 // Publication confirmation must read the live manifest, not the old PWA bundle.
 if(u.origin===ROOT.origin&&u.pathname===new URL('release.json',ROOT).pathname&&u.searchParams.has('sitraPublication'))return;

 // Never cache Supabase/API requests, credentials, external photos or arbitrary files.
 const local=u.origin===ROOT.origin&&u.pathname.startsWith(ROOT.pathname);
 const allowed=local&&(CORE.some(p=>abs(p)===u.origin+u.pathname)||VENDORS.some(p=>abs('vendor/'+p)===u.origin+u.pathname));
 if(!(allowed||CDNS.includes(u.href)||(local&&req.mode==='navigate')))return;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   if(req.mode==='navigate'){
     // Keep the complete release consistent; browser worker update = new release.
     const cached=await cache.match(abs('index.html'));
     return cached||fetch(req);
   }
   const key=local?u.origin+u.pathname:u.href;
   const cached=await cache.match(key);
   if(cached)return cached;
   try{let r=await fetch(req);if(r.ok)await cache.put(key,r.clone());return r}catch{return new Response('Offline',{status:503,statusText:'Offline'})}
 })());
});

