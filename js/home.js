/* Vidyavana home page: the exam door. Finds an exam while you type, and remembers the exam you chose in Vidyavana Exams.
   Reads what the exam pages keep on this phone (vv2-exam, vv2-prac). Nothing is sent anywhere. */
(function () {
  'use strict';
  var box = document.getElementById('doorX'), F = document.getElementById('dxF'); if (!box || !F) return;
  var Q = document.getElementById('dxQ'), R = document.getElementById('dxR'), P, at = -1;
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); }
  function load() { return P || (P = fetch('data/exam-index.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { P = null; throw e; })); }
  var ist = new Date(Date.now() + 5.5 * 36e5), NOW = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()), MON = 'January February March April May June July August September October November December'.split(' ');
  function next(x) { var b = null; x.e.forEach(function (e) { (e[2] || []).forEach(function (d) { var t = Date.parse(d + 'T00:00:00Z'); if (t >= NOW && (!b || t < b.t)) b = { t: t, n: e[1] }; }); }); return b; }
  function when(b) { var d = new Date(b.t), n = Math.round((b.t - NOW) / 864e5); return esc(b.n) + ': ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ', <strong>' + (n ? n === 1 ? 'tomorrow' : 'in ' + n + ' days' : 'today') + '</strong>'; }
  function short(n) { return n.replace(/ \([^()]+\)$/, ''); }

  function find(J, q) {
    var w = norm(q).split(' ').filter(Boolean); if (!w.length) return [];
    return J.s.filter(function (s) { return s[0] === 'exam'; }).map(function (s) {
      var h = norm([s[1], s[2], s[3], s[5]].join(' ')).split(' '), pt = 0;
      for (var i = 0; i < w.length; i++) { var b = 0; h.forEach(function (z) { b = Math.max(b, z === w[i] ? 3 : z.indexOf(w[i]) === 0 ? 2 : w[i].length > 2 && z.indexOf(w[i]) > 0 ? 1 : 0); }); if (!b) return null; pt += b; }
      return { s: s, p: pt + (norm(s[1]).indexOf(w.join(' ')) === 0 ? 5 : 0) };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p; }).slice(0, 4).map(function (z) { return z.s; });
  }
  function all(q) { return 'exams/#find=' + encodeURIComponent(q); }
  function draw() {
    var q = Q.value.trim(); at = -1; if (!q) { R.innerHTML = ''; return; }
    load().then(function (J) {
      if (Q.value.trim() !== q) return;
      R.innerHTML = find(J, q).map(function (s) { var x = J.x.filter(function (z) { return s[4].indexOf('/' + z.i + '/') >= 0; })[0], b = x && next(x); return '<a href="' + esc(s[4].slice(1)) + '"><b>' + esc(short(s[1])) + '</b>' + (b ? '<small>' + when(b) + '</small>' : '') + '</a>'; }).join('') + '<a href="' + esc(all(q)) + '"><small>Search topics and mock tests for “' + esc(q) + '”</small></a>';
    }).catch(function () { R.innerHTML = '<a href="exams/"><small>The list could not load. Open all exams</small></a>'; });
  }
  Q.addEventListener('focus', function () { load().catch(function () {}); });
  Q.addEventListener('input', draw);
  Q.addEventListener('keydown', function (e) {
    var l = R.querySelectorAll('a'); if (e.key === 'Escape') { R.innerHTML = ''; return; } if (!l.length || e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : l.length - 1) + (at < 0 && e.key === 'ArrowUp' ? 1 : 0)) % l.length; l.forEach(function (a, i) { a.classList.toggle('on', i === at); });
  });
  document.addEventListener('pointerdown', function (e) { if (!F.contains(e.target)) R.innerHTML = ''; });
  F.addEventListener('submit', function (e) { e.preventDefault(); var q = Q.value.trim(), a = R.querySelector('a.on') || R.querySelector('a'); location.href = a ? a.href : q ? all(q) : 'exams/'; });

  // someone who has already chosen an exam sees it here, with the days left
  var pr = get('vv2-prac'), id = get('vv2-exam') || pr && pr.plan && pr.plan.x; if (!id) return;
  load().then(function (J) {
    var x = J.x.filter(function (z) { return z.i === id; })[0]; if (!x || document.activeElement === Q || Q.value) return;
    var b = next(x), h = document.getElementById('dxT'), ch = box.querySelector('.dch'), my = document.createElement('div'), row = document.createElement('p'); h.innerHTML = '<a href="exams/">Your exam</a>';
    my.className = 'dmy'; my.innerHTML = '<b>' + esc(short(x.n)) + '</b><span>' + (b ? when(b) : 'New dates are not out yet') + '</span>';
    row.className = 'dch dgr'; row.innerHTML = '<a class="btn dgo" href="exams/">Continue</a><button type="button" class="dalt">Another exam</button>';
    F.hidden = ch.hidden = true; box.insertBefore(my, F); box.insertBefore(row, F);
    row.querySelector('button').onclick = function () { my.remove(); row.remove(); h.innerHTML = '<a href="exams/">Preparing for an exam?</a>'; F.hidden = ch.hidden = false; Q.focus(); };
  }).catch(function () {});
})();
