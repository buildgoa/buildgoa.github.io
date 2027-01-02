/* Vidyavana question paper maker (/practice/paper/). Free, no sign-in, no AI: questions come from practice-gen.js and data/practice-bank.json.
   Everything stays on this device (localStorage vv2-paper). A shared link carries only the settings and question numbers, never the maker's own questions. */
(function () {
  'use strict';
  var app = document.getElementById('pm'); if (!app) return;
  var G = window.VVGen, C = window.VVP, LANG = document.documentElement.lang, W = C.w[LANG], KEY = 'vv2-paper', BANK = [], CUR = [], TR = {}, NAME = { en: 'English', hi: 'हिन्दी', mr: 'मराठी' };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var P = Object.assign({ n: {}, title: '', sub: '', lang: LANG, two: false, marks: 1, neg: 0, time: 0, cols: 2, sets: 1, omr: false, why: false, q: [], own: [] }, load());
  if (!NAME[P.lang]) P.lang = LANG;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eo(s) { return esc(s).replace(/&lt;(\/?su[bp])&gt;/g, '<$1>'); } // small raised and lowered numbers in science choices
  function mine(id) { return id.slice(0, 2) === 'o:'; } // the maker's own question (not the topic "odd")
  function rnd(n) { return Math.floor(Math.random() * n); }
  function mix(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = r ? Math.floor(r() * (i + 1)) : rnd(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function f(s, a) { return s.replace(/\{(\d)\}/g, function (_, i) { return a[i]; }); }
  function topic(k) { return C.t.filter(function (t) { return t.k === k; })[0]; }
  function has(k) { return k === 'current' ? CUR.filter(function (c) { return !c.t; }).length : k === 'biharnow' ? CUR.filter(function (c) { return c.t === k; }).length : topic(k).m ? 100 : BANK.filter(function (q) { return q.t === k; }).length; }
  function stat(e) { try { if ((window.VV_OFF ? window.VV_OFF() : localStorage.getItem('vv2-staff')) || !/(^|\.)vidyavanagurukul\.in$/.test(location.hostname)) return; var c = {}; c[e] = 1; navigator.sendBeacon('https://vidya.vidyavana.workers.dev/stat', new Blob([JSON.stringify({ c: c })], { type: 'text/plain' })); } catch (x) {} }

  /* ---------- choosing questions ---------- */
  function text(id) { return G.make(id).q; }
  function pick(k, n, not) { // n new questions of one topic, no two alike
    var o = [], seen = {}; (not || []).forEach(function (i) { if (!mine(i)) { seen[i] = 1; seen[text(i)] = 1; } });
    if (topic(k).m) { var pats = {}, tries = 0; while (o.length < n && tries++ < 4000) { var id = k + ':' + (1 + rnd(9e8)), z = G.make(id); if (seen[z.q]) continue; if (tries < 1500 && (pats[z.v] || 0) > o.length / G.patterns(k)) continue; pats[z.v] = (pats[z.v] || 0) + 1; seen[z.q] = 1; o.push(id); } return o; }
    var l = k === 'current' ? CUR.filter(function (c) { return !c.t; }).map(function (c) { return 'c:' + c.i; }) : k === 'biharnow' ? CUR.filter(function (c) { return c.t === k; }).map(function (c) { return 'c:' + c.i; }) : BANK.map(function (q, i) { return q.t === k ? 'b:' + i : ''; }).filter(Boolean);
    return mix(l.filter(function (i) { return !seen[i]; })).slice(0, n);
  }
  function fresh() { P.q = []; C.t.forEach(function (t) { if (P.n[t.k]) P.q = P.q.concat(pick(t.k, P.n[t.k], P.q)); }); P.q = P.q.concat(P.own.map(function (_, i) { return 'o:' + i; })); save(); }
  function total() { var s = 0; Object.keys(P.n).forEach(function (k) { s += P.n[k]; }); return s; }

  /* ---------- languages: the sentence tables are loaded only when the paper needs them ---------- */
  function need(l) {
    if (l === 'en' || TR[l]) return Promise.resolve();
    function js(u) { return new Promise(function (a, b) { var s = document.createElement('script'); s.src = u; s.onload = a; s.onerror = b; document.head.appendChild(s); }); }
    return (window.VVTr ? Promise.resolve() : js(C.tr)).then(function () { return js(C.lang[l]); }).then(function () { TR[l] = window.VVTr(window.VVL, G); });
  }
  function make(id, l) { if (mine(id)) { var o = P.own[+id.slice(2)]; return o && { q: esc(o.q).replace(/\n/g, '<br>'), o: o.o, a: o.a, s: [], own: 1, lines: o.l }; } var q = G.make(id); return l === 'en' ? q : TR[l].q(q); }

  /* ---------- first screen ---------- */
  function setup() {
    var secs = Object.keys(W.sec), h = '<div class="pcard"><h2>' + W.what + '</h2><p class="pch">' + C.quick.map(function (q, i) { return '<button data-q="' + i + '">' + W.quick[i] + '</button>'; }).join('') + '</p><p class="note">' + W.whatn + '</p>' +
      secs.map(function (s) { var l = C.t.filter(function (t) { return t.s === s && has(t.k); }), n = l.reduce(function (p, t) { return p + (P.n[t.k] || 0); }, 0); return '<details class="pmd"' + (n || s === 'maths' ? ' open' : '') + '><summary>' + W.sec[s] + '<b>' + (n ? '&nbsp;· ' + n : '') + '</b></summary><div class="pmt2">' + l.map(function (t) { var c = P.n[t.k] || 0; return '<div class="pmr"><span>' + esc(t.n[LANG]) + '</span><span class="pst"><button data-k="' + t.k + '" data-d="-5" aria-label="' + W.less + ': ' + esc(t.n[LANG]) + '"' + (c ? '' : ' disabled') + '>−</button><b>' + c + '</b><button data-k="' + t.k + '" data-d="5" aria-label="' + W.more + ': ' + esc(t.n[LANG]) + '">+</button></span></div>'; }).join('') + '</div></details>'; }).join('') + '</div>' +
      '<div class="pcard"><h2>' + W.own + '</h2><p>' + W.ownp + '</p>' + (P.own.length ? '<ul class="pol2">' + P.own.map(function (o, i) { return '<li><span>' + esc(o.q.slice(0, 80)) + '</span> <button class="plink" data-e="' + i + '">' + W.edit + '</button> <button class="plink" data-r="' + i + '">' + W.del + '</button></li>'; }).join('') + '</ul>' : '') + '<p><button class="btn ghost" data-add="1">' + W.add + '</button></p></div>' +
      '<div class="pcard"><h2>' + W.look + '</h2><label class="pf">' + W.title + '<input data-f="title" maxlength="80" placeholder="' + W.titlex + '" value="' + esc(P.title) + '"></label><label class="pf">' + W.sub + '<input data-f="sub" maxlength="80" placeholder="' + W.subx + '" value="' + esc(P.sub) + '"></label>' +
      '<div class="pfl"><label class="pf">' + W.lang + '<select data-f="lang">' + Object.keys(NAME).map(function (l) { return '<option value="' + l + '"' + (P.lang === l ? ' selected' : '') + '>' + NAME[l] + '</option>'; }).join('') + '</select></label><label class="pf">' + W.marks + '<select data-f="marks" data-num="1">' + opt([1, 2, 3, 4, 5], P.marks) + '</select></label><label class="pf">' + W.neg + '<select data-f="neg" data-num="1">' + [[0, W.none], [.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [1, '1']].map(function (x) { return '<option value="' + x[0] + '"' + (Math.abs(P.neg - x[0]) < .01 ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label><label class="pf">' + W.time + '<select data-f="time" data-num="1"><option value="0">' + W.auto + '</option>' + opt([15, 20, 30, 45, 60, 90, 120, 180], P.time) + '</select></label></div>' +
      [['two', W.two], ['omr', W.omr], ['why', W.why]].map(function (x) { return '<label class="pck"' + (x[0] === 'two' && P.lang === 'en' ? ' hidden' : '') + '><input type="checkbox" data-f="' + x[0] + '"' + (P[x[0]] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '<label class="pck"><input type="checkbox" data-sets="1"' + (P.sets > 1 ? ' checked' : '') + '><span>' + W.sets + '</span></label></div>' +
      '<p class="pgo2"' + (total() + P.own.length ? '' : ' hidden') + '><button class="btn" data-make="1"' + (total() + P.own.length ? '' : ' disabled') + '>' + f(W.make, [total() + P.own.length]) + '</button></p><p class="note">' + W.keep + '</p>';
    var y = window.scrollY; app.innerHTML = h; window.scrollTo(0, y);
    on('[data-q]', function (b) { P.n = Object.assign({}, C.quick[+b.dataset.q]); save(); setup(); });
    on('[data-k]', function (b) { var k = b.dataset.k, v = (P.n[k] || 0) + +b.dataset.d; v = Math.max(0, Math.min(v, has(k), (P.n[k] || 0) + 100 - total())); if (v) P.n[k] = v; else delete P.n[k]; save(); setup(); var e = app.querySelector('[data-k="' + k + '"][data-d="' + b.dataset.d + '"]'); if (e) e.focus({ preventScroll: true }); });
    on('[data-add]', function () { ownForm(-1); }); on('[data-e]', function (b) { ownForm(+b.dataset.e); }); on('[data-r]', function (b) { P.own.splice(+b.dataset.r, 1); P.q = []; save(); setup(); });
    app.querySelectorAll('[data-f]').forEach(function (e) { e.oninput = function () { P[e.dataset.f] = e.type === 'checkbox' ? e.checked : e.dataset.num ? +e.value : e.value; save(); if (e.dataset.f === 'lang') setup(); }; });
    app.querySelector('[data-sets]').onchange = function (e) { P.sets = e.target.checked ? 2 : 1; save(); };
    on('[data-make]', function () { fresh(); stat('paper-made'); sheet(true); });
  }
  function opt(l, v) { return l.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join(''); }
  function on(s, g) { app.querySelectorAll(s).forEach(function (b) { b.onclick = function () { g(b); }; }); }
  function ownForm(i, back) {
    var o = P.own[i] || { q: '', o: ['', '', '', ''], a: 0, l: 3 }, ml = o.o.length > 0;
    app.innerHTML = '<div class="pcard"><h2>' + W.own + '</h2><label class="pf">' + W.oq + '<textarea rows="3" maxlength="600" id="oq">' + esc(o.q) + '</textarea></label><p class="pch" role="radiogroup"><button data-ty="1" aria-pressed="' + ml + '">' + W.ch4 + '</button><button data-ty="0" aria-pressed="' + !ml + '">' + W.written + '</button></p><div id="o4"' + (ml ? '' : ' hidden') + '><p class="note">' + W.tick + '</p>' + [0, 1, 2, 3].map(function (j) { return '<label class="po4"><input type="radio" name="oa" value="' + j + '"' + (o.a === j ? ' checked' : '') + ' aria-label="' + W.right + ' ' + 'ABCD'[j] + '"><input maxlength="160" placeholder="' + 'ABCD'[j] + '" value="' + esc(o.o[j] || '') + '" data-o4="' + j + '"></label>'; }).join('') + '</div><label class="pf" id="ol"' + (ml ? ' hidden' : '') + '>' + W.lines + '<select>' + opt([1, 2, 3, 5, 8, 12], o.l || 3) + '</select></label><p class="pr" id="oer" role="alert"></p><p><button class="btn" data-ok="1">' + W.save + '</button> <button class="btn ghost" data-no="1">' + W.cancel + '</button></p></div>';
    app.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); var type = ml;
    on('[data-ty]', function (b) { type = b.dataset.ty === '1'; app.querySelectorAll('[data-ty]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); app.querySelector('#o4').hidden = !type; app.querySelector('#ol').hidden = type; });
    on('[data-no]', function () { back ? sheet() : setup(); });
    on('[data-ok]', function () {
      var q = app.querySelector('#oq').value.trim(), l = [].map.call(app.querySelectorAll('[data-o4]'), function (e) { return e.value.trim(); }), er = !q ? W.er1 : type && l.some(function (x) { return !x; }) ? W.er2 : type && l.filter(function (x, j) { return l.indexOf(x) !== j; }).length ? W.er3 : ''; if (er) { app.querySelector('#oer').textContent = er; return; }
      var v = { q: q, o: type ? l : [], a: type ? +app.querySelector('[name=oa]:checked').value : -1, l: +app.querySelector('#ol select').value }; if (i < 0 || !P.own[i]) { P.own.push(v); if (back) P.q.push('o:' + (P.own.length - 1)); } else P.own[i] = v; save(); back ? sheet() : setup();
    });
  }

  /* ---------- the paper ---------- */
  function setOf(s) { // Set A as made; Set B in another order, with the choices of written questions moved too
    var wr = function (id) { return mine(id) && !P.own[+id.slice(2)].o.length; }, A = P.q.filter(function (i) { return !wr(i); }), Z = P.q.filter(wr); // written answers come last in both sets
    if (!s) return A.concat(Z).map(function (id) { return { id: id, p: [0, 1, 2, 3] }; }); var r = G.rng(G.hash(P.q.join()) + s * 101);
    return mix(A, r).concat(Z).map(function (id) { return { id: id, p: /^[bc]:/.test(id) ? mix([0, 1, 2, 3], r) : [0, 1, 2, 3] }; });
  }
  function qhtml(x, i, scr) {
    var q = make(x.id, P.lang), e = P.two && P.lang !== 'en' && !mine(x.id) ? make(x.id, 'en') : null, L = 'ABCD', lo = 0; if (!q) return '';
    if (e && e.q === q.q) e = e.o.join() === q.o.join() ? null : e;
    var o = x.p.map(function (j) { var a = q.o[j], b = e && e.o[j] !== a ? e.o[j] : ''; lo = Math.max(lo, (a + (b ? ' / ' + b : '')).replace(/<[^>]*>/g, '').length); return '<li>' + eo(a) + (b ? ' <i lang="en">/ ' + eo(b) + '</i>' : '') + '</li>'; });
    return '<div class="qq"><b class="qn">' + (i + 1) + '.</b><div class="qb"><div class="qx">' + q.q + '</div>' + (e && e.q !== q.q ? '<div class="qx qe" lang="en">' + e.q + '</div>' : '') + (q.o.length ? '<ol class="qo' + (lo > 34 ? ' w' : lo > 14 ? ' m' : '') + '">' + o.join('') + '</ol>' : '<div class="ql2">' + Array(q.lines + 1).join('<i></i>') + '</div>') + '</div>' + (scr ? '<span class="qt2"><button data-sw="' + x.id + '" title="' + W.swap + '" aria-label="' + W.swap + ' ' + (i + 1) + '"' + (mine(x.id) ? ' hidden' : '') + '>↻</button><button data-rm="' + x.id + '" title="' + W.del + '" aria-label="' + W.del + ' ' + (i + 1) + '">×</button></span>' : '') + '</div>';
  }
  function minutes(n) { return P.time || Math.max(5, Math.ceil(P.q.reduce(function (p, id) { if (mine(id)) return p + 120; var s = G.make(id).sec; return p + (s === 'maths' ? 72 : s === 'reasoning' ? 60 : /^(sci|mba|pg)$/.test(s) ? 90 : 36); }, 0) / 300) * 5); }
  function sheet(first) {
    P.q = P.q.filter(function (id) { try { return !!(mine(id) ? P.own[+id.slice(2)] : G.make(id)); } catch (e) { return false; } }); // a news question past its last day
    if (!P.q.length) return setup();
    app.innerHTML = '<p class="note">' + W.wait + '</p>'; return need(P.lang).then(function () {
      var U = C.w[P.lang], n = P.q.length, L = 'ABCD', neg = P.neg ? f(U.cut, [P.neg === 1 ? '1' : P.neg === .25 ? '¼' : P.neg === .5 ? '½' : '⅓']) : '', S = []; for (var s = 0; s < P.sets; s++) S.push(setOf(s));
      var head = function (s, t) { return '<header class="ph"><h2>' + esc(P.title || U.titled) + '</h2>' + (P.sub ? '<p>' + esc(P.sub) + '</p>' : '') + (t ? '<h3>' + t + (P.sets > 1 ? ' · ' + U.set + ' ' + 'AB'[s] : '') + '</h3>' : (P.sets > 1 ? '<h3>' + U.set + ' ' + 'AB'[s] + '</h3>' : '') + '<p class="phr"><span>' + f(U.mins, [minutes(n)]) + '</span><span>' + f(U.max, [n * P.marks]) + '</span></p><p class="phn"><span>' + U.name + ' ……………………………………</span><span>' + U.roll + ' ……………</span><span>' + U.date + ' ……………</span></p><p class="phi">' + f(U.each, [P.marks]) + (neg ? ' ' + neg : '') + '</p>') + '</header>'; };
      var html = S.map(function (l, s) { return '<section class="pg">' + head(s) + '<div class="qs' + (P.cols > 1 ? ' c2' : '') + '">' + l.map(function (x, i) { return qhtml(x, i, !s); }).join('') + '<p class="pfoot">' + U.end + ' · vidyavanagurukul.in</p></div></section>'; }).join('');
      if (P.omr) html += '<section class="pg">' + head(0, U.omrh).replace(/ · [^<]*<\/h3>/, '</h3>') + '<p class="phn"><span>' + U.name + ' ……………………………………</span><span>' + U.roll + ' ……………</span>' + (P.sets > 1 ? '<span>' + U.set + ' Ⓐ Ⓑ</span>' : '') + '</p><p class="phi">' + U.omrp + '</p><div class="om">' + S[0].map(function (x, i) { return make(x.id, 'en').o.length ? '<div><b>' + (i + 1) + '</b><i>A</i><i>B</i><i>C</i><i>D</i></div>' : ''; }).join('') + '</div></section>';
      html += '<section class="pg pk">' + head(0, U.key).replace(/ · [^<]*<\/h3>/, '</h3>') + S.map(function (l, s) { return (P.sets > 1 ? '<h4>' + U.set + ' ' + 'AB'[s] + '</h4>' : '') + '<div class="ak">' + l.map(function (x, i) { var q = make(x.id, P.lang); return '<span><b>' + (i + 1) + '</b> ' + (q.o.length ? L[x.p.indexOf(q.a)] : '—') + '</span>'; }).join('') + '</div>'; }).join('') + (P.why ? '<h4>' + U.whyh + (P.sets > 1 ? ' (' + U.set + ' A)' : '') + '</h4><ol class="wy">' + S[0].map(function (x) { var q = make(x.id, P.lang); return '<li>' + (q.o.length ? '<b>' + eo(q.o[q.a]) + '</b>' : '—') + (q.s.length ? ': ' + q.s.map(function (t) { return /[.।?!:]$/.test(t.replace(/<[^>]*>/g, '').trim()) ? t : t + (P.lang === 'hi' ? '।' : '.'); }).join(' ') : '') + '</li>'; }).join('') + '</ol>' : '') + '</section>';
      app.innerHTML = '<div class="ptl"><p><button class="btn" data-print="1">' + W.print + '</button> <button class="btn ghost" data-back="1">' + W.change + '</button></p><p class="pch"><button data-new="1">' + W.again + '</button><button data-own2="1">' + W.add + '</button><button data-c2="1">' + (P.cols > 1 ? W.one : W.twoc) + '</button><button data-sh="1">' + W.share + '</button></p><p class="note">' + W.check + '</p></div><div id="sheet" lang="' + P.lang + '">' + html + '</div>';
      if (first) { app.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }
      on('[data-print]', function () { stat('paper-print'); window.print(); }); on('[data-back]', function () { setup(); app.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); on('[data-new]', function () { fresh(); sheet(); }); on('[data-own2]', function () { ownForm(-1, true); }); on('[data-c2]', function () { P.cols = P.cols > 1 ? 1 : 2; save(); keep(); });
      on('[data-rm]', function (b) { P.q.splice(P.q.indexOf(b.dataset.rm), 1); save(); keep(); }); on('[data-sw]', function (b) { var id = b.dataset.sw, i = P.q.indexOf(id), z = G.make(id), n2 = pick(z.topic, 1, P.q)[0]; if (n2) P.q[i] = n2; save(); keep(); });
      on('[data-sh]', share);
    }).catch(function () { app.innerHTML = '<p>' + W.fail + '</p><p><button class="btn" data-back="1">' + W.change + '</button></p>'; on('[data-back]', setup); });
  }
  function keep() { var y = window.scrollY, h = app.offsetHeight; app.style.minHeight = h + 'px'; sheet().then(function () { app.style.minHeight = ''; window.scrollTo(0, y); }); }
  function share() {
    var ids = P.q.filter(function (i) { return !mine(i); }).map(function (id) { var p = id.split(':'); return p[0] === 'b' || p[0] === 'c' ? p[0] + p[1] : p[0] + '-' + (+p[1]).toString(36); }), u = location.origin + location.pathname + '#1/' + [P.lang, +P.two, P.marks, Math.round(P.neg * 100), P.time, P.cols, P.sets, +P.omr, +P.why].join('.') + '/' + ids.join(','); if (!ids.length) return alertBox(W.share0);
    var t = P.title || C.w[P.lang].titled; stat('paper-share'); if (window.VVShare) VVShare({ title: t, text: t + ' · ' + W.sharet, url: u }); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { alertBox(W.copied); }, function () { prompt(W.share, u); }); else prompt(W.share, u);
  }
  function alertBox(t) { var p = app.querySelector('.ptl .note'); if (p) { p.textContent = t; p.setAttribute('role', 'status'); } }
  function open(h) { // a shared paper
    var p = h.split('/'), s = (p[1] || '').split('.'), ids = (p[2] || '').split(',').slice(0, 100).map(function (x) { var m = /^([bc])(\d{1,6})$/.exec(x); if (m) return m[1] + ':' + m[2]; m = /^([a-z]{2,12})-([0-9a-z]{1,7})$/.exec(x); return m && topic(m[1]) && topic(m[1]).m ? m[1] + ':' + parseInt(m[2], 36) : ''; }).filter(function (i) { try { return i && G.make(i); } catch (e) { return false; } });
    if (!ids.length || !NAME[s[0]]) return false; var ok = function (v, l, d) { return l.indexOf(v) >= 0 ? v : d; };
    P.lang = s[0]; P.two = s[1] === '1'; P.marks = ok(+s[2], [1, 2, 3, 4, 5], 1); P.neg = { 0: 0, 25: .25, 33: 1 / 3, 50: .5, 100: 1 }[+s[3]] || 0; P.time = ok(+s[4], [15, 20, 30, 45, 60, 90, 120, 180], 0); P.cols = s[5] === '1' ? 1 : 2; P.sets = s[6] === '2' ? 2 : 1; P.omr = s[7] === '1'; P.why = s[8] === '1'; P.q = ids; P.n = {}; ids.forEach(function (i) { var k = G.make(i).topic; P.n[k] = (P.n[k] || 0) + 1; });
    save(); try { history.replaceState(null, '', location.pathname); } catch (e) {} sheet(true); return true;
  }
  document.querySelectorAll('.plangs a').forEach(function (a) { a.addEventListener('click', function () { P.lang = a.lang; save(); }); });
  function json(r) { if (!r.ok) throw 0; return r.json(); }
  Promise.all([fetch('/data/practice-bank.json?v=57').then(json), fetch('/data/current.json', { cache: 'no-cache' }).then(json).catch(function () { return { q: [] }; })]).then(function (z) {
    var d = new Date(), t = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); BANK = z[0]; G.bank(BANK); CUR = z[1].q.concat(z[1].st || []).filter(function (c) { return c.u >= t; }); G.current(CUR);
    if (!(location.hash.slice(0, 3) === '#1/' && open(decodeURIComponent(location.hash.slice(1))))) setup();
  }).catch(function () { app.innerHTML = '<p>' + W.fail + '</p>'; });
})();
