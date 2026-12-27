/* "Remind me" on festival pages.
   🔔 Phone reminder (Web Push, the same system as the app's reminders): the evening before every festival, about 6 PM IST.
   📅 Calendar: a small .ics file with this festival and an alarm the evening before; works on every phone, iPhone included.
   Use: <div id="remind" data-slug data-name data-date="2027-01-15"></div> then VVRemind.mount(el). */
(function () {
  var PUSH = 'https://vidya.vidyavana.workers.dev/push/';
  function b64k(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function get() { try { return JSON.parse(localStorage.getItem('vv2-push')) || {}; } catch (e) { return {}; } }
  function set(v) { try { localStorage.setItem('vv2-push', JSON.stringify(v)); } catch (e) {} }
  var ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  async function save(want) {
    if ('serviceWorker' in navigator && !navigator.serviceWorker.controller) { try { await navigator.serviceWorker.register('/sw.js'); } catch (e) {} }
    var ex = []; try { ex = JSON.parse(localStorage.getItem('vv2-exams')) || []; } catch (e) {}
    var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(), any = want.vrat || want.riddle || want.fest || ex.length;
    if (any) {
      if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') throw new Error('perm');
      if (!sub) { var k = (await (await fetch(PUSH + 'key')).json()).key; sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64k(k) }); }
    }
    if (sub) {
      var r = await fetch(PUSH + 'sub', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ endpoint: sub.endpoint }, want, { exams: ex })) });
      if (!r.ok) throw new Error('save');
      if (!any) await sub.unsubscribe().catch(function () {});
    }
    set(want);
  }
  function ics(o) {
    var d = o.date.replace(/-/g, ''), nx = new Date(Date.parse(o.date + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
    var url = 'https://vidyavanagurukul.in/festivals/' + o.slug + '/', stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vidyavana Online Gurukul//Festivals//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', 'UID:' + o.slug + '-' + d + '@vidyavanagurukul.in', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx,
      'SUMMARY:' + o.icon + ' ' + o.name, 'DESCRIPTION:Timings\\, meaning and greetings to share: ' + url, 'URL:' + url, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Tomorrow: ' + o.name, 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var b = new Blob([t], { type: 'text/calendar' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = o.slug + '-' + o.date.slice(0, 4) + '.ics'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function mount(el) {
    if (!el) return;
    var o = { slug: el.dataset.slug, name: el.dataset.name, date: el.dataset.date, icon: el.dataset.icon || '🪔' };
    var st = get(), canPush = ok && !(ios && !standalone);
    el.innerHTML = '' +
      (canPush ? '<button type="button" class="btn rmp" aria-pressed="' + (st.fest ? 'true' : 'false') + '"></button>' : '') +
      '<button type="button" class="btn ghost rmc">📅 Calendar</button><p class="note rmn" aria-live="polite"></p>';
    var bp = el.querySelector('.rmp'), bc = el.querySelector('.rmc'), note = el.querySelector('.rmn');
    function paint() { if (!bp) return; var on = !!get().fest; bp.setAttribute('aria-pressed', on ? 'true' : 'false'); bp.textContent = on ? '✓ Reminders on' : '🔔 Remind me'; }
    paint();
    if (!canPush) note.textContent = ios && !standalone ? 'On iPhone, phone reminders work after you add Vidyavana to your Home Screen (Share, then “Add to Home Screen”). The calendar works right away.' : 'This browser cannot show reminders, but the calendar works.';
    else if (st.fest) note.textContent = 'You will get a reminder the evening before every festival, about 6 PM. Tap again to turn it off.';
    if (bp) bp.onclick = async function () {
      var want = Object.assign({}, get()); want.fest = !want.fest; bp.disabled = true; note.textContent = 'Saving…';
      try { await save(want); paint(); note.textContent = want.fest ? '✓ Done. You will get a reminder the evening before every festival, about 6 PM. Tap again to turn it off.' : 'Festival reminders are off.'; try { window.vvStat && window.vvStat('remind'); } catch (e) {} }
      catch (e) { note.textContent = e && e.message === 'perm' ? (Notification.permission === 'denied' ? 'Notifications are blocked for this site. Allow them in your browser’s site settings, then try again.' : 'Please tap “Allow” when your browser asks, so the reminder can reach you.') : 'Could not save the reminder. Check your connection and try again.'; }
      bp.disabled = false;
    };
    bc.onclick = function () { ics(o); note.textContent = '📅 Open the file to add ' + o.name + ' to your calendar, with an alert the evening before.'; };
  }
  window.VVRemind = { mount: mount };
})();
