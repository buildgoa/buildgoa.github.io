/* Vidyavana visit counter for the library and info pages.
   Adds anonymous day totals to the same counters the app uses (kept on Vina's server):
   no names, no device IDs, no cookies. One visit per browser tab session, shared with the app,
   so moving from these pages into the app is not counted twice. Visits by the Acharya and gurus are skipped. */
/* Our own phones and computers: opening any page once with ?mine=1 stops counting that browser, ?mine=0 starts it again.
   Robots and test browsers are never counted. window.VV_OFF() is true when this browser must not be counted. */
window.VV_OFF = function () { try { if (window.VV_STATS_TEST) return !!localStorage.getItem('vv2-staff'); return !!localStorage.getItem('vv2-staff') || !!navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent); } catch (e) { return false; } };
(function () { try {
  var u = new URL(location.href), m = u.searchParams.get('mine'); if (m !== '1' && m !== '0') return;
  if (m === '1') localStorage.setItem('vv2-staff', '1'); else localStorage.removeItem('vv2-staff');
  u.searchParams.delete('mine'); history.replaceState(null, '', u.pathname + u.search + u.hash);
  var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = m === '1' ? 'Done. Your visits from this browser are not counted now.' : 'Visits from this browser are counted again.';
  d.style.cssText = 'position:fixed;left:16px;right:16px;top:84px;z-index:9999;max-width:440px;margin:auto;padding:16px 18px;border-radius:14px;background:#112A22;color:#fff;font:600 17px/1.45 Mukta,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)';
  document.body.appendChild(d); setTimeout(function () { d.remove(); }, 9000);
} catch (e) {} })();
/* How many people: one phone or browser counts once a day, once a week (from Monday) and once a month.
   The browser itself remembers "already counted today"; we receive only a +1, never an ID. Exam pages are counted separately too. */
window.VV_PEOPLE = function (area) { // area: 'pp' = whole site, 'ex' = exam section
  var o = {}; try {
    var d = new Date(Date.now() + 5.5 * 36e5), day = d.toISOString().slice(0, 10), wk = new Date(d - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), mo = day.slice(0, 7), K = 'vv2-c-' + area, s = JSON.parse(localStorage.getItem(K) || '{}');
    if (s.d === day) return o; o[area + '-day'] = 1; o[area + (s.d ? '-back' : '-new')] = 1; if (s.w !== wk) o[area + '-wk'] = 1; if (s.m !== mo) o[area + '-mo'] = 1;
    localStorage.setItem(K, JSON.stringify({ d: day, w: wk, m: mo })); } catch (e) {} return o;
};
(function () {
  var ex = /^\/(exams|practice)\//.test(location.pathname), q = {}, first = false;
  try {
    if (!/(^|\.)vidyavanagurukul\.in$/.test(location.hostname)) return;
    if (window.VV_OFF()) return;
    q = Object.assign(window.VV_PEOPLE('pp'), ex ? window.VV_PEOPLE('ex') : {});
    first = !sessionStorage.getItem('vv2-v'); sessionStorage.setItem('vv2-v', '1');
  } catch (e) { return; }
  if (!first) { if (Object.keys(q).length) send(q, ''); return; }
  q.visit = 1;
  q[matchMedia('(max-width:760px)').matches ? 'visit-m' : 'visit-d'] = 1;
  var g = '';
  try {
    if (!localStorage.getItem('vv2-seen')) { q['visit-new'] = 1; localStorage.setItem('vv2-seen', '1'); }
    if (localStorage.getItem('vv-auth')) q['visit-signed'] = 1;
    var p = (JSON.parse(localStorage.getItem('vv2-prof')) || {}).grp || '';
    g = /^Child/.test(p) ? 'c' : /^Teen/.test(p) ? 't' : /^Adult/.test(p) ? 'a' : '';
  } catch (e) {}
  try {
    var u = new URLSearchParams(location.search).get('utm_source') || '',
        r = document.referrer ? new URL(document.referrer).hostname : '';
    if (!(r && /vidyavanagurukul\.in$/.test(r) && !u)) {
      var t = (u + ' ' + r).toLowerCase();
      var src = /google/.test(t) ? 'google' : /whatsapp|wa\.me/.test(t) ? 'whatsapp' : /facebook|fb\./.test(t) ? 'facebook'
        : /instagram/.test(t) ? 'instagram' : /youtube|youtu\.be/.test(t) ? 'youtube' : t.trim() ? 'other' : 'direct';
      q['src-' + src] = 1;
    }
  } catch (e) {}
  send(q, g);
  // sent to Vina's server (Cloudflare), not straight to Firestore, so the database can require App Check
  function send(q, g) {
  var c = {};
  Object.keys(q).forEach(function (k) { [k].concat(g ? [k + '@' + g] : []).forEach(function (x) { c[x] = 1; }); });
  var url = 'https://vidya.vidyavana.workers.dev/stat', body = JSON.stringify({ c: c });
  try {
    if (!(navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))))
      fetch(url, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: body }).catch(function () {});
  } catch (e) {}
  }
})();

/* register the offline worker so the site can be installed as the Vidyavana app from any page */
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
