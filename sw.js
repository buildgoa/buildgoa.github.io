/* Vidyavana app: keeps the pages and pictures you have opened, so the app starts fast and works offline.
   Pages, code and lesson files always try the internet first, so updates show at once. */
const C = 'vv-app-2';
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

// Phone reminders: the push carries no content; the phone asks Vidyavana what to show, then shows it.
const VV_PUSH = 'https://vidya.vidyavana.workers.dev/push/msg';
// this phone's id (the same hash the server uses), so an alert meant only for it (an exam it follows) can be found
const myId = () => self.registration.pushManager.getSubscription().then(s => s ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.endpoint)) : null)
  .then(h => h ? [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) : '').catch(() => '');
self.addEventListener('push', e => {
  e.waitUntil(myId().then(id => fetch(VV_PUSH + (id ? '?id=' + id : ''), { cache: 'no-store' })).then(r => r.json()).catch(() => ({ title: 'Vidyavana', body: 'Something new is waiting for you on Vidyavana.', url: '/' }))
    .then(m => self.registration.showNotification(m.title || 'Vidyavana', { body: m.body || '', icon: '/img/icon-any-192.png?v=2', badge: '/img/badge-96.png', tag: m.tag || 'vv', data: { url: m.url || '/' } })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => new URL(c.url).origin === location.origin);
    if (w) return w.focus().then(c => c.navigate ? c.navigate(url) : c);
    return self.clients.openWindow(url);
  }));
});
