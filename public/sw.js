// Pehle network (taaki purana page na dikhe), net na ho to saved copy.
const CACHE = 'kx-v2';
const CORE = ['/', '/tools', '/games', '/guides', '/chrome.css', '/header.js', '/favicon.svg', '/search-index.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? url.pathname : e.request;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy))); }
      return res;
    }).catch(async () => (await caches.match(key)) || (e.request.mode === 'navigate' ? await caches.match('/') : null) || Response.error())
  );
});
// Page ne jo files pehle hi load kar li thi (worker se pehle), unhe bhi saved rakho.
self.addEventListener('message', (e) => {
  if (e.data?.save) e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(e.data.save.map((u) => c.add(u)))));
});
