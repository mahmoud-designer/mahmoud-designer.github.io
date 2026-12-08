/* Mahmoud Abo Taha portfolio - offline service worker.
   Bump CACHE_VERSION when any precached file changes so updates reach the device. */
const CACHE_VERSION = 'v2';
const CACHE = 'mahmoud-portfolio-' + CACHE_VERSION;
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./portrait.webp",
  "./work-239498891.webp",
  "./work-243460053.webp",
  "./work-249819739.webp",
  "./work-249849115.webp",
  "./work-249851469.webp",
  "./work-255585899.webp",
  "./work-256095921.webp",
  "./work-256926195.webp",
  "./work-258106175.webp",
  "./work-258108217.webp",
  "./work-258125089.webp",
  "./work-259413607.webp",
  "./fonts/bagel-latin-ext.woff2",
  "./fonts/bagel-latin.woff2",
  "./fonts/cairo-arabic.woff2",
  "./fonts/cairo-latin-ext.woff2",
  "./fonts/cairo-latin.woff2",
  "./fonts/grotesk-latin-ext.woff2",
  "./fonts/grotesk-latin.woff2",
  "./audio/001001.mp3",
  "./audio/002124.mp3",
  "./audio/002125.mp3",
  "./audio/002126.mp3",
  "./audio/002127.mp3",
  "./audio/002128.mp3",
  "./audio/002129.mp3",
  "./audio/002130.mp3",
  "./audio/002131.mp3",
  "./audio/002132.mp3",
  "./audio/002133.mp3",
  "./audio/002134.mp3"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
