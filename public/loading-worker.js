'use strict';

const WORLD_WORKER_METADATA_CACHE = 'zworld-preload-metadata-v1';
const WORLD_WORKER_METADATA_URL = new URL('__active_world_cache__', self.registration.scope).href;
const WORLD_WORKER_GAME_URL = new URL('ZWorldAdventure/ZWorldAdventure.html', self.registration.scope).href;
const WORLD_WORKER_CACHE_ACTION = 'ACTIVATE_WORLD_CACHE';
const WORLD_WORKER_CACHE_PREFIX = 'zworld-preload-v1-';
const WORLD_WORKER_NETWORK_FILES = ['', 'index.html', 'loading.js', 'loading.css', 'loading-worker.js', 'asset-manifest.json'];

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

async function activateWorldAssets(event) {
  try {
    const cacheName = event.data.cacheName;
    if (typeof cacheName !== 'string' || !/^zworld-preload-v1-[a-f0-9]{64}$/.test(cacheName)) {
      throw new Error(WORLD_WORKER_CACHE_ACTION);
    }
    const cache = await caches.open(cacheName);
    if (!(await cache.match(WORLD_WORKER_GAME_URL))) {
      throw new Error(WORLD_WORKER_CACHE_ACTION);
    }
    const metadata = await caches.open(WORLD_WORKER_METADATA_CACHE);
    await metadata.put(WORLD_WORKER_METADATA_URL, new Response(cacheName));
    event.ports[0].postMessage({ ready: true });
    // Keep other tabs' in-progress releases intact. Clean up when only this window is open.
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (clients.length === 1) {
      const names = await caches.keys();
      await Promise.all(names.filter(name => name.startsWith(WORLD_WORKER_CACHE_PREFIX) && name !== cacheName).map(name => caches.delete(name)));
    }
  } catch (error) {
    event.ports[0].postMessage({ ready: false });
  }
}

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === WORLD_WORKER_CACHE_ACTION && event.ports[0]) {
    event.waitUntil(activateWorldAssets(event));
  }
});

async function serveWorldAsset(request) {
  try {
    const metadata = await caches.open(WORLD_WORKER_METADATA_CACHE);
    const active = await metadata.match(WORLD_WORKER_METADATA_URL);
    if (active) {
      const cache = await caches.open(await active.text());
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }
    }
  } catch (error) {
    // Storage may be evicted or disabled; normal network loading must still work.
  }
  return fetch(request);
}

self.addEventListener('fetch', function (event) {
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  const relativePath = url.pathname.slice(scope.pathname.length);
  // Loader resources always reach the server so a new deployment cannot get stuck on an old manifest.
  if (
    event.request.method === 'GET' &&
    url.origin === scope.origin &&
    url.pathname.startsWith(scope.pathname) &&
    !WORLD_WORKER_NETWORK_FILES.includes(relativePath) &&
    event.request.cache !== 'reload' &&
    event.request.cache !== 'no-store'
  ) {
    event.respondWith(serveWorldAsset(event.request));
  }
});