/* "Why does the Sun turn north?" — an animated wheel of the 12 rashis with the shortest-day point drifting
   against the stars over the centuries. Year slider + play. Uses Astronomy Engine (solstice) and panchang.js
   (sidereal Sun, Lahiri) through VVPunya.engine(). Use: VVUttara.mount(el). */
(function () {
  var R = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
  var ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  // angle on the wheel: sidereal longitude 0 (Mesha) at the right, going anticlockwise; Makara ends up at the top-left
  function xy(lon, r) { var a = (lon - 180) * Math.PI / 180; return [160 + r * Math.cos(a), 160 - r * Math.sin(a)]; }
  function arc(l1, l2, r1, r2) {
    var a = xy(l1, r2), b = xy(l2, r2), c = xy(l2, r1), d = xy(l1, r1);
    return 'M' + a + 'A' + r2 + ' ' + r2 + ' 0 0 0 ' + b + 'L' + c + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + d + 'Z';
  }
  function dstr(d) { return d.getUTCDate() + ' ' + ML[d.getUTCMonth()]; }
  function mount(box) {
    if (!box) return;
    box.innerHTML = '<div class="ut"><svg viewBox="-14 -18 348 352" role="img" aria-label="The wheel of twelve rashis, with the Sun entering Makara and the shortest-day point"></svg>' +
      '<div class="utc"><button type="button" class="utp" aria-label="Play">▶</button><input type="range" min="285" max="3000" step="1" value="2026" aria-label="Year"><b class="uty">2026</b></div>' +
      '<p class="uto" aria-live="polite">Loading…</p>' +
      '<div class="utj">' + [[285, '285 CE'], [1863, '1863'], [2026, 'Today'], [2500, '2500']].map(function (x) { return '<button type="button" data-y="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    var svg = box.querySelector('svg'), rg = box.querySelector('input'), yb = box.querySelector('.uty'), out = box.querySelector('.uto'), play = box.querySelector('.utp');
    // the fixed wheel of the stars
    for (var i = 0; i < 12; i++) {
      var hot = i === 8 || i === 9;
      el('path', { d: arc(i * 30, i * 30 + 30, 92, 140), fill: i === 9 ? 'rgba(214,174,92,.45)' : hot ? 'rgba(214,174,92,.18)' : (i % 2 ? 'rgba(15,42,34,.06)' : 'rgba(15,42,34,.12)'), stroke: 'rgba(15,42,34,.25)', 'stroke-width': .6, class: 'utseg' }, svg);
      var p = xy(i * 30 + 15, 116), t = el('text', { x: p[0], y: p[1] + 4, 'text-anchor': 'middle', 'font-size': i === 9 ? 11.5 : 9.5, 'font-weight': i === 9 ? 700 : 500, class: 'uttx' }, svg);
      t.textContent = R[i];
    }
    for (i = 0; i < 70; i++) { var sp = xy(i * 137.5 % 360, 146 + (i * 7) % 12); el('circle', { cx: sp[0], cy: sp[1], r: i % 5 ? .8 : 1.3, class: 'utst' }, svg); }
    // Earth in the middle, the Sun on the edge of Makara, and the drifting shortest-day marker
    el('circle', { cx: 160, cy: 160, r: 15, fill: '#3d7ea6' }, svg); el('path', { d: 'M150 154q8-6 14 0t10 6M149 166q7 4 13-1', stroke: '#6fb07a', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, svg);
    var mk = xy(270, 86), mkO = xy(270, 150);
    el('line', { x1: 160, y1: 160, x2: mkO[0], y2: mkO[1], stroke: '#b0802a', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, svg);
    var sun = xy(270, 74); el('circle', { cx: sun[0], cy: sun[1], r: 11, fill: '#f6c445', stroke: '#e07b2e', 'stroke-width': 2 }, svg);
    var sl = el('text', { x: sun[0], y: sun[1] + 25, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, class: 'utsk' }, svg); sl.textContent = 'Sun enters Makara';
    var sol = el('line', { x1: 160, y1: 160, stroke: '#2b7a57', 'stroke-width': 2.4 }, svg), solD = el('circle', { r: 5.5, fill: '#2b7a57' }, svg);
    var solT = el('text', { 'font-size': 9.5, 'font-weight': 700, fill: '#2b7a57', 'text-anchor': 'middle' }, svg);
    var gap = el('path', { fill: 'none', stroke: '#2b7a57', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }, svg);
    var cache = {};
    function draw(y) {
      var P = window.VV_PANCHANG, A = window.Astronomy;
      var c = cache[y] || (cache[y] = (function () {
        var s = A.Seasons(y).dec_solstice.date, m = window.VVPunya.moment(y + 1), ay = P.ayanamsa(A.MakeTime(m));
        return { s: s, m: m, ay: ay, days: Math.round((m - s) / 864e5) };
      })());
      var L = 270 - c.ay, a = xy(L, 150), b = xy(L, 160);
      sol.setAttribute('x2', a[0]); sol.setAttribute('y2', a[1]); solD.setAttribute('cx', a[0]); solD.setAttribute('cy', a[1]);
      var lt = xy(L, 172); solT.setAttribute('x', lt[0]); solT.setAttribute('y', lt[1] + 3); solT.textContent = c.ay < 3 ? 'Shortest day (same spot)' : 'Shortest day';
      if (c.ay > 1) { var g1 = xy(270, 150), g2 = xy(L, 150); gap.setAttribute('d', 'M' + g1 + 'A150 150 0 0 1 ' + g2); } else gap.setAttribute('d', '');
      yb.textContent = y < 1000 ? y + ' CE' : y;
      var old = y < 1582 ? ' (dates in today’s calendar)' : '';
      out.innerHTML = c.days < 1 ? '<b>' + yb.textContent + ':</b> the shortest day and the Sun’s entry into Makara fall together, on <b>' + dstr(c.s) + '</b>' + old + '. Uttarayana and Makar Sankranti are the same day.'
        : '<b>' + yb.textContent + ':</b> shortest day <b>' + dstr(c.s) + '</b>, Sun enters Makara <b>' + dstr(c.m) + '</b>' + old + '. The gap is <b>' + c.days + ' days</b>.';
    }
    var timer = null;
    function stop() { clearInterval(timer); timer = null; play.textContent = '▶'; play.setAttribute('aria-label', 'Play'); }
    function go(y) { rg.value = y; draw(+y); }
    window.VVPunya.engine().then(function () {
      draw(2026);
      rg.oninput = function () { stop(); draw(+rg.value); };
      box.querySelector('.utj').onclick = function (e) { var b = e.target.closest('[data-y]'); if (b) { stop(); go(+b.dataset.y); } };
      play.onclick = function () {
        if (timer) return stop();
        var y = +rg.value >= 2990 ? 285 : +rg.value; play.textContent = '❚❚'; play.setAttribute('aria-label', 'Pause');
        timer = setInterval(function () { y = Math.min(3000, y + 15); go(y); if (y >= 3000) stop(); }, 60);
      };
    }).catch(function () { out.textContent = 'Could not load the animation. Please check your internet and reload.'; });
  }
  window.VVUttara = { mount: mount };
})();
