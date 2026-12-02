/* Lightweight Service Worker enabling Android PWA Install + Web Share Target */
const CACHE = 'momo-htms-v2';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  // Network-first so updates on GitHub Pages always show immediately
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
