/* Service Worker — Portal Ibirapuera Gardens (push + clique na notificação) */
self.addEventListener('install', (event) => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', (event) => {
  let p = {};
  if (event.data) { try { p = event.data.json(); } catch (e) { p = { body: event.data.text() }; } }
  const options = {
    body: p.body || 'Uma nova informação foi publicada.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { url: p.url || './#home' },
    // tag única por notificação: com a mesma tag o aparelho SUBSTITUI a anterior em silêncio
    tag: p.tag || ('ig-' + Date.now()),
    renotify: true
  };
  event.waitUntil(self.registration.showNotification(p.title || 'Portal Ibirapuera Gardens', options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL((event.notification.data && event.notification.data.url) || './#home', self.registration.scope).href;
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.startsWith(self.location.origin) && 'focus' in c) {
        await c.focus();
        try { if ('navigate' in c) await c.navigate(target); } catch (e) {}
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
