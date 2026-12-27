const name='peasant-v7'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','engine.js','play.js','manifest.webmanifest','192.png','512.png','touch.png','fireflies.webp','homes.webp','art.js'].map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(key=>key.startsWith('peasant-v')&&key!==name).map(key=>caches.delete(key)))
 await self.clients.claim()
})())
self.onfetch=e=>e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
