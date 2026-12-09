/* Mahmoud Abo Taha portfolio - offline service worker.
   Bump CACHE_VERSION when any precached file changes. Bump AUDIO_VERSION too
   when the recitation files change, so a stale audio entry can never match. */
const CACHE_VERSION = 'v11';
const AUDIO_VERSION = '?v=5';
const CACHE = 'mahmoud-portfolio-' + CACHE_VERSION;

const AUDIO = [
  '001001', '002124', '002125', '002126', '002127', '002128',
  '002129', '002130', '002131', '002132', '002133', '002134'
];

const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './portrait.webp',
  './work-239498891.webp',
  './work-243460053.webp',
  './work-249819739.webp',
  './work-249849115.webp',
  './work-249851469.webp',
  './work-255585899.webp',
  './work-256095921.webp',
  './work-256926195.webp',
  './work-258106175.webp',
  './work-258108217.webp',
  './work-258125089.webp',
  './work-259687065.webp',
  './work-259680977.webp',
  './work-259655681.webp',
  './work-259655921.webp',
  './work-259413607.webp',
  './work-237692973.webp',
  './work-237256701.webp',
  './work-236696975.webp',
  './work-236682847.webp',
  './work-236558881.webp',
  './work-236557829.webp',
  './work-236561121.webp',
  './work-236559305.webp',
  './work-236815079.webp',
  './work-236560785.webp',
  './work-236559723.webp',
  './work-236560269.webp',
  './work-236814623.webp',
  './work-236814751.webp',
  './work-236814437.webp',
  './work-236559925.webp',
  './work-233953439.webp',
  './work-236560495.webp',
  './work-233952593.webp',
  './fonts/bagel-latin-ext.woff2',
  './fonts/bagel-latin.woff2',
  './fonts/cairo-arabic.woff2',
  './fonts/cairo-latin-ext.woff2',
  './fonts/cairo-latin.woff2',
  './fonts/grotesk-latin-ext.woff2',
  './fonts/grotesk-latin.woff2'
].concat(AUDIO.map(function (f) { return './audio/' + f + '.mp3' + AUDIO_VERSION; }));

/* Take over as soon as the new version is ready, instead of waiting for
   every open tab to close. */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* cache: 'reload' bypasses the browser's HTTP cache, so a new version
         can never precache stale bytes from an older deploy */
      return Promise.all(ASSETS.map(function (url) {
        return fetch(new Request(url, { cache: 'reload' })).then(function (res) {
          if (!res || (res.status !== 200 && res.type !== 'opaque')) throw new Error('precache failed: ' + url);
          return cache.put(url, res);
        });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

/* Drop every older cache (the old recitation lived in those) and start
   serving this tab immediately. */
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
  /* reset.html must always come from the network: it exists to wipe a stuck
     device, so it is never precached, never cached and never served from cache. */
  const path = new URL(req.url).pathname;
  if (path === '/reset.html' || path.slice(-11) === '/reset.html') {
    event.respondWith(fetch(new Request(req, { cache: 'no-store' })));
    return;
  }
  /* Pages: always try the network first so a deploy shows up on the next
     visit, and fall back to the cached page when offline. */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
      })
    );
    return;
  }
  event.respondWith(
    /* no ignoreSearch: the versioned audio URLs must match exactly */
    caches.match(req).then(function (hit) {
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
