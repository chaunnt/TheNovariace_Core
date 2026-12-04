'use strict';

// The game preloader was removed (NV-CORE-001). This worker only cleans up browsers that
// registered the old preloader: it deletes its caches and unregisters itself. It has no fetch
// handler, so pages it still controls load from the network; it never forces a reload.
const LEGACY_PRELOAD_CACHE_PREFIX = 'zworld-preload-';

async function removeLegacyPreloadWorker() {
  const cacheNames = await caches.keys();
  await Promise.all(cacheNames.filter(name => name.startsWith(LEGACY_PRELOAD_CACHE_PREFIX)).map(name => caches.delete(name)));
  await self.registration.unregister();
}

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(removeLegacyPreloadWorker());
});
