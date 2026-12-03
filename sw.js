const CACHE_NAME = 'seoudi-fleet-v10';
const ASSETS = ['./', './index.html', './manifest.json'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {})); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { if (r && r.status === 200 && e.request.url.startsWith(self.location.origin)) { const cl = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, cl)).catch(() => {}); } return r; }).catch(() => caches.match(e.request)));
});
