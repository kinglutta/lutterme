/**
 * LUTTERME service worker (Phase 10 hardening).
 *
 * Strategy:
 * - Navigations: network-first so readers always get the latest shell, with an
 *   offline fallback when the network is unavailable.
 * - Same-origin assets: stale-while-revalidate so hashed bundles stay fast.
 * - Push: render breaking-news notifications sent by the backend.
 */

const CACHE_VERSION = 'lutterme-v5';
const OFFLINE_FALLBACK = '/lutterme/';
const CORE_ASSETS = [
  OFFLINE_FALLBACK,
  '/lutterme/manifest.webmanifest',
  '/lutterme/sitemap.xml',
  '/lutterme/assets/icon-192.png',
  '/lutterme/assets/icon-512.png',
  '/lutterme/assets/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then(cache => cache.addAll(CORE_ASSETS))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const isNavigationRequest = request =>
  request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');

const networkFirst = async request => {
  try {
    // Bypass the HTTP cache for navigations so a new deployment cannot serve
    // an old index.html that points at hashed assets which no longer exist.
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) {
      const cache = await caches.open(CACHE_VERSION);
      cache.put(request, response.clone());
    }
    return response;
  } catch (_error) {
    const cached = await caches.match(request);
    return cached || (await caches.match(OFFLINE_FALLBACK));
  }
};

const staleWhileRevalidate = async request => {
  const cached = await caches.match(request);
  const network = fetch(request)
    .then(async response => {
      if (response && response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => undefined);

  return cached || (await network) || Response.error();
};

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(isNavigationRequest(event.request) ? networkFirst(event.request) : staleWhileRevalidate(event.request));
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

const parsePushPayload = data => {
  if (!data) return {};
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    return parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  } catch (_error) {
    return { body: String(data) };
  }
};

self.addEventListener('push', event => {
  let payload = {};
  if (event.data) {
    try {
      payload = parsePushPayload(event.data.json());
    } catch (_error) {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title || 'LUTTERME breaking news';
  const options = {
    body: payload.body || 'Open LUTTERME for the latest verified update.',
    icon: '/lutterme/assets/icon-192.png',
    badge: '/lutterme/assets/icon-192.png',
    data: { url: payload.url || OFFLINE_FALLBACK },
    tag: payload.tag || 'lutterme-breaking',
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || OFFLINE_FALLBACK;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
