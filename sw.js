// Offline support: serve from cache, refresh in the background. Bump VERSION after editing files.
const VERSION = 'shred-v6';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'diet.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Network first (so updates show up straight away), cache if offline or the gym wifi takes >2.5 s.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    const slow = new Promise(res => setTimeout(() => res(hit), 2500));
    return Promise.race([net.catch(() => hit), slow]);
  }));
});
