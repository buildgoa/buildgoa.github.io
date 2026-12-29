/* Vidyavana home page: the exam door. Finds an exam while you type, and remembers the exam you chose in Vidyavana Exams.
   Reads what the exam pages keep on this phone (vv2-exam, vv2-prac). Nothing is sent anywhere.
   /place (functions/place.js) tells this browser the visitor's state, to show one exam of that state. It is kept on this phone only (vv2-st). */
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

  // the exam names: the three nearest big exams, then JEE, with the days left. The list and the dates are put into the page by tools/build_pages.py
  try {
    var D = JSON.parse(document.getElementById('dxD').textContent), row0 = box.querySelector('.dch').children, day = function (s) { return Date.parse(s + 'T00:00:00Z'); };
    var near = function (L) { // [sort day, words] of the first exam date that is not over
      var b = null; L.forEach(function (d) {
        var a = d[0], z = d[1] || a, t, end, w, n;
        if (a.length < 8) { t = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, 28); end = Date.UTC(+a.slice(0, 4), +a.slice(5, 7), 0); w = MON[+a.slice(5, 7) - 1]; }
        else { t = day(a); end = day(z); n = Math.round((t - NOW) / 864e5); w = n > 1 ? n + ' days' : n === 1 ? 'tomorrow' : end > t ? 'on now' : 'today'; }
        if (end >= NOW && (!b || t < b[0])) b = [t, w];
      }); return b;
    };
    var up = function (L) { return L.map(function (x) { return { i: x[0], n: x[1], b: near(x[2]) }; }).filter(function (x) { return x.b; }).sort(function (a, b) { return a.b[0] - b.b[0]; }); };
    var put = function (a, x) { a.href = 'exams/' + x.i + '/'; a.firstElementChild.textContent = x.n; a.lastElementChild.textContent = x.b[1]; };
    var on = 0, N = up(D.x).filter(function (x) { return x.b[1] !== 'on now' || !on++; }), same = { TS: 'TG', OR: 'OD', CT: 'CG', UT: 'UK', UA: 'UK' };
    D.x.forEach(function (x) { if (!near(x[2])) N.push({ i: x[0], n: x[1], b: [0, 'dates soon'] }); }); // only when too few dates are left
    // the third place goes to the nearest exam of the visitor's own state: the state they chose, or a guess that they can correct
    var SEL = document.getElementById('dxS');
    var show = function (st) {
      st = same[st] || st || ''; var S = D.s[st], a = S && (up(S)[0] || { i: S[0][0], n: S[0][1], b: [0, 'dates soon'] });
      N.slice(0, 3).forEach(function (x, i) { put(row0[i], x); }); if (a) put(row0[2], a); SEL.value = S ? st : st ? '-' : '';
    };
    var P0 = get('vv2-st'), today = new Date(NOW).toISOString().slice(0, 10), keep = function (o) { P0 = o; try { localStorage.setItem('vv2-st', JSON.stringify(o)); } catch (e) {} show(o.s); }; show(P0 && P0.s);
    SEL.onchange = function () { keep({ s: SEL.value, me: 1 }); };
    if (!P0 || !P0.me && P0.d !== today) fetch('/place', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : 0; }).then(function (o) { if (o && !(P0 && P0.me)) keep({ s: o.s, d: today }); }).catch(function () {});
    var j = up(D.j)[0]; if (j) put(row0[3], j); else row0[3].lastElementChild.textContent = 'dates soon';
  } catch (e) {}

  // someone who has already chosen an exam sees it here, with the days left
  var pr = get('vv2-prac'), id = get('vv2-exam') || pr && pr.plan && pr.plan.x; if (!id) return;
  load().then(function (J) {
    var x = J.x.filter(function (z) { return z.i === id; })[0]; if (!x || document.activeElement === Q || Q.value) return;
    var b = next(x), h = document.getElementById('dxT'), ch = box.querySelector('.dch'), SL = box.querySelector('.dst'), SU = box.querySelector('.dsum'), my = document.createElement('div'), row = document.createElement('p'); h.innerHTML = '<a href="exams/">Your exam</a>';
    my.className = 'dmy'; my.innerHTML = '<b>' + esc(short(x.n)) + '</b><span>' + (b ? when(b) : 'New dates are not out yet') + '</span>';
    row.className = 'dch dgr'; row.innerHTML = '<a class="btn dgo" href="exams/">Continue</a><button type="button" class="dalt">Another exam</button>';
    F.hidden = ch.hidden = SL.hidden = SU.hidden = true; box.insertBefore(my, F); box.insertBefore(row, F);
    row.querySelector('button').onclick = function () { my.remove(); row.remove(); h.innerHTML = '<a href="exams/">Entrance and competitive exams</a>'; F.hidden = ch.hidden = SL.hidden = SU.hidden = false; Q.focus(); };
  }).catch(function () {});
})();
