const name='ek-shell-v16',base=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(['./','manifest.webmanifest','192.png?v=castle-stars','512.png?v=castle-stars','touch.png?v=castle-stars','world.webp','party.webp','title.webp','fireflies.webp','greenvale.mp3','pick.mp3','forge.mp3','axe.mp3','win.mp3','news/']);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('ek-shell-')&&key!==name)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(base))return;
 const path=new URL(req.url).pathname;
 if(path.startsWith('/kingdoms/api/'))return;
 event.respondWith((async()=>{
 const cache=await caches.open(name);
 if(req.mode!=='navigate')return await cache.match(req)||fetch(req);
 try{
  const fresh=await fetch(req,{cache:'no-cache'});
  if(fresh.ok&&fresh.headers.get('content-type')?.includes('text/html')&&path==='/kingdoms/')await cache.put(base,fresh.clone());
  if(fresh.status<500)return fresh;
 }catch{}
 return await cache.match(path==='/kingdoms/news/'?base+'news/':base)||Response.error();
 })());
});
