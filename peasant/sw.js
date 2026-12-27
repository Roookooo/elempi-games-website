const name='peasant-v1'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','engine.js','play.js','manifest.webmanifest','192.png','512.png','touch.png','fireflies.webp','hills.svg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
