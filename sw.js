/**
 * Seoudi Fleet Maps Enterprise — Audited Service Worker
 * - Scoped cache prefix (seoudi-fleet-) so other apps' caches are NEVER deleted.
 * - Never caches third-party map tiles or sensitive API credentials.
 * - Provides dedicated ./offline.html fallback for offline navigation.
 */

const CACHE_PREFIX = 'seoudi-fleet-';
const CACHE_NAME = 'seoudi-fleet-enterprise-v4';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './offline.html',
  './icon-192.png',
  './icon-512.png',
  './src/enterprise-bootstrap.js',
  './src/core/state-manager.js',
  './src/core/filter-engine.js',
  './src/core/route-cache.js',
  './src/core/routing-engine.js',
  './src/core/api-gateway.js',
  './src/core/sync-manager.js',
  './src/core/tracking-engine.js',
  './src/core/master-data-engine.js',
  './src/core/fuel-cost-engine.js',
  './src/core/notifications-engine.js',
  './src/core/diagnostics-engine.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  // Never intercept or cache third-party map tiles or external APIs
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first for HTML navigation with offline.html fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const cl = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, cl)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((m) => m || caches.match('./offline.html')))
    );
    return;
  }

  // Cache-first for static app shell & modules
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.ok) {
          const cl = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, cl)).catch(() => {});
        }
        return res;
      });
    })
  );
});
