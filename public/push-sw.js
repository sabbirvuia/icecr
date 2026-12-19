/*
 * Push-alert handlers for the ICECR service worker.
 *
 * This file is NOT registered on its own. vite.config.js adds it to the generated
 * service worker with `workbox.importScripts: ['push-sw.js']`, so it runs inside
 * the same worker that already makes the app installable.
 *
 * The server (api/push.js) sends JSON: { title, body, url, tag }.
 */

self.addEventListener('push', event => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data ? event.data.text() : '' }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'ICECR', {
      body: data.body || '',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: data.tag || 'icecr',          // same tag = replaces the earlier notification
      data: { url: data.url || '/notifications' },
    }),
  )
})

// Tapping the notification: focus the open app and go to the page, or open the app.
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const win of windows) {
      if (new URL(win.url).origin !== self.location.origin) continue
      await win.focus()
      try { await win.navigate(target) } catch { /* not controlled yet: focusing is enough */ }
      return
    }
    await self.clients.openWindow(target)
  })())
})
