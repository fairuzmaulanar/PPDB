/* Service Worker — aset statis cache-first (instan & offline), API Apps Script SELALU ke jaringan. */
const VERSI = 'nc-hub-v1.2.0';
const ASET = ['./', './index.html', './admin.html', './manifest.json', './css/base.css?v=1.2.0', './css/public.css?v=1.2.0', './css/admin.css?v=1.2.0',
  './js/config.js?v=1.2.0', './js/icons.js?v=1.2.0', './js/tema-awal.js?v=1.2.0', './js/core.js?v=1.2.0', './js/public.js?v=1.2.0', './js/admin.js?v=1.2.0', './js/admin-modul.js?v=1.2.0', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).catch(() => { })); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  // Data dinamis & login: jangan pernah dari cache
  if (/script\.google(usercontent)?\.com|accounts\.google\.com|googleapis\.com\/oauth|drive\.google\.com|maps\.google/.test(url.host + url.pathname)) return;
  // config.js: jaringan dulu agar perubahan GAS_URL langsung terpakai
  if (url.pathname.endsWith('/js/config.js')) { e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSI).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }))); return; }
  // Font Google: stale-while-revalidate
  if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.open(VERSI).then(c => c.match(req).then(hit => { const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // Navigasi halaman: jaringan dulu, cadangan cache (offline)
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match(url.pathname.endsWith('admin.html') ? './admin.html' : './index.html'))); return; }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSI).then(x => x.put(req, c)); } return r; })));
});
