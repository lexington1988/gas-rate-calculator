const CACHE_NAME = 'ppc-gas-rate-cache-v1.05';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './beep.mp3',
  './end-beep.mp3',
  './icon-192.png',
  './icon-512.png',
  './service_info_full.csv'
];

// Install: Cache all necessary files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

// Activate: Remove old app caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) =>
              name.startsWith('ppc-gas-rate-cache-') &&
              name !== CACHE_NAME
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: Network first, cache as offline fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (!event.request.url.startsWith(self.registration.scope)) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(event.request, {
          cache: 'no-cache'
        });

        if (response.ok) {
          await cache.put(
            event.request,
            response.clone()
          ).catch(() => {});
        }

        return response;
      } catch (error) {
        const cachedResponse = await cache.match(event.request);

        return cachedResponse || Response.error();
      }
    })()
  );
});
