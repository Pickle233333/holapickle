const prefix='holapickle:'+self.registration.scope+':',id=prefix+'efae48cb326f5b';
const files=['./','./index.html','./icon-192.png','./icon-512.png','./manifest.webmanifest'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(id).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==id)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!files.includes(req.url.split('?')[0]))return;
 event.respondWith((async()=>{
  const cache=await caches.open(id);
  if(req.url.endsWith('/es-v3.js')){const hit=await cache.match(req);if(hit)return hit}
  try{const r=await fetch(req,{cache:'no-cache'});if(r.ok){await cache.put(req.url.split('?')[0],r.clone());return r}return (await cache.match(req,{ignoreSearch:true}))||r}
  catch{return (await cache.match(req,{ignoreSearch:true}))||Response.error()}
 })());
});