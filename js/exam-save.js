/* Vidyavana Exams: "Save my progress". Loaded by practice.js only when a student taps it, comes back signed in, or opens an email sign-in link.
   One private document per account (Firestore examSave/<account id>): topic scores, mistakes, mock marks and plan. Nobody else can read it.
   Two phones: each phone adds only what changed since its last save, so nothing is counted twice and nothing is lost. */
const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`, X = window.VVPrac, CONSENT = '1';
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const SV = 'vv2-sv', BASE = 'vv2-sv-b'; // SV: {u, at, who, dirty}; BASE: what the cloud and this phone agreed on last time
let A, F, auth, fs, user = null, ready = null, busy = null, timer = 0;

/* ---------- putting two copies together ---------- */
const PICK = ['top', 'mis', 'mocks', 'daily', 'seen', 'cs', 'day', 'plan', 'l2', 'nt'];
export const slim = D => { const o = {}; PICK.forEach(k => { if (D[k] !== undefined) o[k] = D[k]; }); return JSON.parse(JSON.stringify(o)); };
export const baseOf = D => ({ top: Object.fromEntries(Object.entries(D.top || {}).map(([k, t]) => [k, [t.n, t.c, t.t]])), mis: Object.keys(D.mis || {}), plan: JSON.stringify(D.plan || null), daily: Object.keys(D.daily || {}) });
export function merge(L, C, base) { // L: this phone, C: the account, base: the last agreed copy (empty for a phone that never saved)
  if (!C) return slim(L); base = base || { top: {}, mis: [], plan: '' }; const o = slim(C);
  o.top = o.top || {}; Object.entries(L.top || {}).forEach(([k, t]) => { const c = o.top[k], b = base.top[k] || [0, 0, 0], dn = t.n - b[0]; if (!c) { o.top[k] = Object.assign({}, t); return; } if (dn > 0) o.top[k] = { n: c.n + dn, c: c.c + Math.max(0, t.c - b[1]), t: c.t + Math.max(0, t.t - b[2]), r: ((c.r || '') + (t.r || '').slice(-Math.min(dn, 20))).slice(-20) }; });
  const was = new Set(base.mis || []), lm = L.mis || {}, cm = C.mis || {}, m = {};
  new Set([...Object.keys(cm), ...Object.keys(lm)]).forEach(k => { const a = lm[k], b = cm[k]; if (a && b) m[k] = (a.lv > b.lv || a.lv === b.lv && a.due >= b.due) ? a : b; else if (!was.has(k)) m[k] = a || b; }); // in the last agreed copy and now gone on one side: it was solved there
  o.mis = Object.fromEntries(Object.entries(m).slice(-300));
  const seen = {}; o.mocks = (C.mocks || []).concat(L.mocks || []).filter(x => { const k = x.k + x.d; if (seen[k]) return false; return seen[k] = 1; }).sort((a, b) => a.d - b.d).slice(-60);
  o.daily = Object.assign({}, C.daily); Object.entries(L.daily || {}).forEach(([d, s]) => { o.daily[d] = Math.max(s, o.daily[d] == null ? -1 : o.daily[d]); });
  const join = (a, b, n) => { const s = new Set(b); return (a || []).filter(x => !s.has(x)).concat(b || []).slice(-n); }; o.seen = join(C.seen, L.seen || [], 2500); o.cs = join(C.cs, L.cs || [], 800);
  const a = L.day || {}, b = C.day || {}; o.day = (a.d || 0) > (b.d || 0) ? a : (b.d || 0) > (a.d || 0) ? b : { d: a.d, n: Math.max(a.n || 0, b.n || 0) }; if (!o.day.d) o.day = {};
  if (L.plan && (!C.plan || JSON.stringify(L.plan) !== base.plan)) o.plan = L.plan; if (L.l2 && !o.l2) o.l2 = L.l2; o.nt = Object.assign({}, C.nt); Object.entries(L.nt || {}).forEach(([k, z]) => { if (!o.nt[k] || z[0] > o.nt[k][0]) o.nt[k] = z; }); return JSON.parse(JSON.stringify(o));
}

/* ---------- account ---------- */
const need = () => window.VV_CONFIG ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/config.js?v=30'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
export function boot() {
  return ready || (ready = (async () => {
    await need(); const C = window.VV_CONFIG, [a, au, f, ac] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js'), C.appCheckKey ? import(B + 'firebase-app-check.js').catch(() => null) : null]);
    const app = a.initializeApp(C.firebase); if (ac && C.appCheckKey) { try { ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(C.appCheckKey), isTokenAutoRefreshEnabled: true }); } catch (e) {} }
    A = au; F = f; auth = A.getAuth(app); fs = F.getFirestore(app); try { auth.languageCode = X.lang || 'en'; } catch (e) {}
    try { await A.getRedirectResult(auth); } catch (e) {}
    await new Promise(r => { A.onAuthStateChanged(auth, u => { user = u; if (u) { LS.set('vv-auth', 1); if (u.emailVerified && (C.admins || []).some(m => m.toLowerCase() === String(u.email || '').toLowerCase())) LS.set('vv2-staff', 1); } r(); }); });
  })().catch(e => { ready = null; throw e; }));
}
const st = () => LS.get(SV) || {};
export const on = () => !!st().u;
export async function token() { await boot(); return user ? user.getIdToken() : null; } // for Vina inside the Learn more card
const doc = () => F.doc(fs, 'examSave', user.uid);

/* ---------- saving ---------- */
export function sync() {
  if (busy) return busy; clearTimeout(timer); timer = 0;
  return busy = (async () => {
    await boot(); const s = st(); if (!user || !s.u) return 'out'; if (s.u !== user.uid) return 'other';
    const D = X.get(), sent = slim(D), base = LS.get(BASE); let out;
    await F.runTransaction(fs, async t => { const d = await t.get(doc()), old = d.exists() ? d.data() : null; if (!old && s.at) { out = null; return; } // deleted on another phone: do not bring it back
      let C = null; try { C = old && JSON.parse(old.d); } catch (e) {} out = merge(sent, C, base); const j = JSON.stringify(out); if (old && j === old.d) return;
      t.set(doc(), { parent: user.uid, v: 1, at: Date.now(), d: j, who: s.who || (old && old.who) || 'self', consent: (old && old.consent) || { at: Date.now(), v: CONSENT } }); });
    if (out === null) { LS.del(SV); LS.del(BASE); return 'gone'; }
    const now = slim(X.get()); X.put(JSON.stringify(now) === JSON.stringify(sent) ? out : merge(now, out, baseOf(sent))); // answers given while it was saving
    LS.set(BASE, baseOf(out)); LS.set(SV, Object.assign(st(), { at: Date.now(), dirty: 0 })); return 'ok';
  })().finally(() => { busy = null; });
}
export function touch() { const s = st(); if (!s.u) return; if (!s.dirty) LS.set(SV, Object.assign(s, { dirty: 1 })); if (!timer) timer = setTimeout(() => sync().catch(() => {}), 30000); }
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && st().dirty) sync().catch(() => {}); });
addEventListener('online', () => { if (st().dirty) sync().catch(() => {}); });

async function begin(who) { // first save on this phone after signing in
  const s = st(), fresh = s.u && s.u !== user.uid; if (fresh) { X.wipe(); LS.del(BASE); } // someone else’s progress on a shared phone is never mixed in
  LS.del('vv2-sv-w'); if (s.u !== user.uid) LS.set(SV, { u: user.uid, at: 0, who: who || 'self' });
  const r = await sync(); X.stat('save-on'); return r;
}

/* ---------- screens ---------- */
const msg = (t, bad) => { const m = document.getElementById('svM'); if (m) { m.textContent = X.L(t); m.className = 'svm' + (bad ? ' bad' : ''); } };
const inApp = () => { const u = navigator.userAgent || ''; return /WhatsApp/i.test(u) ? 'WhatsApp' : /Instagram/i.test(u) ? 'Instagram' : /FBAN|FBAV|FB_IAB/i.test(u) ? 'Facebook' : /; wv\)/.test(u) ? 'app' : ''; };
function nice(e) { const c = (e && e.code) || ''; return /popup-closed|cancelled/.test(c) ? 'Sign-in was cancelled.' : /network|unavailable|Failed to fetch/i.test(c + e) ? 'No internet connection. Please try again.' : /invalid-email/.test(c) ? 'That email address does not look right.' : /too-many-requests/.test(c) ? 'Too many tries. Please wait a few minutes.' : 'Something went wrong. Please try again.'; }
const back = '<button class="pback" data-go="home">← All practice</button>';
export async function view() { on() ? mine() : ask(); }
const told = () => dispatchEvent(new Event('vv-acct')); // the Account button in the bar shows a green dot when progress is being saved (js/exam-app.js)
function asked() { // exams requested on this phone (js/exam-app.js, "Request this exam")
  const W = Object.values(LS.get('vv2-wish') || {}).filter(w => w && w.q).slice(-20).reverse(), E = '/exams/' + (X.lang === 'en' ? '' : X.lang + '/');
  return '<h3>Exams you requested</h3>' + (W.length ? '<ul class="svq">' + W.map(w => '<li><b class="nt">' + X.esc(w.q) + '</b>' + (w.have ? '<a href="' + E + X.esc(w.have) + '/">It is here now</a>' : w.bell ? '<span>Alert is on</span>' : '<span>Requested</span>') + '</li>').join('') + '</ul>' : '<p class="note">None yet. If we do not have your exam, ask for it. No sign-in is needed.</p>') + '<p><a class="btn ghost" href="' + E + '#request">Request an exam</a></p>';
}
function ask() {
  const who = LS.get('vv2-sv-w'), rd = (v, t) => '<label class="svr"><input type="radio" name="svw" value="' + v + '"' + (who === v ? ' checked' : '') + '><span>' + t + '</span></label>';
  X.stat('save-open');
  X.show(back + '<h2>Account</h2><p class="svfree">Practice, mock tests, notes and dates are free without signing in.</p><div class="pcard"><b>What you get if you sign in, also free</b><ul class="svb"><li>Your scores, mistakes and plan are safe, on any phone or computer.</li><li>10 quick questions a day with Vina. Without signing in it is 2.</li></ul></div>' +
    (inApp() ? '<div class="pcard"><p>Google sign-in does not work inside this app. Open the page in Chrome first, or use the email link below.</p>' + (/Android/i.test(navigator.userAgent) ? '<p><button class="btn ghost" data-ch="1">Open in Chrome</button></p>' : '') + '</div>' : '') +
    '<div class="pcard"><b>Who is signing in?</b>' + rd('self', 'The student, 18 or older') + rd('guardian', 'A parent or guardian of the student') + '<p class="note">Under 18? Ask a parent to sign in for you with their own account.</p></div>' +
    '<p><button class="btn svg" data-g="1"><i>G</i> <span>Continue with Google</span></button></p><details class="svd"><summary>Use an email link instead</summary><form class="svf"><label for="svE">Email</label><input id="svE" type="email" autocomplete="email" required><button class="btn ghost">Send me the link</button></form></details><p id="svM" class="svm" role="status"></p>' +
    '<p class="note">We save your topic scores, mistakes, mock marks, chosen exam and sign-in email. No advertising, and we never sell data. You can delete it at any time.</p><p class="note"><a href="/privacy.html" target="_blank" rel="noopener">Privacy notice</a> · <a href="/terms.html" target="_blank" rel="noopener">Terms of use</a></p>' + asked());
  X.on('[data-go]', () => X.go('home')); boot().then(() => { // ready before the tap, so the Google window is not blocked
    const g = document.querySelector('[data-g]'); if (!user || on() || !g || !(user.email || user.phoneNumber)) return; // already signed in on the Vidyavana home page: one tap is enough
    g.dataset.have = 1; const m = document.querySelector('.svd'); if (m) m.hidden = true; g.innerHTML = '<span>' + X.L('Save with this account') + '</span>'; g.insertAdjacentHTML('beforebegin', '<span class="svh"><span>' + X.L('You are signed in as') + '</span> <b class="nt">' + X.esc(user.email || user.phoneNumber) + '</b></span>'); }).catch(() => {});
  const pickd = () => { const r = document.querySelector('[name=svw]:checked'); if (!r) { msg('First choose who is signing in.', 1); return ''; } LS.set('vv2-sv-w', r.value); return r.value; };
  X.on('[data-ch]', () => { location.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(location.origin + location.pathname) + ';end'; });
  X.on('[data-g]', async b => { const w = pickd(); if (!w) return; if (e0(b)) { await first(w); return; } msg('Opening Google…'); try { await boot(); const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); let u; try { u = await A.signInWithPopup(auth, p); } catch (e) { if (/popup-blocked|operation-not-supported/.test(e.code || '')) { LS.set('vv2-sv-r', 1); return A.signInWithRedirect(auth, p); } throw e; } user = u.user; LS.set('vv-auth', 1); await first(w); } catch (e) { msg(nice(e), 1); } });
  document.querySelector('.svf').onsubmit = async e => { e.preventDefault(); if (!pickd()) return; const em = document.getElementById('svE').value.trim(); msg('Sending the link…'); try { await boot(); await A.sendSignInLinkToEmail(auth, em, { url: location.origin + location.pathname + '?save=1', handleCodeInApp: true }); LS.set('vv-email', em); msg('Link sent. Open the email on this phone and tap the link. Check spam if you do not see it.'); } catch (er) { msg(nice(er), 1); } };
}
const e0 = b => !!(b && b.dataset && b.dataset.have && user);
async function first(w) { msg('Saving…'); try { await begin(w); } catch (e) { LS.del(SV); msg(nice(e), 1); return; } mine('Saved. From now on it saves by itself.'); told(); }
export async function link() { // coming back from the email link, or from Google’s full page
  X.show('<h2>Save my progress</h2><p id="svM" class="svm" role="status"></p>'); msg('Signing you in…');
  try {
    await boot();
    if (A.isSignInWithEmailLink(auth, location.href)) {
      const go = async em => { const r = await A.signInWithEmailLink(auth, em, location.href); user = r.user; LS.del('vv-email'); LS.set('vv-auth', 1); }, em = LS.get('vv-email');
      if (!em) { X.show('<h2>Save my progress</h2><form class="svf"><label for="svE">The email address the link came to</label><input id="svE" type="email" autocomplete="email" required><button class="btn">Continue</button></form><p id="svM" class="svm" role="status"></p>'); document.querySelector('.svf').onsubmit = async e => { e.preventDefault(); msg('Signing you in…'); try { await go(document.getElementById('svE').value.trim()); clean(); LS.get('vv2-sv-w') ? await first(LS.get('vv2-sv-w')) : who2(); } catch (er) { msg('That link is old or was already used. Please ask for a new one.', 1); } }; return; }
      await go(em);
    }
    LS.del('vv2-sv-r'); clean(); if (!user) return ask(); LS.get('vv2-sv-w') ? await first(LS.get('vv2-sv-w')) : who2();
  } catch (e) { clean(); msg('That link is old or was already used. Please ask for a new one.', 1); }
}
function who2() { X.show('<h2>Save my progress</h2><div class="pcard"><b>Who is signing in?</b><p><button class="btn ghost" data-w="self">The student, 18 or older</button></p><p><button class="btn ghost" data-w="guardian">A parent or guardian of the student</button></p></div><p id="svM" class="svm" role="status"></p>'); X.on('[data-w]', b => { LS.set('vv2-sv-w', b.dataset.w); first(b.dataset.w); }); }
const clean = () => { try { history.replaceState(null, '', location.pathname + '#save'); } catch (e) {} };
function mine(note) {
  const s = st(), em = (user && (user.email || user.phoneNumber)) || ''; const D = X.get(), n = Object.values(D.top || {}).reduce((p, t) => p + t.n, 0);
  X.show(back + '<h2>My account</h2><div class="pcard pgo"><b>' + (s.at ? 'Saved' : 'Not saved yet') + '</b><p><span>' + n + ' questions answered</span> · <span>' + (D.mocks || []).length + ' mock tests</span></p>' + (s.at ? '<p class="note"><span>Last saved</span> <span class="nt">' + new Date(s.at).toLocaleString(X.lang === 'en' ? 'en-IN' : X.lang + '-IN-u-nu-latn', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '</span></p>' : '') + '<p class="nt svu">' + X.esc(em) + '</p><p><button class="btn" data-now="1">Save now</button></p></div><p id="svM" class="svm" role="status"></p>' +
    '<p class="note">To see it on another phone or computer, open this page there and sign in with the same account.</p><p><button class="btn ghost" data-out="1">Sign out on this phone</button></p>' + asked() + '<details class="svd"><summary>Delete my saved progress</summary><p>This removes your saved progress from our server and from this phone. It cannot be undone.</p><p><button class="btn ghost" data-del="1">Yes, delete it</button></p></details>');
  if (note) msg(note); X.on('[data-go]', () => X.go('home'));
  X.on('[data-now]', async () => { msg('Saving…'); try { const r = await sync(); r === 'ok' ? mine('Saved.') : r === 'gone' ? (ask(), msg('Your saved progress was deleted on another phone.')) : again(); } catch (e) { msg(nice(e), 1); } });
  X.on('[data-out]', async () => { msg('Saving…'); try { const r = await sync(); if (r !== 'ok') { again(); return; } } catch (e) { msg('We could not save first, so you are still signed in. Please check your internet.', 1); return; } await leave(); });
  X.on('[data-del]', async () => { msg('Deleting…'); try { await boot(); if (!user || user.uid !== st().u) return again(); let fam = false; try { fam = (await F.getDoc(F.doc(fs, 'parents', user.uid))).exists(); } catch (e) { fam = true; } await F.deleteDoc(doc()); if (!fam) { try { await A.deleteUser(user); } catch (e) {} } X.stat('save-del'); await leave(); } catch (e) { msg(nice(e), 1); } });
  if (!user) boot().then(() => { if (user) { const u = document.querySelector('.svu'); if (u) u.textContent = user.email || user.phoneNumber || ''; } else again(); }).catch(() => {});
}
function again() { LS.set('vv2-sv-w', st().who || 'self'); ask0(); }
function ask0() { const s = st(); ask(); msg('You were signed out. Please sign in again to keep saving.', 1); if (s.u) LS.set(SV, s); }
async function leave() { LS.del(SV); LS.del(BASE); LS.del('vv2-sv-w'); X.wipe(); if (!LS.get('vv-active')) { LS.del('vv-auth'); try { await A.signOut(auth); } catch (e) {} } told(); X.go('home'); }
