// Service worker: lets the portal be installed as an app and open offline with the last page.
// Data (forecasts, nowcasts, map tiles) always comes from the network, never from a cache.
const CACHE = 'wrf-shell-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // Only the page itself: network first, so a new version shows at once; cached copy when offline
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put('./index.html', copy));
    return r;
  }).catch(() => caches.match('./index.html')));
});
