// კინობაზა — service worker: სწრაფი ჩატვირთვა და ოფლაინ რეჟიმი
const VERSION = 'kb-v1';
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const IMAGES = `${VERSION}-images`;
const OFFLINE = '/offline';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(STATIC).then(c => c.addAll([OFFLINE, '/icon-192.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function cacheFirst(request, name, max) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    cache.put(request, res.clone());
    if (max) trim(name, max);
  }
  return res;
}

async function networkFirst(request) {
  try {
    const res = await fetch(request);
    if (res.ok) {
      const cache = await caches.open(PAGES);
      cache.put(request, res.clone());
      trim(PAGES, 60);
    }
    return res;
  } catch {
    return (await caches.match(request)) || (await caches.match(OFFLINE));
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/admin')) return;

  if (url.pathname.startsWith('/_next/static/') || /\.(png|woff2?|ico|svg)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(req, STATIC));
  } else if (url.pathname.startsWith('/_next/image')) {
    event.respondWith(cacheFirst(req, IMAGES, 300));
  } else if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req));
  }
});
