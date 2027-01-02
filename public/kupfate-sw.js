/* Install support with no storage of any personal inputs, reports, orders,
   payment responses, API requests, or HTML. Only exact public icon URLs. */
const CACHE = 'kupfate-pwa-icons-v1';
const ICONS = new Set(['/kup-180.png','/kup-192.png','/kup-512.png']);
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('kupfate-pwa-icons-') && key !== CACHE) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin ||
      u.search || !ICONS.has(u.pathname) || r.destination !== 'image') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(r, {cache:'no-store'});
      if (fresh.ok && !fresh.redirected && fresh.headers.get('content-type')?.startsWith('image/')) {
        try { await cache.put(r, fresh.clone()); } catch {}
      }
      return fresh;
    } catch (err) {
      const icon = await cache.match(r);
      if (icon) return icon;
      throw err;
    }
  })());
});
