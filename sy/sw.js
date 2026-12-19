/* styn service worker — web push only, no caching (app must never go stale) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { /* plain-text payload */ }
  const title = data.title || 'styn';
  const options = {
    body: data.body || 'a new sticker is waiting',
    tag: 'styn-sticker',
    renotify: true,
    data: { url: data.url || '/sy/' }
  };
  // iOS revokes permission if a push shows no notification: always show one.
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/sy/';
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const win of wins) {
      if (new URL(win.url).pathname.startsWith('/sy/') && 'focus' in win) return win.focus();
    }
    return self.clients.openWindow(url);
  })());
});
