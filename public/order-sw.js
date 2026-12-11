const ORDER_CACHE = 'medical-line-order-v1'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(ORDER_CACHE).then((cache) => cache.add('/order').catch(() => undefined)),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('medical-line-order-') && key !== ORDER_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith('/order')) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(ORDER_CACHE).then((cache) => cache.put(event.request, copy))
        }
        return response
      })
      .catch(async () => (await caches.match(event.request)) || (await caches.match('/order'))),
  )
})
