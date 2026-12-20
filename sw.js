// Verhoog VERSION bij elke wijziging aan de app zelf (niet nodig voor plan.json).
const VERSION = 'workout-v12';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'drive-config.js', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2', 'fonts/inter.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/add1.png', 'icons/add2.png', 'icons/add3.png', 'icons/apple-touch.png', 'icons/logo-96.png',
  'plus2/', 'plus2/manifest.webmanifest', 'icons/plus2-192.png', 'icons/plus2-512.png', 'icons/plus2-maskable-512.png',
  'plank-core.js', 'plank/', 'plank/manifest.webmanifest', 'icons/plank-192.png', 'icons/plank-512.png', 'icons/plank-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // plan.json: altijd eerst het netwerk; de app bewaart zelf de laatste versie.
  if (url.pathname.endsWith('/plan.json')) return;
  // App-pagina (ook met ?add=2): netwerk eerst, anders uit de cache.
  if (e.request.mode === 'navigate') {
    const page = url.pathname.includes('/plus2/') ? 'plus2/' : url.pathname.includes('/plank/') ? 'plank/' : 'index.html';
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(ca => ca.put(page, c)); return r; })
      .catch(() => caches.match(page)));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
