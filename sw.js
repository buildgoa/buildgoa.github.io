/* Vidyavana app: keeps the pages and pictures you have opened, so the app starts fast and works offline.
   Pages, code and lesson files always try the internet first, so updates show at once. */
const C = 'vv-app-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/manifest.webmanifest', '/img/logo-192.png'])).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (/\.(mp4|webm|mp3|m4a|ogg|wav)$/i.test(u.pathname) || u.pathname.endsWith('/sw.js')) return; // audio and video stream straight from the internet
  const fresh = /\.(png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(u.pathname);
  if (fresh) { // pictures and fonts: from the phone if kept, else download and keep
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  // pages, code and lessons: internet first, the kept copy when offline
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(hit => hit || (r.mode === 'navigate' ? caches.match('/', { ignoreSearch: true }) : Response.error()))));
});
