/* Service worker for the brand web app. It caches only this app's own files.
 * API calls go to another origin and are never touched, so balances, chats
 * and campaigns are always live. */
const CACHE = 'shoutout-app-v1';
const SHELL = '/app/';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('shoutout-app-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(SHELL)) return;

  // The page itself: newest version first, saved copy only when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      // no-cache: always ask the server, so a new release shows on the next visit.
      fetch(SHELL, { cache: 'no-cache' })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(SHELL, copy)));
          }
          return response;
        })
        .catch(() => caches.match(SHELL)),
    );
    return;
  }

  // Code, fonts and images carry a hash in their name, so a saved copy never goes stale.
  if (url.pathname.startsWith('/app/_expo/') || url.pathname.startsWith('/app/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (saved) =>
          saved ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
            }
            return response;
          }),
      ),
    );
  }
});

/* Deal alerts. The server sends { title, body, data }; data says what to open. */
self.addEventListener('push', (event) => {
  const { title, body, data } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body, data, icon: '/app/icons/icon-192.png' }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const app = windows.find((client) => new URL(client.url).pathname.startsWith(SHELL));
      if (app) {
        app.postMessage({ openTarget: data });
        return app.focus();
      }
      const params = new URLSearchParams();
      if (data.type) params.set('open', data.type);
      for (const key of ['campaignId', 'responseId', 'conversationId']) if (data[key]) params.set(key, data[key]);
      return self.clients.openWindow(`${SHELL}?${params}`);
    }),
  );
});
