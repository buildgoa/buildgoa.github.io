/* Vidyavana visit counter for the library and info pages.
   Adds anonymous day totals to the same counters the app uses (stats/ in Firestore):
   no names, no device IDs, no cookies. One visit per browser tab session, shared with the app,
   so moving from these pages into the app is not counted twice. Visits by the Acharya and gurus are skipped. */
(function () {
  try {
    if (!/(^|\.)vidyavanagurukul\.in$/.test(location.hostname)) return;
    if (localStorage.getItem('vv2-staff')) return;
    if (sessionStorage.getItem('vv2-v')) return;
    sessionStorage.setItem('vv2-v', '1');
  } catch (e) { return; }
  var q = { visit: 1 };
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
  var P = 'vidyavana-26f8e', K = 'AIzaSyBp6zANTQgT7q_xCGbzeuLk1c0tU9dhHsM',
      day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10),
      base = 'projects/' + P + '/databases/(default)/documents/stats/', writes = [];
  Object.keys(q).forEach(function (k) {
    [k].concat(g ? [k + '@' + g] : []).forEach(function (x) {
      writes.push({ update: { name: base + day + '_' + x, fields: { d: { stringValue: day }, k: { stringValue: x } } },
        updateMask: { fieldPaths: ['d', 'k'] }, updateTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] });
    });
  });
  try {
    fetch('https://firestore.googleapis.com/v1/projects/' + P + '/databases/(default)/documents:commit?key=' + K,
      { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: writes }) }).catch(function () {});
  } catch (e) {}
})();

/* register the offline worker so the site can be installed as the Vidyavana app from any page */
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
