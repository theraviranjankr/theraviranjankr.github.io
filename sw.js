/* Raviranjan Kumar — service worker.
   HTML and posts.txt/feed are network-first, so GitHub Pages updates and
   new journal entries show up promptly when online; the cache is only an
   offline fallback. Static assets use stale-while-revalidate.
   Cross-origin requests (giscus, share links, analytics-free embeds)
   are never intercepted. Bump VERSION to invalidate old caches. */
'use strict';

var VERSION = 'rk-pwa-v53';
var CORE_CACHE = VERSION;
var RUNTIME_CACHE = VERSION;

var CORE = [
  '/',
  '/index.html',
  '/blog.html','/photography.html','/photos.txt',
  '/projects.html',
  '/now.html','/notes.html','/german.html',
  '/subscribe.html', '/impressum.html', '/datenschutz.html', '/copyright.html',
  '/recommendations.html', '/recommendations.txt',
  '/post.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/header.css?v=20270102i',
  '/footer.css',
  '/light-mode.css',
  '/blog-media.css',
  '/header.js?v=20270102i',
  '/footer.js',
  '/cyber-bg.js',
  '/blog-media.js',
  '/blog-enhance.js',
  '/pwa.js',
  '/favicon.svg',
  '/favicon.ico',
  '/favicon-48x48.png',
  '/favicon-96x96.png',
  '/favicon-192x192.png',
  '/apple-touch-icon.png',
  '/icon-512.png',
  '/icon-maskable-192.png',
  '/icon-maskable-512.png',
  '/photo-250.webp',
  '/fonts/archivo.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CORE_CACHE).then(function (cache) {
      // Cache each file on its own so one missing file cannot block install.
      return Promise.all(CORE.map(function (url) {
        return  fetch(url,{cache:'reload'}).then(function(r){if(r.ok) return cache.put(url,r);}).catch(function () { /* optional */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CORE_CACHE && key !== RUNTIME_CACHE) return caches.delete(key);
      }));
    }).then(function () {
      if (self.registration.navigationPreload) {
        return self.registration.navigationPreload.enable().catch(function () {});
      }
    }).then(function () { return self.clients.claim(); })
  );
});

function putInCache(request, response) {
  if (!response || !response.ok) return response;
  var copy = response.clone();
  caches.open(RUNTIME_CACHE).then(function (cache) { cache.put(request, copy); });
  return response;
}

function networkFirst(event, fallbackUrl) {
  return fetch(event.request.url,{cache:'no-cache',credentials:'same-origin'}).then(function (response) {
    return putInCache(event.request, response);
  }).catch(function () {
    return caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      if (fallbackUrl) return caches.match(fallbackUrl);
      return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    });
  });
}

function staleWhileRevalidate(event) {
    return caches.match(event.request).then(function (cached) {
    var network = fetch(event.request).then(function (response) {
      return putInCache(event.request, response);
    }).catch(function () { return cached; });
    event.waitUntil(network); return cached || network;
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  // Never touch other origins: giscus, share intents, etc. stay live.
  if (url.origin !== self.location.origin) return;
  // Never cache the service worker or manifest check itself.
  if (url.pathname === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(event, '/offline.html'));
    return;
  }
  // Journal data and feeds: fresh first so new posts appear immediately.
  if (/\/(posts\.txt|photos\.txt|feed\.xml|sitemap\.xml)$/.test(url.pathname)) {
    event.respondWith(networkFirst(event));
    return;
  }
  // HTML fragments/pages fetched by scripts: fresh first too.
  if (request.destination === 'document' || request.destination==='script'||request.destination==='style'||/\.(html|css|js)$/.test(url.pathname)) {
    event.respondWith(networkFirst(event, '/offline.html'));
    return;
  }
  // CSS, JS, fonts, images: fast from cache, refreshed in background.
  if (['style', 'script', 'font', 'image'].indexOf(request.destination) !== -1 ||
      /\.(css|js|woff2?|png|jpe?g|webp|svg|ico)$/.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }
  event.respondWith(networkFirst(event));
});
