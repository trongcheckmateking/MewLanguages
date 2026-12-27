const name = 'mew-pocket-v2';
const files = [
  '/pocket.html',
  '/pocket.css',
  '/pocket-practice.js',
  '/phrases.mjs',
  '/features/daily/part-five.mjs',
  '/aptis-cues.mjs',
  '/aptis-guides.mjs',
  '/key-data.mjs',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      const entries = await Promise.all(
        files.map(async (path) => {
          const r = await fetch(path, { cache: 'no-store', redirect: 'error' });
          const mime = r.headers.get('Content-Type') || '';
          if (
            !r.ok ||
            !mime.includes(
              path.endsWith('.html')
                ? 'text/html'
                : path.endsWith('.css')
                  ? 'text/css'
                  : 'javascript',
            )
          )
            throw Error('Unavailable asset');
          const body = await r.text();
          if (path.endsWith('.html') && !body.includes('/pocket-practice.js'))
            throw Error('Unexpected content');
          return [path, new Response(body, { headers: { 'Content-Type': mime } })];
        }),
      );
      await Promise.all(entries.map(([path, r]) => cache.put(path, r)));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(Promise.all([self.clients.claim(), caches.delete('mew-pocket-v1')])),
);
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || url.search) return;
  if (
    event.request.mode === 'navigate' &&
    (url.pathname === '/' || url.pathname === '/index.html')
  ) {
    event.respondWith(
      fetch(event.request).catch(
        async () => (await caches.match('/pocket.html', { cacheName: name })) || Response.error(),
      ),
    );
  } else if (files.includes(url.pathname)) {
    event.respondWith(
      fetch(event.request).catch(
        async () => (await caches.match(url.pathname, { cacheName: name })) || Response.error(),
      ),
    );
  }
});
