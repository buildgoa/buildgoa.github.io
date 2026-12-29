/* Vidyavana Exam Desk: live countdowns, filters, and reminders for exam pages.
   🔔 Remind me: a phone alert 3 days before and the evening before each last date, and the evening before each exam
      (Web Push through the Vidyavana reminder server; the list of exams is kept on this phone and on the server, nothing else).
   📅 Calendar: an .ics file with every coming date of this exam and the same alerts; works on every phone. */
(function () {
  var XL = window.XL || {}; function _(s, n) { s = XL[s] || s; return n === undefined ? s : s.replace('{n}', n); }
  var PUSH = 'https://vidya.vidyavana.workers.dev/push/';
  var now = new Date(Date.now() + 5.5 * 36e5), TODAY = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  function day(s) { return Date.parse(s + 'T00:00:00Z'); }
  function left(s) { var n = Math.round((day(s) - TODAY) / 864e5); return n === 0 ? _('today') : n === 1 ? _('tomorrow') : n > 1 ? _('in {n} days', n) : ''; }
  var M = _('January February March April May June July August September October November December').split(' '), W = _('Sunday Monday Tuesday Wednesday Thursday Friday Saturday').split(' ');
  function short(s) { var d = new Date(day(s)); return W[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + M[d.getUTCMonth()]; }
  function get(k, f) { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- the list page ---------- */
  var list = document.getElementById('xlist');
  if (list) {
    var cards = [].slice.call(list.querySelectorAll('.xc'));
    cards.forEach(function (c) {
      var ev = JSON.parse(c.dataset.ev), best = null;
      ev.forEach(function (e) {
        var ds = e[2], m = e[3];
        if (ds.length) { var up = ds.filter(function (d) { return day(d) >= TODAY; }); if (up.length && (!best || up[0] < best.d)) best = { k: e[0], t: e[1], d: up[0], multi: ds.length > 1 && ds[0] !== up[0] ? 'next day ' : '' }; }
        else if (m && !best) { var me = Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0); if (me >= TODAY) best = { k: e[0], t: e[1], m: m }; }
      });
      var nx = c.querySelector('.xnx');
      if (!best && ev.some(function (e) { return !e[2].length && !e[3]; })) { var w = ev.filter(function (e) { return !e[2].length && !e[3]; })[0]; nx.textContent = _(w[1]) + ': ' + _('Not announced yet'); c.dataset.sort = '9998'; return; }
      if (!best) { c.classList.add('xdone'); nx.textContent = _('All dates of this cycle are over.'); c.dataset.sort = '9999'; return; }
      if (best.d) { var l = left(best.d); nx.innerHTML = _(best.t) + ': <b>' + short(best.d) + '</b>' + (l ? ' <span class="xin' + (Math.round((day(best.d) - TODAY) / 864e5) <= 7 ? ' soon' : '') + '">' + l + '</span>' : ''); c.dataset.sort = best.d; }
      else { c.dataset.sort = best.m + '-28'; }
    });
    cards.sort(function (a, b) { return a.dataset.sort < b.dataset.sort ? -1 : a.dataset.sort > b.dataset.sort ? 1 : 0; }).forEach(function (c) { list.appendChild(c); });
    var chips = document.querySelector('.xchips');
    if (chips) chips.onclick = function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      chips.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      cards.forEach(function (c) { var off = !!b.dataset.c && c.dataset.cat !== b.dataset.c; c.hidden = off; c.style.display = off ? 'none' : ''; });
    };
  }

  /* ---------- an exam page ---------- */
  var rows = [].slice.call(document.querySelectorAll('.xt tbody tr')), nextRow = null;
  rows.forEach(function (r) {
    if (!r.dataset.d) return; // no date out yet
    var a = r.dataset.d, z = r.dataset.last, sp = r.querySelector('.xleft');
    var exp = !!r.dataset.exp, end = exp ? Date.UTC(+a.slice(0, 4), +a.slice(5, 7), 0) : day(z);
    if (end < TODAY) { r.classList.add('xpast'); sp.textContent = _('done'); return; }
    if (exp) return;
    var up = day(a) >= TODAY ? a : z, l = left(up); if (l) sp.textContent = l;
    if (!nextRow) nextRow = r;
  });
  var nx = document.querySelector('.xnext');
  if (nx && nextRow) { var c0 = nextRow.cells; nx.innerHTML = '<b>' + _('Next:') + ' ' + c0[0].textContent + ', ' + c0[1].querySelector('b').textContent + '</b>' + (nextRow.querySelector('.xleft').textContent ? ' <span class="xin soon">' + nextRow.querySelector('.xleft').textContent + '</span>' : ''); }
  else if (nx && rows.length && rows.every(function (r) { return r.classList.contains('xpast'); })) nx.innerHTML = '<b>' + _('All dates of this cycle are over.') + '</b> ' + _('The next cycle will be added when it is announced.');

  /* ---------- reminders ---------- */
  var box = document.getElementById('xremind');
  if (!box) return;
  var id = box.dataset.id, name = box.dataset.name;
  var ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  var canPush = ok && !(ios && !standalone);
  box.innerHTML = (canPush ? '<button type="button" class="btn rmp"></button>' : '') + '<button type="button" class="btn ghost rmc" >' + _('Add to calendar') + '</button><p class="note rmn" aria-live="polite"></p>';
  var bp = box.querySelector('.rmp'), bc = box.querySelector('.rmc'), note = box.querySelector('.rmn');
  function mine() { return get('vv2-exams', []); }
  function paint() { if (!bp) return; var on = mine().indexOf(id) >= 0; bp.setAttribute('aria-pressed', on ? 'true' : 'false'); bp.textContent = on ? _('Reminders on') : _('Remind me'); }
  paint();
  if (canPush && !nextRow && rows.some(function (r) { return !r.dataset.d; })) note.textContent = _('No date is out yet. Tap Remind me now, and your phone will be alerted before the last date and the exam once we add them here.');
  if (!canPush) note.textContent = ios && !standalone ? _('On iPhone, phone reminders work after you add Vidyavana to your Home Screen (Share, then “Add to Home Screen”). The calendar works right away.') : _('This browser cannot show reminders, but the calendar works.');
  function b64k(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  async function save(list) {
    if (!navigator.serviceWorker.controller) { try { await navigator.serviceWorker.register('/sw.js'); } catch (e) {} }
    var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(), pr = get('vv2-push', {}), any = pr.vrat || pr.riddle || pr.fest || list.length;
    if (any) {
      if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') throw new Error('perm');
      if (!sub) { var k = (await (await fetch(PUSH + 'key')).json()).key; sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64k(k) }); }
    }
    if (sub) {
      var r = await fetch(PUSH + 'sub', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, vrat: !!pr.vrat, riddle: !!pr.riddle, fest: !!pr.fest, exams: list }) });
      if (!r.ok) throw new Error('save');
      if (!any) await sub.unsubscribe().catch(function () {});
    }
    put('vv2-exams', list);
  }
  if (bp) bp.onclick = async function () {
    var l = mine().slice(), on = l.indexOf(id) >= 0;
    if (on) l.splice(l.indexOf(id), 1); else { l.push(id); if (l.length > 20) l.shift(); }
    bp.disabled = true; note.textContent = _('Saving…');
    try { await save(l); paint(); note.textContent = on ? _('Reminders for this exam are off.') : _('Done. You will get an alert 3 days before and the evening before each last date, and the evening before the exam (or its first day).'); try { window.vvStat && window.vvStat('examremind'); } catch (e) {} }
    catch (e) { if (e && e.message === 'perm' && window.VVAllow) { bp.disabled = false; window.VVAllow(note, function () { bp.click(); }); return; } note.textContent = e && e.message === 'perm' ? (Notification.permission === 'denied' ? _('Notifications are blocked for this site. Allow them in your browser’s site settings, then try again.') : _('Please tap “Allow” when your browser asks, so the reminder can reach you.')) : _('Could not save the reminder. Check your connection and try again.'); }
    bp.disabled = false;
  };
  bc.onclick = function () {
    var url = location.origin + location.pathname, stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vidyavana Online Gurukul//Exam Desk//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'], n = 0;
    function esc(s) { return String(s).replace(/[\\,;]/g, function (c) { return '\\' + c; }); }
    rows.forEach(function (r, i) {
      if (!r.dataset.d || r.classList.contains('xpast') || !!r.dataset.exp) return;
      var what = r.cells[0].textContent, a = r.dataset.d, z = r.dataset.last, apply = r.dataset.k === 'apply';
      var st = (day(a) >= TODAY ? a : z).replace(/-/g, ''), en = new Date(day(z) + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
      out.push('BEGIN:VEVENT', 'UID:' + id + '-' + i + '-' + st + '@vidyavanagurukul.in', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + st, 'DTEND;VALUE=DATE:' + en,
        'SUMMARY:' + esc(name + ': ' + what), 'DESCRIPTION:' + esc(_('From Vidyavana Exams. Always confirm on the official website.') + ' ' + url), 'URL:' + url, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(_('tomorrow') + ': ' + name + ', ' + what), 'TRIGGER:-PT6H', 'END:VALARM');
      if (apply) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(_('in {n} days', 3) + ': ' + name + ', ' + what), 'TRIGGER:-P2DT6H', 'END:VALARM');
      out.push('END:VEVENT'); n++;
    });
    out.push('END:VCALENDAR');
    if (!n) { note.textContent = _('No date is out yet, so there is nothing to add. Come back when it is announced.'); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' })); a.download = id + '-dates.ics'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    note.textContent = _('Open the file to add {n} dates to your calendar, with alerts before each one.', n);
  };
})();
