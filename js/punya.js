/* Makar Sankranti Punya Kaal for any place on Earth, worked out on the device (no server).
   Rule (as in Drik Panchang and most almanacs):
   - the Sankranti moment is when the Sun enters sidereal Makara (Lahiri), from panchang.js;
   - if it falls between sunrise and sunset, Punya Kaal runs from that moment to sunset;
   - if it falls at night, the festival is the next sunrise (after midnight: that day's sunrise; after sunset: the next day's),
     and Punya Kaal runs from sunrise to sunset;
   - Maha Punya Kaal is the first 5 ghatis (5/30 of that day's daylight) of Punya Kaal.
   Use: <div id="punya"></div> then VVPunya.mount(el). Needs /vendor/astronomy.min.js and /panchang.js (loaded here). */
(function () {
  var CITIES = [
    ['Panaji', 15.50, 73.83, 'Asia/Kolkata'], ['Mumbai', 19.08, 72.88, 'Asia/Kolkata'], ['Pune', 18.52, 73.86, 'Asia/Kolkata'],
    ['Delhi', 28.61, 77.21, 'Asia/Kolkata'], ['Kolkata', 22.57, 88.36, 'Asia/Kolkata'], ['Chennai', 13.08, 80.27, 'Asia/Kolkata'],
    ['Bengaluru', 12.97, 77.59, 'Asia/Kolkata'], ['Hyderabad', 17.39, 78.49, 'Asia/Kolkata'], ['Ahmedabad', 23.02, 72.57, 'Asia/Kolkata'],
    ['Jaipur', 26.91, 75.79, 'Asia/Kolkata'], ['Lucknow', 26.85, 80.95, 'Asia/Kolkata'], ['Patna', 25.59, 85.14, 'Asia/Kolkata'],
    ['Guwahati', 26.14, 91.74, 'Asia/Kolkata'], ['Thiruvananthapuram', 8.52, 76.94, 'Asia/Kolkata'], ['Kathmandu', 27.72, 85.32, 'Asia/Kathmandu'],
    ['Colombo', 6.93, 79.86, 'Asia/Colombo'], ['Dubai', 25.20, 55.27, 'Asia/Dubai'], ['Singapore', 1.35, 103.82, 'Asia/Singapore'],
    ['London', 51.51, -0.13, 'Europe/London'], ['New York', 40.71, -74.01, 'America/New_York'], ['Chicago', 41.88, -87.63, 'America/Chicago'],
    ['San Francisco', 37.77, -122.42, 'America/Los_Angeles'], ['Toronto', 43.65, -79.38, 'America/Toronto'], ['Sydney', -33.87, 151.21, 'Australia/Sydney'],
    ['Auckland', -36.85, 174.76, 'Pacific/Auckland'], ['Johannesburg', -26.20, 28.05, 'Africa/Johannesburg'], ['Port Louis (Mauritius)', -20.16, 57.50, 'Indian/Mauritius'],
    ['Suva (Fiji)', -18.14, 178.44, 'Pacific/Fiji']
  ];
  var loading = null;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function engine() {
    if (window.VV_PANCHANG) return Promise.resolve();
    return loading || (loading = script('/vendor/astronomy.min.js?v=1').then(function () { return script('/panchang.js?v=2'); }));
  }
  // hours ahead of UTC for an IANA zone at a moment (handles summer time)
  function offOf(zone, d) {
    try {
      var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
        .formatToParts(d).forEach(function (x) { p[x.type] = +x.value; });
      return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(d.getTime() / 60000) * 60000) / 60000) / 60;
    } catch (e) { return 5.5; }
  }
  var W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function local(d, off) { return new Date(d.getTime() + off * 3600e3); } // read with getUTC*
  function tm(d, off) { var x = local(d, off), h = x.getUTCHours(), m = x.getUTCMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); }
  function dayShort(d, off) { var x = local(d, off); return W[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + M[x.getUTCMonth()]; }
  function dayLong(y, m, d) { var x = new Date(Date.UTC(y, m - 1, d)); return WL[x.getUTCDay()] + ', ' + d + ' ' + ML[m - 1] + ' ' + y; }
  function dur(ms) { var m = Math.round(ms / 60000); return (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min'; }
  // the moment the Sun enters sidereal Makara (270°) in January of year y (it is always 13 to 16 January in our era)
  function moment(y) {
    var P = window.VV_PANCHANG, f = function (t) { var v = P.at(new Date(t)).sidSun - 270; return ((v + 540) % 360) - 180; };
    var a = Date.UTC(y - 1, 11, 20), b = Date.UTC(y, 1, 10);
    for (var i = 0; i < 60; i++) { var c = (a + b) / 2; if (f(c) < 0) a = c; else b = c; }
    return new Date((a + b) / 2);
  }
  function calc(y, lat, lon, zone, fixedOff) {
    var P = window.VV_PANCHANG, mo = moment(y), off = fixedOff != null ? fixedOff : offOf(zone, mo);
    var L = local(mo, off), dy = L.getUTCFullYear(), dm = L.getUTCMonth() + 1, dd = L.getUTCDate();
    var o = P.compute(dy, dm, dd, lat, lon, off);
    if (!o) return { polar: true, mo: mo, off: off };
    var start;
    if (mo < o.rise) start = o.rise;
    else if (mo < o.set) start = mo;
    else { var n = new Date(Date.UTC(dy, dm - 1, dd + 1)); dy = n.getUTCFullYear(); dm = n.getUTCMonth() + 1; dd = n.getUTCDate(); o = P.compute(dy, dm, dd, lat, lon, off); if (!o) return { polar: true, mo: mo, off: off }; start = o.rise; }
    var ghati = (o.set - o.rise) / 30, mahaEnd = new Date(Math.min(start.getTime() + 5 * ghati, o.set.getTime()));
    return { mo: mo, off: off, y: dy, m: dm, d: dd, rise: o.rise, set: o.set, start: start, end: o.set, mahaEnd: mahaEnd, night: start.getTime() !== mo.getTime() };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function saved() { try { var v = JSON.parse(localStorage.getItem('vv2-loc')); return v && isFinite(v.lat) && isFinite(v.lon) ? v : null; } catch (e) { return null; } }
  function mount(el) {
    if (!el) return;
    var now = new Date(), y0 = now.getUTCMonth() >= 1 ? now.getUTCFullYear() + 1 : now.getUTCFullYear(), year = y0;
    var place = null, sv = saved(), last = null; try { last = localStorage.getItem('vv2-pkcity'); } catch (e) {}
    if (sv) place = { name: sv.name || 'Your location', lat: sv.lat, lon: sv.lon, zone: null, off: sv.tz, me: true };
    else { var c = CITIES.filter(function (x) { return x[0] === last; })[0] || CITIES[0]; place = { name: c[0], lat: c[1], lon: c[2], zone: c[3] }; }
    el.innerHTML = '<div class="pk"><div class="pkbar"><label class="pkl" for="pkCity">Place</label><select id="pkCity"></select>' +
      '<button type="button" class="pkme" id="pkMe">📍 Use my location</button></div>' +
      '<div class="pkyrs" role="group" aria-label="Year">' + [y0, y0 + 1, y0 + 2].map(function (y) { return '<button type="button" data-y="' + y + '"' + (y === year ? ' aria-pressed="true"' : '') + '>' + y + '</button>'; }).join('') + '</div>' +
      '<div class="pkout" id="pkOut" aria-live="polite"><p class="note">Working it out…</p></div></div>';
    var sel = el.querySelector('#pkCity'), out = el.querySelector('#pkOut'), me = el.querySelector('#pkMe');
    function fill() {
      sel.innerHTML = (place.me ? '<option value="me" selected>📍 ' + esc(place.name) + '</option>' : '') +
        CITIES.map(function (c, i) { return '<option value="' + i + '"' + (!place.me && c[0] === place.name ? ' selected' : '') + '>' + esc(c[0]) + '</option>'; }).join('');
    }
    function show() {
      engine().then(function () {
        var r = calc(year, place.lat, place.lon, place.zone, place.zone ? null : place.off);
        if (r.polar) { out.innerHTML = '<p>The Sun does not rise or set here on that day, so there is no Punya Kaal to show. The Sun enters Makara at ' + tm(r.mo, r.off) + ', ' + dayShort(r.mo, r.off) + '.</p>'; return; }
        var zn = place.zone ? place.zone.replace(/_/g, ' ') : 'your phone’s time', tzl = place.zone === 'Asia/Kolkata' ? 'Indian time' : 'local time';
        out.innerHTML =
          '<p class="pkday">🪁 <b>' + dayLong(r.y, r.m, r.d) + '</b> in ' + esc(place.name) + '</p>' +
          '<div class="pkgrid">' +
          '<div class="pkc pkmaha"><span>Maha Punya Kaal</span><b>' + tm(r.start, r.off) + ' to ' + tm(r.mahaEnd, r.off) + '</b><i>' + dur(r.mahaEnd - r.start) + ', the most auspicious part</i></div>' +
          '<div class="pkc"><span>Punya Kaal</span><b>' + tm(r.start, r.off) + ' to ' + tm(r.end, r.off) + '</b><i>' + dur(r.end - r.start) + '</i></div>' +
          '<div class="pkc"><span>Sun enters Makara</span><b>' + tm(r.mo, r.off) + ', ' + dayShort(r.mo, r.off) + '</b><i>' + (r.night ? 'at night, so the festival is kept from the next sunrise' : 'in daylight, so Punya Kaal starts at this moment') + '</i></div>' +
          '<div class="pkc"><span>Sunrise · Sunset</span><b>' + tm(r.rise, r.off) + ' · ' + tm(r.set, r.off) + '</b><i>' + esc(tzl) + (place.zone && place.zone !== 'Asia/Kolkata' ? ' (' + esc(zn) + ')' : '') + '</i></div>' +
          '</div><p class="note pkn">Worked out on your phone from the positions of the Sun, the way Drik panchangs do it. Families and temples sometimes follow a printed almanac that differs by a few minutes.</p>';
      }).catch(function () { out.innerHTML = '<p class="note">Could not load the calculator. Please check your internet and reload the page.</p>'; });
    }
    fill(); show();
    sel.onchange = function () {
      if (sel.value === 'me') return;
      var c = CITIES[+sel.value]; place = { name: c[0], lat: c[1], lon: c[2], zone: c[3] }; try { localStorage.setItem('vv2-pkcity', c[0]); } catch (e) {}
      fill(); show();
    };
    el.querySelector('.pkyrs').onclick = function (e) {
      var b = e.target.closest('[data-y]'); if (!b) return; year = +b.dataset.y;
      el.querySelectorAll('.pkyrs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); show();
    };
    me.onclick = function () {
      if (!navigator.geolocation) { me.textContent = 'Location not available'; return; }
      me.disabled = true; me.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var lat = Math.round(p.coords.latitude * 100) / 100, lon = Math.round(p.coords.longitude * 100) / 100, zone = null;
        try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) {}
        place = { name: 'Your location', lat: lat, lon: lon, zone: zone, off: -new Date().getTimezoneOffset() / 60, me: true };
        try { localStorage.setItem('vv2-loc', JSON.stringify({ lat: lat, lon: lon, name: 'Your location', tz: place.off })); } catch (e) {}
        me.disabled = false; me.textContent = '📍 Use my location'; fill(); show();
      }, function () { me.disabled = false; me.textContent = '📍 Try again'; }, { timeout: 12000, maximumAge: 6e5 });
    };
  }
  window.VVPunya = { mount: mount, calc: calc, moment: moment, engine: engine };
})();
