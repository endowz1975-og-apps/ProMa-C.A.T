// Offline support: the app files are cached on install. Requests go to the network first so an
// updated version is picked up at once; when the network is unavailable the cached copy is used.
const CACHE = 'tejun-note-v1'
const FILES = ['./', 'index.html', 'style.css', 'nyar.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('tejun-note-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    try {
      const res = await fetch(req)
      // The page is stored under one key, whatever its query string.
      if (res.ok) cache.put(req.mode === 'navigate' ? './' : req, res.clone())
      return res
    } catch (err) {
      const hit = req.mode === 'navigate'
        ? await cache.match('./')
        : await cache.match(req, { ignoreSearch: true })
      if (hit) return hit
      throw err
    }
  })())
})
