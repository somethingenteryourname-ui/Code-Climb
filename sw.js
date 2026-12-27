/* Keeps a copy of the app on the phone so it opens without internet.
   With internet it always gets the newest files first, so updates show up by themselves. */
const CACHE = 'code-climb-v3';
const FILES = ['./', 'app.js', 'bank.js', 'makers.js', 'lessons.js', 'traces.js', 'scene.js', 'city.js', 'games.js', 'style.css', 'manifest.webmanifest', 'fonts/rubik-latin-wght-normal.woff2',
  'fonts/jetbrains-mono-latin-wght-normal.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('code-climb-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const saved = () => caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
  const online = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) { const c = await caches.open(CACHE); await c.put(key, res.clone()); }
    return res;
  });
  /* On a slow connection, use the saved copy after 3 seconds */
  const slow = new Promise(done => setTimeout(done, 3000)).then(saved).then(hit => hit || online);
  e.respondWith(Promise.race([online, slow]).catch(async () => (await saved()) || Response.error()));
  e.waitUntil(online.catch(() => {}));
});
