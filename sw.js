// Verhoog VERSION bij elke release, ook bij wijzigingen in fonts of lib.
const VERSION = '38';
const PREFIX = 'tafel-offline-';
const CACHE = PREFIX + VERSION;
const ASSETS = [
  './', './index.html', './manifest.json',
  './fonts/BagelFatOne-Regular.woff2', './fonts/Pretendard-Regular.woff2',
  './fonts/OFL-BagelFatOne.txt', './fonts/OFL-Pretendard.txt',
  './fonts/Inter-latin.woff2', './fonts/SpaceGrotesk-latin.woff2',
  './fonts/OFL-Inter.txt', './fonts/OFL-SpaceGrotesk.txt',
  './lib/jsQR.js', './lib/jsQR-LICENSE',
  './lib/qrcode.js', './lib/qrcode-generator-LICENSE',
  './icons/icon-192.png', './icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(asset => new Request(asset, {cache: 'reload'})))));
  // Een update blijft wachten op de knop in de app.
});
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const base = new URL(self.registration.scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  // Geen netwerkfallback: alleen de vooraf geïnstalleerde appbestanden.
  event.respondWith((async () => {
    if (event.request.method !== 'GET') return Response.error();
    const cache = await caches.open(CACHE);
    const isApp = event.request.mode === 'navigate' &&
      (url.pathname === base.pathname || url.pathname === base.pathname + 'index.html');
    return await cache.match(isApp ? new URL('index.html', base).href : event.request,
      {ignoreSearch: true}) || new Response('Offline: bestand niet beschikbaar', {status: 404});
  })());
});
