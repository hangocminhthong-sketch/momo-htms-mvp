/* Service Worker: Real Android PWA Install + Web Share Target (F1) + Real OS Push Notifications (F3) */
const CACHE = 'momo-htms-dealsafe-v3';
const CORE_ASSETS = ['./', './index.html', './styles.css', './app.js', './manifest.json', './icon-512.png', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SHOW_NOTIFICATION' && self.registration && self.registration.showNotification) {
    event.waitUntil(
      self.registration.showNotification(msg.title || 'MoMo HTMS Deal-Safe', {
        body: msg.body || '',
        icon: './icon-512.png',
        badge: './icon-512.png',
        tag: msg.tag || 'momo-htms-notif',
        renotify: true,
        vibrate: [120, 60, 120],
        data: { orderId: msg.orderId || null, url: msg.url || './index.html' },
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const targetUrl = data.orderId ? `./index.html?open_order=${encodeURIComponent(data.orderId)}` : (data.url || './index.html');

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          if (data.orderId) client.postMessage({ type: 'OPEN_ORDER', orderId: data.orderId });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
