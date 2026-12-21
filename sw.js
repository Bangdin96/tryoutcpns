/**
 * TRY OUT CPNS 2026 - Offline Service Worker
 * Menggunakan relative paths agar kompatibel penuh dengan root domain maupun
 * subfolder GitHub Pages (misalnya https://username.github.io/try-out-cpns/).
 */
'use strict';

const CACHE_NAME = 'tryout-cpns-2026-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/style.css',
  './assets/css/home.css',
  './assets/css/exam.css',
  './assets/css/result.css',
  './assets/css/responsive.css',
  './assets/js/config.js',
  './assets/js/storage.js',
  './assets/js/validation.js',
  './assets/js/question-loader.js',
  './assets/js/scoring.js',
  './assets/js/timer.js',
  './assets/js/navigation.js',
  './assets/js/exam.js',
  './assets/js/result.js',
  './assets/js/review.js',
  './assets/js/statistics.js',
  './assets/js/history.js',
  './assets/js/router.js',
  './assets/js/app.js',
  './assets/icons/logo.svg',
  './assets/images/favicon.svg',
  './assets/images/hero-cat-illustration.svg',
  './assets/data/paket-01.json',
  './assets/data/paket-02.json',
  './assets/data/paket-03.json',
  './assets/data/paket-04.json',
  './assets/data/paket-05.json',
  './assets/data/paket-06.json',
  './assets/data/paket-07.json',
  './assets/data/paket-08.json',
  './assets/data/paket-09.json',
  './assets/data/paket-10.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.allSettled(
        CORE_ASSETS.map(function (assetUrl) {
          return cache.add(assetUrl);
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first dengan fallback cache untuk seluruh aset (HTML/CSS/JS/JSON/SVG)
  // agar pembaruan aplikasi langsung tampil saat online namun tetap berjalan penuh saat offline.
  event.respondWith(
    fetch(event.request)
      .then(function (networkRes) {
        if (networkRes && networkRes.ok) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
        }
        return networkRes;
      })
      .catch(function () {
        return caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
