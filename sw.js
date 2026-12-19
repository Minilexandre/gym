// Change VERSION à chaque mise à jour de l'app pour forcer le rafraîchissement.
const VERSION = 'v19';
const CACHE = 'gym-' + VERSION;
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './img/apple-touch-icon.png',
  './img/biceps-curl.jpg',
  './img/chest-press.jpg',
  './img/crunch-poulie.jpg',
  './img/elevations-laterales.jpg',
  './img/fentes-smith.jpg',
  './img/hip-thrust.jpg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/incline-press.jpg',
  './img/lat-pulldown.jpg',
  './img/leg-curl.jpg',
  './img/leg-press.jpg',
  './img/low-row.jpg',
  './img/planche.jpg',
  './img/rameur.jpg',
  './img/releve-jambes.jpg',
  './img/shoulder-press.jpg',
  './img/squat-smith.jpg',
  './img/tapis.jpg',
  './img/rowing-1-bras.jpg',
  './img/souleve-roumain.jpg',
  './img/triceps-down.jpg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => /^(gym|muscu)-/.test(k) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réponse immédiate depuis le cache, mise à jour en arrière-plan si le réseau répond.
// Couvre aussi Google Fonts (mis en cache au premier lancement en ligne).
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Lecture des captures (Tesseract.js) : gardée dans un cache à part, qui survit aux mises à jour.
  if (new URL(req.url).hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open('ocr-v1').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
        return res;
      }).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    })
  );
});
