/* Offline support. After changing any file, raise VERSION.
   This only replaces cached app files. It never touches saved habits. */
const VERSION = 'v1';
const CACHE = 'smallsteps-' + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'store.js', 'logic.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  ...['outfit', 'inter'].flatMap(f => [400, 500, 600, 700].map(w => `fonts/${f}-latin-${w}-normal.woff2`))];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('smallsteps-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { if (e.request.mode === 'navigate') return c.match('index.html'); throw err; }
  }));
});
