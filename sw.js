/* Vidyavana app: keeps the pages and pictures you have opened, so the app starts fast and works offline.
   Pages, code and lesson files always try the internet first, so updates show at once.
   Vidyavana Exams (/exams/ and /practice/) goes further: the page asks for a "pack" (data/offline.json, built by tools/build_pages.py),
   so practice, mock tests and dates work with no internet, and on a weak signal the kept copy opens after 3 seconds. */
const C = 'vv-app-2', X = 'vv-exams-1', META = '/__kept';
const EXAM = /^\/(exams|practice)\/|^\/(js|css|data)\/(exam|practice|current|plan|passages|offline|sets)|^\/css\/fonts\//;
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/manifest.webmanifest', '/img/logo-192.png'])).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== X).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keptCopy = (r, any) => caches.open(X).then(c => c.match(r)).then(h => h || caches.match(r)).then(h => h || (any ? caches.match(r, { ignoreSearch: true }) : undefined));
const store = (r, res) => { if (res.ok && res.type === 'basic' && !res.redirected) { const cp = res.clone(); return caches.open(C).then(c => c.put(r, cp)).catch(() => {}); } };
let weak = 0;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (/\.(mp4|webm|mp3|m4a|ogg|wav)$/i.test(u.pathname) || u.pathname.endsWith('/sw.js') || u.pathname === '/place') return; // audio and video stream straight from the internet
  const fresh = /\.(png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(u.pathname);
  if (fresh) { // pictures and fonts: from the phone if kept, else download and keep
    e.respondWith(keptCopy(r).then(hit => hit || fetch(r).then(res => { store(r, res); return res; })));
    return;
  }
  // pages, code and lessons: internet first, the kept copy when offline (and, for exams, when the signal is weak)
  // code is always checked with the server first: a browser may otherwise hold an old script for hours beside a new page
  const code = /\.(js|css|json|webmanifest)$/i.test(u.pathname) && r.mode !== 'navigate';
  const exam = EXAM.test(u.pathname), net = fetch(r, code ? { cache: 'no-cache' } : undefined).then(res => { store(r, res); return res; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    try {
      if (exam) {
        const first = await Promise.race([net, new Promise(ok => setTimeout(ok, navigator.onLine && Date.now() > weak ? 3000 : 300, 0))]);
        if (first && first.status < 500) return first;
        const hit = await keptCopy(r); if (!first) weak = Date.now() + 6e4; // weak signal: for a minute, do not wait long again
        if (hit) return hit;
      }
      return await net;
    } catch (err) {
      const hit = await keptCopy(r, true); if (hit) return hit;
      if (r.mode !== 'navigate') return Response.error();
      return (exam && await keptCopy('/exams/offline/')) || (await caches.match('/', { ignoreSearch: true })) || Response.error();
    }
  })());
});

// the exam pack: only files that changed are downloaded again; {all: true} adds every note and exam page of the language
let busy = Promise.resolve();
async function keep(lang, all, mine, say) {
  const c = await caches.open(X), old = await c.match(META), meta = old ? await old.json() : { h: {}, l: {} };
  const m = await (await fetch('/data/offline.json', { cache: 'no-cache' })).json(); if (!m[lang]) return { ok: 0 };
  meta.l[lang] = all || meta.l[lang] === 2 ? 2 : 1;
  if (mine) meta.x = [...new Set([mine, ...(meta.x || [])])].slice(0, 6); // the pages of the exams this person chose
  const want = {}; Object.keys(meta.l).forEach(l => { if (!m[l]) return; m[l].c.concat(meta.l[l] === 2 ? m[l].a : []).forEach(z => { want[z[0]] = z[1]; }); m[l].a.forEach(z => { if ((meta.x || []).includes(z[0])) want[z[0]] = z[1]; }); });
  const have = new Set((await c.keys()).map(q => { const u = new URL(q.url); return u.pathname + u.search; }));
  const todo = Object.keys(want).filter(u => meta.h[u] !== want[u] || !have.has(u)); let n = 0, bad = 0;
  const save = () => c.put(META, new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } }));
  const work = async () => { let u; while ((u = todo.shift())) { try { const res = await fetch(u, { cache: 'no-cache' }); if (!res.ok || res.redirected) throw 0; await c.put(u, res); meta.h[u] = want[u]; } catch (e) { bad++; if (bad > 5) todo.length = 0; } n++; if (say && n % 4 === 0) say({ p: Math.round(100 * n / (n + todo.length)) }); } };
  await Promise.all([work(), work(), work(), work()]);
  if (!bad) for (const u of have) if (u !== META && !want[u]) { await c.delete(u); delete meta.h[u]; }
  await save(); return { ok: bad ? 0 : 1, all: meta.l[lang] === 2 };
}
self.addEventListener('message', e => {
  const d = e.data || {}, p = e.ports && e.ports[0]; if (d.t !== 'keep') return;
  e.waitUntil(busy = busy.then(() => keep(d.l, d.all, d.x, p && (x => p.postMessage(x)))).catch(() => ({ ok: 0 })).then(x => { if (p) p.postMessage(Object.assign({ end: 1 }, x)); }));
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
