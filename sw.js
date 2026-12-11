const CACHE = 'maro-v1';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if(url.includes('firebase') || url.includes('googleapis') || url.includes('firestore') || url.includes('firebasedatabase')) return;
  if(e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
    const copy = res.clone();
    if(res.status===200 && url.startsWith(self.location.origin)) caches.open(CACHE).then(c=>c.put(e.request, copy));
    return res;
  }).catch(()=>caches.match('./index.html'))));
});