'use strict';

const WORLD_LOADER_BASE_URL = new URL('./', document.currentScript.src);
const WORLD_LOADER_GAME_URL = new URL('ZWorldAdventure/ZWorldAdventure.html', WORLD_LOADER_BASE_URL);
const WORLD_LOADER_CACHE_PREFIX = 'zworld-preload-v1-';
const WORLD_LOADER_CONCURRENT_DOWNLOADS = 4;
const WORLD_LOADER_TIMEOUT_MILLISECONDS = 90000;
const WORLD_LOADER_STATUS_ELEMENT = document.getElementById('loading-status');
const WORLD_LOADER_DETAIL_ELEMENT = document.getElementById('loading-detail');
const WORLD_LOADER_RETRY_ELEMENT = document.getElementById('loading-retry');
const WORLD_LOADER_ENTER_ELEMENT = document.getElementById('loading-enter');
const WORLD_LOADER_PERCENT_ELEMENT = document.getElementById('loading-percent');
const WORLD_LOADER_PROGRESS_ELEMENT = document.getElementById('loading-progress');
const WORLD_LOADER_ERROR_MESSAGE = 'Không thể tải đầy đủ tài nguyên. Kiểm tra kết nối hoặc dung lượng bộ nhớ rồi thử lại.';
let worldLoaderRunning = false;

async function fetchWorldResource(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WORLD_LOADER_TIMEOUT_MILLISECONDS);
  try {
    const response = await fetch(url, { cache: 'reload', credentials: 'same-origin', signal: controller.signal });
    if (!response.ok || response.redirected) {
      throw new Error(`${response.status}: ${url}`);
    }
    // A file counts as complete only after its full response body has arrived.
    await response.clone().blob();
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

function updateWorldProgress(completed, total, completedBytes, totalBytes) {
  const percent = total ? Math.floor((completed / total) * 100) : 100;
  WORLD_LOADER_PROGRESS_ELEMENT.value = percent;
  WORLD_LOADER_PROGRESS_ELEMENT.textContent = `${percent}%`;
  WORLD_LOADER_PERCENT_ELEMENT.textContent = `${percent}%`;
  WORLD_LOADER_DETAIL_ELEMENT.textContent = `${completed} / ${total} tệp đã sẵn sàng · ${(completedBytes / 1048576).toFixed(2)} / ${(totalBytes / 1048576).toFixed(2)} MB`;
}

async function prepareWorldWorker() {
  if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
    throw new Error('Tải trước có bảo đảm cache cần HTTPS (hoặc localhost) và trình duyệt hỗ trợ Service Worker.');
  }
  await navigator.serviceWorker.register(new URL('loading-worker.js', WORLD_LOADER_BASE_URL), {
    scope: WORLD_LOADER_BASE_URL.pathname,
    updateViaCache: 'none',
  });
  await new Promise(function (resolve, reject) {
    const timeout = setTimeout(() => reject(new Error(WORLD_LOADER_ERROR_MESSAGE)), WORLD_LOADER_TIMEOUT_MILLISECONDS);
    navigator.serviceWorker.ready.then(function () {
      clearTimeout(timeout);
      resolve();
    }, reject);
  });
  if (!navigator.serviceWorker.controller) {
    await new Promise(function (resolve, reject) {
      const timeout = setTimeout(function () {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        reject(new Error(WORLD_LOADER_ERROR_MESSAGE));
      }, WORLD_LOADER_TIMEOUT_MILLISECONDS);
      function onControllerChange() {
        if (navigator.serviceWorker.controller) {
          clearTimeout(timeout);
          navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
          resolve();
        }
      }
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      onControllerChange();
    });
  }
}

async function activateWorldCache(cacheName) {
  await new Promise(function (resolve, reject) {
    const channel = new MessageChannel();
    const timeout = setTimeout(function () {
      channel.port1.close();
      reject(new Error(WORLD_LOADER_ERROR_MESSAGE));
    }, WORLD_LOADER_TIMEOUT_MILLISECONDS);
    channel.port1.onmessage = function (event) {
      clearTimeout(timeout);
      channel.port1.close();
      if (event.data.ready) {
        resolve();
      } else {
        reject(new Error(WORLD_LOADER_ERROR_MESSAGE));
      }
    };
    navigator.serviceWorker.controller.postMessage({ type: 'ACTIVATE_WORLD_CACHE', cacheName: cacheName }, [channel.port2]);
  });
}

async function startWorldLoading() {
  if (worldLoaderRunning) {
    return;
  }
  worldLoaderRunning = true;
  WORLD_LOADER_RETRY_ELEMENT.hidden = true;
  WORLD_LOADER_ENTER_ELEMENT.hidden = true;
  WORLD_LOADER_STATUS_ELEMENT.textContent = 'Đang khám phá tài nguyên thế giới…';
  try {
    WORLD_LOADER_DETAIL_ELEMENT.textContent = 'Đang khởi tạo bộ nhớ đệm an toàn cho trò chơi…';
    await prepareWorldWorker();
    const response = await fetchWorldResource(new URL('asset-manifest.json', WORLD_LOADER_BASE_URL));
    const manifest = await response.json();
    const cacheName = `${WORLD_LOADER_CACHE_PREFIX}${manifest.version}`;
    const cache = await caches.open(cacheName);
    let nextIndex = 0;
    let completed = 0;
    let completedBytes = 0;
    let downloadFailed = false;
    updateWorldProgress(0, manifest.assets.length, 0, manifest.totalBytes);
    WORLD_LOADER_STATUS_ELEMENT.textContent = 'Đang tải và lưu tài nguyên trò chơi…';
    async function downloadNextAsset() {
      while (nextIndex < manifest.assets.length && !downloadFailed) {
        const asset = manifest.assets[nextIndex++];
        const url = new URL(asset.path, WORLD_LOADER_BASE_URL);
        try {
          const cached = await cache.match(url);
          if (!cached) {
            const resource = await fetchWorldResource(url);
            await cache.put(url, resource);
          }
          completed += 1;
          completedBytes += asset.size;
          updateWorldProgress(completed, manifest.assets.length, completedBytes, manifest.totalBytes);
        } catch (error) {
          downloadFailed = true;
          throw error;
        }
      }
    }
    const results = await Promise.allSettled(Array.from({ length: WORLD_LOADER_CONCURRENT_DOWNLOADS }, () => downloadNextAsset()));
    if (results.some(result => result.status === 'rejected')) {
      throw new Error(WORLD_LOADER_ERROR_MESSAGE);
    }
    await activateWorldCache(cacheName);
    WORLD_LOADER_STATUS_ELEMENT.textContent = 'Thế giới đã sẵn sàng. Đang vào game…';
    window.location.replace(WORLD_LOADER_GAME_URL.href);
  } catch (error) {
    WORLD_LOADER_STATUS_ELEMENT.textContent = 'Chưa thể hoàn tất tải trước';
    WORLD_LOADER_DETAIL_ELEMENT.textContent = error.message || WORLD_LOADER_ERROR_MESSAGE;
    WORLD_LOADER_RETRY_ELEMENT.hidden = false;
    WORLD_LOADER_ENTER_ELEMENT.hidden = false;
  } finally {
    worldLoaderRunning = false;
  }
}

WORLD_LOADER_RETRY_ELEMENT.addEventListener('click', startWorldLoading);
startWorldLoading();