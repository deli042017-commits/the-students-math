// Ubah versi cache setiap kali isi paket diperbarui.
const prefix = 'the-students:' + self.registration.scope + ':';
const cacheName = prefix + 'v3.1';
const files = ['index.html', 'manifest.webmanifest', 'algo-192.png', 'algo-512.png'];
const urls = files.map(file => new URL(file, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' && (url.origin + url.pathname === self.registration.scope || url.origin + url.pathname === urls[0]);
  if (!isHome && !urls.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isHome ? urls[0] : url.href) || fetch(event.request);
  })());
});
