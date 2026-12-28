const CACHE='duka-v1'; // change this name after every update
const FILES=['./','index.html','styles.css','app.js','manifest.json','icons/192.png','icons/512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>
  Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(
  caches.match(e.request).then(hit=>hit||fetch(e.request))));
