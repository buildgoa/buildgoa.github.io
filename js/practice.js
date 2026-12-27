/* Vidyavana exam practice app (/practice/). Free, no sign-in, no AI: questions come from practice-gen.js and data/practice-bank.json.
   Progress stays on this phone (localStorage vv2-prac). Built around three things that help memory:
   testing yourself, bringing mistakes back after 1, 3, 7 and 21 days, and mixing topics. No streak pressure, no guilt messages. */
(function () {
  'use strict';
  var app = document.getElementById('pr'); if (!app) return;
  var G = window.VVGen, KEY = 'vv2-prac', BANK = [], CUR = [], SCUR = []; // CUR: current affairs still in date, newest first; SCUR: a state’s budget and schemes, still in date
  // language: /practice/ is English; /practice/hi/ and /practice/mr/ load js/practice-tr.js and a sentence table
  var LANG = document.documentElement.lang, TR = window.VVL && window.VVTr ? window.VVTr(window.VVL, G) : null, EN = false, NAME = { hi: 'हिन्दी', mr: 'मराठी' }, LK = 'vv2-prac-lang';
  function pref(v) { try { if (v) localStorage.setItem(LK, v); return localStorage.getItem(LK); } catch (e) { return null; } }
  if (!TR && NAME[pref()] && /\/practice\/(index\.html)?$/.test(location.pathname)) { location.replace(pref() + '/' + location.search + location.hash); return; } // they chose Hindi or Marathi last time
  document.querySelectorAll('.plangs a').forEach(function (a) { a.addEventListener('click', function () { pref(a.lang); }); });
  function make(id) { var q = G.make(id); return TR && !EN ? TR.q(q) : q; }
  function L(s) { return TR ? TR.ui(s) : s; }
  var SEC = { maths: 'Maths', reasoning: 'Reasoning', english: 'English', gk: 'General knowledge', state: 'State general knowledge' }, PACE = { maths: 60, reasoning: 50, english: 25, gk: 20, state: 20 };
  var BT = { grammar: 'Grammar', synonym: 'Synonyms', antonym: 'Opposites', idiom: 'Idioms', oneword: 'One-word answers', spelling: 'Spelling', polity: 'Constitution and polity', history: 'History', geography: 'Geography', science: 'General science', culture: 'Arts and culture', economy: 'Economy', computer: 'Computers', 'static': 'Firsts, world bodies and sport', current: 'Current affairs' }, ST = { bihar: 'Bihar', biharnow: 'Bihar budget and schemes', andhra: 'Andhra Pradesh', mp: 'Madhya Pradesh' }; // state questions stay out of the mocks and Today’s 10
  Object.keys(ST).forEach(function (k) { BT[k] = ST[k]; });
  var TOP = G.topics.map(function (t) { return { k: t.k, s: t.sec, n: t.n, tips: t.tips }; }).concat(Object.keys(BT).map(function (k, i) { return { k: k, s: i < 6 ? 'english' : ST[k] ? 'state' : 'gk', n: BT[k] }; }));
  // subject mix of the general awareness part: average of published RRB NTPC CBT-1 (2025) shift reviews, scaled to 40
  var RMIX = { current: 10, science: 8, history: 5, polity: 5, geography: 4, computer: 4, 'static': 2, economy: 1, culture: 1 };
  // BPSC prelims: a published count of the 71st paper (2025), fitted to what we have; time, marks and choice E from BPSC's 72nd advertisement
  var BMIX = { current: 25, bihar: 15, biharnow: 5, history: 23, science: 29, geography: 15, polity: 14, economy: 14, series: 2, coding: 2, relations: 2, direction: 2, ranking: 2 };
  var MOCK = {
    quick: { n: 'Quick mock', d: '25 questions · 20 minutes', min: 20, plus: 1, minus: 1 / 3, sec: { maths: 7, reasoning: 7, english: 5, gk: 6 } },
    rrb: { n: 'RRB NTPC pattern (CBT-1)', d: '100 questions · 90 minutes · −⅓ for a wrong answer', min: 90, plus: 1, minus: 1 / 3, mix: RMIX, real: 0, sec: { gk: 40, maths: 30, reasoning: 30 } },
    rrbgk: { n: 'Railway GK mock', d: '40 questions · 20 minutes · −⅓ for a wrong answer', min: 20, plus: 1, minus: 1 / 3, mix: RMIX, sub: true, sec: { gk: 40 } },
    ssctier: { n: 'SSC CGL and CHSL pattern (Tier 1)', d: '100 questions · 60 minutes · +2 and −0.5', min: 60, plus: 2, minus: .5, real: 15, sec: { reasoning: 25, gk: 25, maths: 25, english: 25 } },
    sscgd: { n: 'SSC GD pattern', d: '80 questions · 60 minutes · +2 and −0.25', min: 60, plus: 2, minus: .25, real: 0, sec: { reasoning: 20, gk: 20, maths: 20, english: 20 } },
    groupd: { n: 'RRB Group D pattern', d: '100 questions · 90 minutes · −⅓ for a wrong answer', min: 90, plus: 1, minus: 1 / 3, real: 0, mix: { science: 25, history: 5, polity: 4, geography: 4, economy: 3, culture: 2, 'static': 2 }, show: [['General science', 25], ['Maths', 25], ['Reasoning', 30], ['General awareness', 20]], sec: { gk: 45, maths: 25, reasoning: 30 } },
    bank: { n: 'Bank clerk prelims pattern', d: '100 questions · 60 minutes · −0.25 for a wrong answer', min: 60, plus: 1, minus: .25, real: 20, sec: { english: 30, maths: 35, reasoning: 35 } },
    bpsc: { n: 'BPSC prelims pattern', d: '150 questions · 120 minutes · −⅓ · choice E to skip', min: 120, plus: 1, minus: 1 / 3, e: true, mix: BMIX, sub: true, show: [['Current affairs', 25], ['Bihar', 15], ['Bihar budget and schemes', 5], ['History', 23], ['General science', 29], ['Geography', 15], ['Constitution and polity', 14], ['Economy', 14], ['Reasoning', 10]], sec: { gk: 150 } },
    calm: { n: 'Mixed mock, no negative marking', d: '50 questions · 60 minutes', min: 60, plus: 1, minus: 0, sec: { english: 15, maths: 15, reasoning: 10, gk: 10 } }
  };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var D = load(); D.top = D.top || {}; D.mis = D.mis || {}; D.mocks = D.mocks || []; D.daily = D.daily || {}; D.seen = D.seen || []; D.day = D.day || {}; D.cs = D.cs || [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function top(k) { return TOP.filter(function (t) { return t.k === k; })[0]; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function mix(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function two(x) { return String(Math.round(x * 100) / 100).replace('-', '−'); }
  function stat(e) { try { var c = {}; c[e] = 1; navigator.sendBeacon('https://vidya.vidyavana.workers.dev/stat', new Blob([JSON.stringify({ c: c })], { type: 'text/plain' })); } catch (x) {} } // only a count, nothing about the person
  // recent form: accuracy over the last 20 answers in a topic
  function acc(k) { var t = D.top[k]; if (!t || !t.r) return null; var n = t.r.length, c = t.r.split('1').length - 1; return { n: n, p: Math.round(c / n * 100), t: t.n ? t.t / t.n / 1000 : 0, all: t.n }; }
  function level(k) { var a = acc(k); return !a || a.n < 6 ? 'new' : a.p >= 80 ? 'strong' : a.p >= 60 ? 'fair' : 'weak'; }
  var LV = { 'new': 'Not enough answers yet', strong: 'Strong', fair: 'Getting there', weak: 'Needs work' };

  /* ---------- choosing questions ---------- */
  function bankIds(f) { var a = [], b = [], seen = {}; D.seen.forEach(function (i) { seen[i] = 1; }); BANK.forEach(function (q, i) { if (f(q)) (seen[i] ? b : a).push('b:' + i); }); return mix(a).concat(mix(b)); } // unseen ones first
  function curIds(n, f, l) { var a = [], b = []; (l || CUR).forEach(function (c) { if (!f || f(c)) (D.cs.indexOf(c.i) < 0 ? a : b).push('c:' + c.i); }); return mix(a.concat(mix(b)).slice(0, n)); } // the newest you have not seen, then ones to repeat
  function month(m, short) { return new Date(m + '-15T00:00:00Z').toLocaleDateString(TR ? LANG + '-IN-u-nu-latn' : 'en-IN', { month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC' }); }
  function topicIds(k, n) { if (/now$/.test(k)) return curIds(n, function (c) { return c.t === k; }, SCUR); return k === 'current' ? curIds(n) : BT[k] ? bankIds(function (q) { return q.t === k; }).slice(0, n) : Array.apply(null, Array(n)).map(function () { return k + ':' + (1 + rnd(9e8)); }); }
  function mixIds(m) { var o = []; Object.keys(m).forEach(function (k) { var l = topicIds(k, m[k]), b = k.replace(/now$/, ''); if (l.length < m[k] && b !== k) l = l.concat(topicIds(b, 1e3).filter(function (i) { return o.indexOf(i) < 0; }).slice(0, m[k] - l.length)); o = o.concat(l); }); /* budget questions past their last day: that state’s other questions instead */ var tot = Object.keys(m).reduce(function (p, k) { return p + m[k]; }, 0); if (o.length < tot) o = o.concat(bankIds(function (q) { return q.s === 'gk'; }).filter(function (i) { return o.indexOf(i) < 0; }).slice(0, tot - o.length)); return mix(o); } // so many from each subject, shuffled
  function secIds(s, n) { if (s === 'english' || s === 'gk') return bankIds(function (q) { return q.s === s; }).slice(0, n); var ks = mix(G.topics.filter(function (t) { return t.sec === s; }).map(function (t) { return t.k; })), o = []; for (var i = 0; i < n; i++) o.push(ks[i % ks.length] + ':' + (1 + rnd(9e8))); return o; }
  function dailyIds() { // the same ten for everyone on a day
    var d = today(), r = G.rng(d * 7919), pick = function (s) { var l = G.topics.filter(function (t) { return t.sec === s; }), o = []; while (o.length < 3) { var k = l[Math.floor(r() * l.length)].k; if (!o.some(function (z) { return z.split(':')[0] === k; })) o.push(k + ':' + (d * 100 + o.length)); } return o; };
    var two2 = function (s) { var l = []; BANK.forEach(function (q, i) { if (q.s === s) l.push(i); }); var q = G.rng(s.length * 31), i, j, t; for (i = l.length - 1; i > 0; i--) { j = Math.floor(q() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } return ['b:' + l[d * 2 % l.length], 'b:' + l[(d * 2 + 1) % l.length]]; };
    return pick('maths').concat(pick('reasoning'), two2('english'), two2('gk'));
  }
  function due() { var t = today(); return Object.keys(D.mis).filter(function (id) { return D.mis[id].due <= t && G.make(id); }); }
  function smartIds() { // due mistakes, then weak and new topics, mixed
    var o = mix(due()).slice(0, 5), w = { weak: 4, 'new': 2, fair: 2, strong: 1 }, bag = []; TOP.forEach(function (t) { if (t.s === 'state' && (!D.top[t.k] || !topicIds(t.k, 1).length)) return; for (var i = 0; i < w[level(t.k)]; i++) bag.push(t.k); }); // a state only once they have practised it
    while (o.length < 10) { var id = topicIds(bag[rnd(bag.length)], 1)[0]; if (id && o.indexOf(id) < 0) o.push(id); } return mix(o);
  }

  /* ---------- keeping score ---------- */
  function record(q, ok, ms) {
    var t = D.top[q.topic] = D.top[q.topic] || { n: 0, c: 0, t: 0, r: '' }; t.n++; if (ok) t.c++; t.t += Math.min(ms, 3e5); t.r = (t.r + (ok ? 1 : 0)).slice(-20);
    if (q.id[0] === 'b') { var i = +q.id.slice(2), at = D.seen.indexOf(i); if (at >= 0) D.seen.splice(at, 1); D.seen.push(i); if (D.seen.length > 1500) D.seen.shift(); }
    if (q.id.slice(0, 2) === 'c:') { var ci = q.id.slice(2); if (D.cs.indexOf(ci) < 0) D.cs.push(ci); if (D.cs.length > 800) D.cs.shift(); }
    var m = D.mis[q.id], GAP = [1, 3, 7, 21], d = today();
    if (!ok) D.mis[q.id] = { lv: 0, due: d + 1 };
    else if (m && m.due <= d) { delete D.mis[q.id]; if (m.lv < 3) D.mis[G.similar(q.id)] = { lv: m.lv + 1, due: d + GAP[m.lv + 1] }; } // next time: same kind, new numbers
    var ks = Object.keys(D.mis); if (ks.length > 300) delete D.mis[ks[0]];
    if (D.day.d !== d) D.day = { d: d, n: 0 }; D.day.n++; save();
  }

  /* ---------- screens ---------- */
  var timer = null, run = null;
  function show(h, focus) { clearInterval(timer); timer = null; app.innerHTML = h; if (TR) TR.dom(app); if (focus !== false) { var t = app.getBoundingClientRect().top; if (t < 0 || t > 200) window.scrollTo(0, window.scrollY + t - 70); } }
  function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function (e) { f(b, e); }; }); }
  function home(focus) {
    run = null; var n = due().length, dn = D.daily[today()], any = Object.keys(D.top).length, h = '';
    if (D.open) h += '<div class="pcard pgo"><b>⏸ You have a mock test in progress</b><p>' + MOCK[D.open.k].n + ' · ' + mmss(D.open.left) + ' left</p><button class="btn" data-go="resume">Continue</button> <button class="btn ghost" data-go="drop">Throw it away</button></div>';
    h += '<div class="pgrid2"><div class="pcard pgo"><b>☀️ Today’s 10</b><p>' + (dn != null ? 'Done: ' + dn + ' out of 10.' : 'Ten mixed questions, the same for everyone today. About 8 minutes.') + '</p><button class="btn" data-go="daily">' + (dn != null ? 'See them again' : 'Start') + '</button></div>' +
      '<div class="pcard"><b>🔁 My mistakes</b><p>' + (n ? n + ' ready to try again today.' : Object.keys(D.mis).length ? 'Nothing to redo today. ' + Object.keys(D.mis).length + ' will come back on the right day.' : 'Questions you get wrong come back after 1, 3, 7 and 21 days, with new numbers.') + '</p><button class="btn' + (n ? '' : ' ghost') + '" data-go="mist"' + (n ? '' : ' disabled') + '>Try again</button></div>' +
      '<div class="pcard"><b>🎯 For me</b><p>' + (any ? 'Ten questions picked from your weaker topics.' : 'Picks your weaker topics once you have answered a few.') + '</p><button class="btn ghost" data-go="smart">Start</button></div>' +
      '<div class="pcard"><b>📊 My report</b><p>' + (any ? 'Strong and weak topics, speed and mock scores.' : 'See which topics cost you marks.') + '</p><button class="btn ghost" data-go="report">Open</button></div></div>';
    if (CUR.length) { var fresh = CUR.filter(function (c) { return D.cs.indexOf(c.i) < 0; }).length; h += '<div class="pcard" style="margin-top:12px"><b>📰 Current affairs</b><p>' + CUR.length + ' questions on the news that exams ask about. ' + (fresh ? fresh + ' you have not seen yet.' : 'You have seen them all. New ones are added regularly.') + '</p><button class="btn" data-go="cur">Start 15 questions</button> <button class="btn ghost" data-go="months">Choose a month</button></div>'; }
    h += '<h2 id="mocks">⏱ Mock tests</h2><div class="plist">' + Object.keys(MOCK).map(function (k) { var b = D.mocks.filter(function (m) { return m.k === k; }); b = b.length ? ' · best ' + two(Math.max.apply(null, b.map(function (m) { return m.s; }))) + '/' + b[0].max : ''; return '<button class="prow" data-mock="' + k + '"><span><b>' + MOCK[k].n + '</b><small>' + MOCK[k].d + b + '</small></span><i>›</i></button>'; }).join('') + '</div>';
    h += '<h2 id="topics">📚 Practise a topic</h2>' + Object.keys(SEC).map(function (s) {
      return '<h3 class="psec">' + SEC[s] + '</h3><div class="ptopics">' + TOP.filter(function (t) { return t.s === s && (!/now$/.test(t.k) || topicIds(t.k, 1).length); }).map(function (t) { var a = acc(t.k), l = level(t.k); return '<button data-topic="' + t.k + '" class="l-' + l + '"><b>' + esc(t.n) + '</b><small>' + (a && a.n > 5 ? a.p + '% · ' + LV[l] : 'Start') + '</small></button>'; }).join('') + '</div>'; }).join('');
    h += '<p class="note">Your progress is kept only on this phone. Clearing the browser’s data will erase it.</p>';
    show(h, focus);
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-mock]', function (b) { mockIntro(b.dataset.mock); }); on('[data-topic]', function (b) { topicIntro(b.dataset.topic); });
  }
  function go(w) {
    if (w === 'daily') start('Today’s 10', dailyIds(), 'daily'); else if (w === 'mist') start('My mistakes', mix(due()).slice(0, 15), 'mist'); else if (w === 'smart') start('For me', smartIds(), 'smart');
    else if (w === 'cur') start('Current affairs', curIds(15), 'cur', 'current'); else if (w === 'months') months();
    else if (w === 'report') report(); else if (w === 'resume') { D.open.ids = D.open.ids.map(function (i) { return G.make(i) ? i : bankIds(function (q) { return q.s === 'gk'; }).filter(function (z) { return D.open.ids.indexOf(z) < 0; })[0]; }); mock(D.open); } else if (w === 'drop') { delete D.open; save(); home(); } else home();
  }
  function months() {
    var ms = []; CUR.forEach(function (c) { if (ms.indexOf(c.m) < 0) ms.push(c.m); });
    show('<button class="pback" data-go="home">← All practice</button><h2>Current affairs</h2><p><button class="btn" data-go="cur">Start 15 questions</button></p><div class="plist">' + ms.map(function (m) { var l = CUR.filter(function (c) { return c.m === m; }), s = l.filter(function (c) { return D.cs.indexOf(c.i) >= 0; }).length; return '<button class="prow" data-m="' + m + '"><span><b class="nt">' + month(m) + '</b><small>' + l.length + (l.length === 1 ? ' question' : ' questions') + '' + (s ? ' · ' + s + ' seen' : '') + '</small></span><i>›</i></button>'; }).join('') + '</div><p class="note">Every fact was checked against official pages or at least two sources. When a post, a rate or a rank changes, we take the question out.</p><p><a href="current-affairs/">Read them all with answers →</a></p>');
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-m]', function (b) { start(month(b.dataset.m), curIds(30, function (c) { return c.m === b.dataset.m; }), 'cur', 'current'); });
  }
  function topicIntro(k) {
    if (k === 'current') return CUR.length ? months() : home();
    var t = top(k); if (!t) return home(); var now = /now$/.test(k), have = now ? topicIds(k, 99).length : BT[k] ? BANK.filter(function (q) { return q.t === k; }).length : 1e4; if (!have) return home();
    show('<button class="pback" data-go="home">← All practice</button><h2>' + esc(t.n) + '</h2>' + (t.tips ? '<div class="pcard"><b>Remember</b><ul>' + t.tips.map(function (x) { return '<li class="nt">' + (TR ? TR.tip(x) : x) + '</li>'; }).join('') + '</ul></div>' : '') + '<p><button class="btn" data-s="' + Math.min(10, have) + '">' + Math.min(10, have) + ' questions</button>' + (have > 10 ? ' <button class="btn ghost" data-s="' + Math.min(20, have) + '">' + Math.min(20, have) + ' questions</button>' : '') + '</p>' + (now ? '<p class="note">The figures are from the state’s own budget papers and economic survey. When a new budget comes, we take these questions out.</p>' : ''));
    on('[data-go]', function () { home(); }); on('[data-s]', function (b) { start(t.n, topicIds(k, +b.dataset.s), 'topic', k); });
  }

  /* ---------- practice: answer, then see why ---------- */
  function start(title, ids, mode, k) { run = { title: title, ids: ids, mode: mode, k: k, i: 0, log: [] }; stat('practice-' + mode); ask(); }
  function steps(q) { return q.s.map(function (s) { return '<li>' + s + '</li>'; }).join(''); }
  function qhtml(q, i, n, extra) { return '<div class="pq"><div class="pqh"><span>' + (i + 1) + ' of ' + n + '</span>' + (q.m ? '<span class="nt">📰 ' + month(q.m, 1) + '</span>' : '<span>' + (ST[q.topic] ? ST[q.topic.replace(/now$/, '')] : SEC[q.sec]) + '</span>') + (extra || '') + (TR && G.make(q.id).q !== TR.q(G.make(q.id)).q ? '<button class="plang nt" data-lg="1">' + (EN ? NAME[LANG] : 'English') + '</button>' : '') + '</div><div class="pqt nt">' + q.q + '</div>'; }
  function ask() {
    var q = make(run.ids[run.i]), t0 = Date.now(), n = run.ids.length, done = false;
    show('<div class="ptop"><button class="pback" data-x="1">✕ Stop</button><b>' + esc(run.title) + '</b></div><div class="pbar"><i style="width:' + run.i / n * 100 + '%"></i></div>' + qhtml(q, run.i, n, '<span class="pt" aria-hidden="true">0:00</span>') +
      '<div class="po">' + q.o.map(function (o, j) { return '<button data-o="' + j + '"><i>' + 'ABCD'[j] + '</i><span class="nt">' + esc(o) + '</span></button>'; }).join('') + '</div><button class="pskip" data-skip="1">I don’t know, show me</button><div class="pwhy" aria-live="polite"></div></div>');
    var T = app.querySelector('.pt'); timer = setInterval(function () { var s = (Date.now() - t0) / 1000; T.textContent = mmss(s); if (s > PACE[q.sec]) T.classList.add('slow'); }, 500);
    function answer(j) {
      if (done) return; done = true; clearInterval(timer); var ms = Date.now() - t0, ok = j === q.a; record(q, ok, ms); run.log.push({ id: q.id, ok: ok, j: j, ms: ms });
      app.querySelectorAll('.po button').forEach(function (b, z) { b.disabled = true; if (z === q.a) b.classList.add('ok'); else if (z === j) b.classList.add('no'); }); var sk = app.querySelector('.pskip'); if (sk) sk.remove();
      var last = run.i === n - 1, w = app.querySelector('.pwhy');
      w.innerHTML = '<p class="pv ' + (ok ? 'g' : 'r') + '">' + (ok ? '✓ Correct' : j < 0 ? 'Here is how' : '✗ Not this one') + ' <small>' + mmss(ms / 1000) + (ms / 1000 > PACE[q.sec] * 1.3 ? ' · aim for under ' + PACE[q.sec] + ' seconds' : '') + '</small></p><ol class="nt">' + steps(q) + '</ol>' + (ok ? '' : '<p class="note">🔁 Saved. It will come back tomorrow.</p>') +
        '<p><button class="btn" data-n="1">' + (last ? 'See my result' : 'Next') + '</button>' + (!/^[bc]:/.test(q.id) && run.mode !== 'daily' ? ' <button class="btn ghost" data-like="1">One more like this</button>' : '') + '</p><p class="prep"><a href="mailto:contact@vidyavanagurukul.in?subject=' + encodeURIComponent('Practice question ' + q.id) + '">Something wrong with this question?</a></p>'; if (TR) TR.dom(w);
      var nb = w.querySelector('[data-n]'); nb.onclick = function () { run.i++; if (run.i < run.ids.length) ask(); else result(); }; var lk = w.querySelector('[data-like]'); if (lk) lk.onclick = function () { run.ids.splice(run.i + 1, 0, G.similar(q.id)); run.i++; ask(); };
      nb.focus({ preventScroll: true }); if (nb.getBoundingClientRect().bottom > innerHeight - 10) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    on('[data-lg]', function (b) { // same question, other language; the numbers and the answer do not change
      EN = !EN; q = make(q.id); b.textContent = EN ? NAME[LANG] : 'English'; app.querySelector('.pqt').innerHTML = q.q; app.querySelectorAll('.po span').forEach(function (e, j) { e.textContent = q.o[j]; }); var st = app.querySelector('.pwhy ol'); if (st) st.innerHTML = steps(q);
    });
    run.key = answer; on('[data-o]', function (b) { answer(+b.dataset.o); }); on('[data-skip]', function () { answer(-1); }); on('[data-x]', function () { if (run.log.length) result(); else home(); });
  }
  document.addEventListener('keydown', function (e) { if (run && run.key && /^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) run.key(+e.key - 1); });
  function result() {
    var L = run.log, c = L.filter(function (x) { return x.ok; }).length, n = L.length, mode = run.mode, title = run.title, k = run.k;
    if (mode === 'daily' && n === 10 && D.daily[today()] == null) { D.daily[today()] = c; Object.keys(D.daily).forEach(function (d) { if (d < today() - 60) delete D.daily[d]; }); save(); }
    var p = c / n, msg = p === 1 ? 'Every one right. Try a harder mix or a mock test next.' : p >= .7 ? 'Good work. Read the ones you missed once more below.' : p >= .4 ? 'You are building it. Going over the misses below is where marks come from.' : 'This is new ground, and that is fine. Read the steps below slowly, then try a few more.';
    show('<h2>' + esc(title) + '</h2><div class="pcard pscore"><b>' + c + ' / ' + n + '</b><p>' + msg + '</p></div>' + (D.day.n >= 80 ? '<div class="pcard"><b>🌿 ' + D.day.n + ' questions today.</b><p>That is a full day’s practice. Rest and sleep help it stay in your memory.</p></div>' : '') +
      '<p>' + (k ? '<button class="btn" data-again="1">Another round</button> ' : '') + (mode === 'daily' ? '<button class="btn" data-share="1">Share my score</button> ' : '') + '<button class="btn ghost" data-go="home">All practice</button></p>' + review(L.filter(function (x) { return !x.ok; })));
    on('[data-go]', function () { home(); }); on('[data-again]', function () { start(title, topicIds(k, 10), 'topic', k); });
    on('[data-share]', function () { var t = L('I got ' + c + ' out of 10 in today’s Vidyavana exam practice. The same ten questions are waiting for you:'), u = 'https://vidyavanagurukul.in/practice/' + (TR ? LANG + '/' : '') + '?utm_source=share'; if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text: t, url: u }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(t + '\n' + u), '_blank', 'noopener'); });
  }
  function review(l) { return !l.length ? '' : '<h3 class="psec">Go over these</h3>' + l.map(function (x) { var q = make(x.id); return '<details class="prv"><summary>' + (q.q.indexOf('<table') < 0 ? '' : 'Table: ') + '<span class="nt">' + (q.q.indexOf('<table') < 0 ? q.q.replace(/<br>/g, ' ').replace(/<\/?(ul|li|b)[^>]*>/g, ' ') : q.q.split('</table>')[1]) + '</span></summary><div>' + (q.q.indexOf('<table') < 0 ? '' : '<div class="nt">' + q.q.split('</table>')[0] + '</table></div>') + '<p>' + (x.j >= 0 ? 'You chose <b>' + esc(q.o[x.j]) + '</b>. ' : '') + 'Right answer: <b>' + esc(q.o[q.a]) + '</b></p><ol class="nt">' + steps(q) + '</ol></div></details>'; }).join(''); }

  /* ---------- mock tests ---------- */
  function mockIntro(k) {
    var m = MOCK[k]; if (!m) return home(); var tot = 0; Object.keys(m.sec).forEach(function (s) { tot += m.sec[s]; });
    show('<button class="pback" data-go="home">← All practice</button><h2>' + m.n + '</h2><div class="pcard"><p>' + (m.show ? m.show.map(function (z) { return z.join(': '); }) : m.sub ? Object.keys(m.mix).map(function (t) { return BT[t] + ': ' + m.mix[t]; }) : Object.keys(m.sec).map(function (s) { return SEC[s] + ': ' + m.sec[s]; })).join(' · ') + '</p><ul><li>' + tot + ' questions in ' + m.min + ' minutes.</li><li>Right answer +' + m.plus + ', wrong answer ' + (m.minus ? '−' + (m.minus === .5 ? '0.5' : m.minus < .3 ? '0.25' : '⅓') : 'no loss') + (m.e ? ', choice E 0, nothing marked −⅓.' : ', left blank 0.') + '</li>' + (m.e ? '<li>E means “not attempted”. Mark E when you skip a question, because an empty row loses marks.</li>' : '') + '<li>You can move around, mark a question to come back to, and change answers.</li><li>If you close the page, the test waits for you.</li></ul>' + (m.real ? '<p class="note">In the real exam each part is locked to ' + m.real + ' minutes. Here you have one clock, so try to keep to that yourself.</p>' : '') + (k === 'rrb' ? '<p class="note">It follows the pattern reported for this exam’s latest cycle, with about 10 current affairs questions. The questions are Vidyavana’s own, not past papers. Check the official notice for your exam.</p>' : 'real' in m ? '<p class="note">It follows the pattern reported for this exam’s latest cycle. The questions are Vidyavana’s own, not past papers, and current affairs are not included. Check the official notice for your exam.</p>' : m.e ? '<p class="note">The time, the marks and choice E are from BPSC’s 72nd advertisement. The subject mix follows a published count of the 71st paper. The questions are Vidyavana’s own, not past papers, and Bihar’s own monthly news is not covered yet.</p>' : m.sub ? '<p class="note">The subject mix follows published reviews of the 2025 RRB NTPC shifts. The questions are Vidyavana’s own, and the 20 minutes is our time limit.</p>' : '') + '</div>' + (D.open && D.open.k === k ? '<div class="pcard pgo"><b>⏸ You have a mock test in progress</b><p>' + mmss(D.open.left) + ' left</p><button class="btn" data-go="resume">Continue</button> <button class="btn ghost" data-b="1">Start a new one</button></div>' : '<p><button class="btn" data-b="1">Start the test</button></p>'));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-b]', function () { var ids = []; Object.keys(m.sec).forEach(function (s) { ids = ids.concat(s === 'gk' && m.mix ? mixIds(m.mix) : secIds(s, m.sec[s])); }); D.open = { k: k, ids: ids, a: ids.map(function () { return -1; }), f: [], v: [0], t: ids.map(function () { return 0; }), left: m.min * 60, i: 0 }; save(); stat('mock-' + k); mock(D.open); });
  }
  function mock(S) {
    var m = MOCK[S.k], Q = S.ids.map(make), last = Date.now(), n = Q.length; run = {}; draw(); window.scrollTo(0, Math.max(0, window.scrollY + app.getBoundingClientRect().top - 70)); // start at the question, not at the button just pressed
    function tick() { var now = Date.now(), d = (now - last) / 1000; last = now; if (d > 5) return; S.left -= d; S.t[S.i] += d; var c = app.querySelector('.pclock'); if (c) { c.textContent = mmss(S.left); c.classList.toggle('slow', S.left < 300); } if (S.left <= 0) return finish(true); if (Math.round(S.left) % 5 === 0) save(); }
    function draw() {
      var q = Q[S.i], secs = Object.keys(m.sec); if (S.v.indexOf(S.i) < 0) S.v.push(S.i);
      show('<div class="ptop"><b class="pclock">' + mmss(S.left) + '</b><button class="btn pfin" data-fin="1">Finish</button></div>' + (secs.length < 2 ? '' : '<div class="ptabs">' + secs.map(function (s) { var f = Q.map(function (z) { return z.sec; }).indexOf(s); return '<button data-j="' + f + '"' + (q.sec === s ? ' aria-current="true"' : '') + '>' + SEC[s] + '</button>'; }).join('') + '</div>') + qhtml(q, S.i, n) +
        '<div class="po">' + q.o.map(function (o, j) { return '<button data-o="' + j + '" aria-pressed="' + (S.a[S.i] === j) + '"' + (S.a[S.i] === j ? ' class="sel"' : '') + '><i>' + 'ABCD'[j] + '</i><span class="nt">' + esc(o) + '</span></button>'; }).join('') + (m.e ? '<button data-o="4" aria-pressed="' + (S.a[S.i] === 4) + '"' + (S.a[S.i] === 4 ? ' class="sel"' : '') + '><i>E</i><span>Not attempted</span></button>' : '') + '</div></div>' +
        '<div class="pnav"><button class="btn ghost" data-j="' + (S.i - 1) + '"' + (S.i ? '' : ' disabled') + '>‹ Back</button><button class="btn ghost" data-f="1" aria-pressed="' + (S.f.indexOf(S.i) >= 0) + '">' + (S.f.indexOf(S.i) >= 0 ? '★ Marked' : '☆ Mark') + '</button><button class="btn" data-j="' + (S.i + 1) + '"' + (S.i < n - 1 ? '' : ' disabled') + '>Next ›</button></div>' +
        '<details class="ppal"><summary>All questions · ' + S.a.filter(function (z) { return z >= 0; }).length + ' of ' + n + (m.e ? ' marked' : ' answered') + '</summary><div>' + Q.map(function (_, i) { return '<button data-j="' + i + '" class="' + (S.a[i] === 4 ? 'ee ' : S.a[i] >= 0 ? 'an ' : S.v.indexOf(i) >= 0 ? 'vi ' : '') + (S.f.indexOf(i) >= 0 ? 'fl ' : '') + (i === S.i ? 'cu' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div><p class="note">' + (m.e ? 'Green: answered. Grey: marked E. Orange: seen, nothing marked. Star colour: to come back to.' : 'Green: answered. Orange: seen, not answered. Star colour: marked.') + '</p></details>', false);
      timer = setInterval(tick, 1000);
      on('[data-j]', function (b) { var j = +b.dataset.j; if (j < 0 || j >= n) return; tick(); S.i = j; save(); draw(); window.scrollTo(0, Math.max(0, window.scrollY + app.getBoundingClientRect().top - 70)); });
      on('[data-o]', function (b) { var j = +b.dataset.o; S.a[S.i] = S.a[S.i] === j ? -1 : j; save(); draw(); }); on('[data-f]', function () { var z = S.f.indexOf(S.i); if (z < 0) S.f.push(S.i); else S.f.splice(z, 1); save(); draw(); });
      on('[data-lg]', function () { EN = !EN; Q = S.ids.map(make); draw(); });
      on('[data-fin]', function () { var bl = S.a.filter(function (z) { return z < 0; }).length; clearInterval(timer); show('<div class="pcard"><h2>Finish the test?</h2><p>' + (bl ? bl + ' questions are still blank. ' : 'You have answered everything. ') + mmss(S.left) + ' left.</p>' + (m.e && bl ? '<p>Each blank loses ⅓ mark. Go back and mark E for the ones you are skipping.</p>' : '') + '<p><button class="btn" data-y="1">Finish and see marks</button> <button class="btn ghost" data-no="1">Go back</button></p></div>'); on('[data-y]', function () { finish(); }); on('[data-no]', function () { last = Date.now(); draw(); }); });
    }
    function finish(up) {
      clearInterval(timer); var c = 0, w = 0, em = 0, bySec = {}, log = [], slow = 0, max = n * m.plus;
      Q.forEach(function (q, i) { var a = S.a[i], g = m.sub && BT[q.topic] ? q.topic : q.sec, b = bySec[g] = bySec[g] || { c: 0, w: 0, n: 0, t: 0 }; b.n++; b.t += S.t[i]; if (a === 4) em++; if (a >= 0 && a < 4) { var ok = a === q.a; ok ? (c++, b.c++) : (w++, b.w++); record(q, ok, S.t[i] * 1000); log.push({ id: q.id, ok: ok, j: a }); if (!ok && S.t[i] > PACE[q.sec] * 2) slow++; } else log.push({ id: q.id, ok: false, j: -1 }); });
      var bl = n - c - w - em, s = c * m.plus - (w + (m.e ? bl : 0)) * m.minus, prev = D.mocks.filter(function (z) { return z.k === S.k; }).slice(-1)[0]; D.mocks.push({ k: S.k, d: Date.now(), s: Math.round(s * 100) / 100, max: max, c: c, w: w, n: n }); if (D.mocks.length > 60) D.mocks.shift(); delete D.open; save(); run = null;
      var tips = [], ws = Object.keys(bySec).filter(function (z) { return bySec[z].n > 4; }).sort(function (x, y) { return bySec[x].c / bySec[x].n - bySec[y].c / bySec[y].n; })[0];
      var gain = m.plus / 4 - m.minus * 3 / 4; // what a blind guess among four options is worth on average
      if (m.e && bl) tips.push('<b>' + bl + '</b> rows had nothing marked. That cost you <b>' + two(bl * m.minus) + ' marks</b>. Mark E for every question you skip.');
      if (gain > .01 && bl) tips.push('You left <b>' + bl + ' blank</b>. With this marking, a guess gains more than it loses on average, so answer every question before time ends.');
      if (gain <= .01 && w) tips.push('Wrong answers cost you <b>' + two(w * m.minus) + ' marks</b>. With this marking, a blind guess gains nothing on average. Guess only when you can rule out at least one option.');
      if (slow) tips.push('<b>' + slow + '</b> wrong ' + (slow > 1 ? 'answers' : 'answer') + ' took more than double the usual time. Mark such questions and come back at the end.');
      if (bySec[ws].c / bySec[ws].n < .8) tips.push('<b>' + (SEC[ws] || BT[ws]) + '</b> was your weakest part: ' + bySec[ws].c + ' of ' + bySec[ws].n + '. Practise it before the next mock.');
      show('<h2>' + (up ? 'Time is up. ' : '') + 'Your marks</h2><div class="pcard pscore"><b>' + two(s) + ' / ' + max + '</b><p>' + c + ' right · ' + w + ' wrong · ' + (m.e ? em + ' marked E · ' : '') + bl + ' blank' + (prev ? ' · last time ' + two(prev.s) : '') + '</p></div><div class="tw"><table class="xt"><thead><tr><th>' + (m.sub ? 'Subject' : 'Section') + '</th><th>Right</th><th>Wrong</th><th>Time</th></tr></thead><tbody>' + Object.keys(bySec).map(function (z) { var b = bySec[z]; return '<tr><td>' + (SEC[z] || BT[z]) + '</td><td style="white-space:nowrap">' + b.c + ' of ' + b.n + '</td><td>' + b.w + '</td><td>' + mmss(b.t) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (tips.length ? '<div class="pcard"><b>What would raise your marks</b><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' : '') + '<p><button class="btn" data-go="report">My report</button> <button class="btn ghost" data-go="home">All practice</button></p>' + (n > 30 ? '<p class="note">Take a short break before you go over the answers.</p>' : '') + review(log.filter(function (x) { return !x.ok; })));
      on('[data-go]', function (b) { go(b.dataset.go); });
    }
  }

  /* ---------- report ---------- */
  function report() {
    var T = TOP.map(function (t) { return { t: t, a: acc(t.k), l: level(t.k) }; }).filter(function (z) { return z.a; }), tot = T.reduce(function (p, z) { return p + z.a.all; }, 0);
    T.sort(function (x, y) { return x.a.p - y.a.p; }); var next = T.filter(function (z) { return z.l === 'weak' || z.l === 'fair'; }).slice(0, 3), M = D.mocks.slice(-8).reverse();
    show('<button class="pback" data-go="home">← All practice</button><h2>My report</h2>' + (!T.length ? '<p>Answer a few questions first. Your strong and weak topics will show up here.</p><p><button class="btn" data-go="daily">Start today’s 10</button></p>' :
      '<p>' + tot + ' questions answered so far.</p>' + (next.length ? '<div class="pcard"><b>Work on these next</b><p>' + next.map(function (z) { return '<button class="btn ghost" data-topic="' + z.t.k + '">' + esc(z.t.n) + '</button>'; }).join(' ') + '</p></div>' : '') +
      '<h3 class="psec">Topics, weakest first</h3><p class="note">Based on your last 20 answers in each.</p>' + T.map(function (z) { var sl = z.a.t > PACE[z.t.s] * 1.3; return '<div class="prow2"><span><b>' + esc(z.t.n) + '</b><small>' + LV[z.l] + ' · ' + Math.round(z.a.t) + ' s a question' + (sl ? ' (aim for ' + PACE[z.t.s] + ')' : '') + '</small></span><span class="pmt l-' + z.l + '"><i style="width:' + z.a.p + '%"></i></span><b>' + z.a.p + '%</b></div>'; }).join('')) +
      (M.length ? '<h3 class="psec">Mock tests</h3>' + M.map(function (x) { return '<div class="prow2"><span><b>' + MOCK[x.k].n + '</b><small>' + new Date(x.d).toLocaleDateString(TR ? LANG + '-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'short' }) + ' · ' + x.c + ' right, ' + x.w + ' wrong</small></span><span class="pmt"><i style="width:' + Math.max(0, x.s / x.max * 100) + '%"></i></span><b>' + two(x.s) + '/' + x.max + '</b></div>'; }).join('') : ''));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-topic]', function (b) { topicIntro(b.dataset.topic); });
  }

  function route() { var h = location.hash.slice(1).split('='); if (h[0] === 'topic' && top(h[1])) topicIntro(h[1]); else if (h[0] === 'mock' && MOCK[h[1]]) mockIntro(h[1]); else if (h[0] === 'current' && CUR.length) months(); else if (/^(daily|mist|smart|report)$/.test(h[0])) go(h[0]); else home(false); }
  app.innerHTML = '<p class="note">' + L('Loading the questions…') + '</p>';
  function json(r) { if (!r.ok) throw 0; return r.json(); }
  Promise.all([fetch('/data/practice-bank.json?v=3').then(json), fetch('/data/current.json', { cache: 'no-cache' }).then(json).catch(function () { return { q: [] }; })]).then(function (z) {
    var d = new Date(), t = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    BANK = z[0]; G.bank(BANK); CUR = z[1].q.filter(function (c) { return c.u >= t; }).sort(function (a, b) { return a.m < b.m ? 1 : a.m > b.m ? -1 : 0; }); SCUR = (z[1].st || []).filter(function (c) { return c.u >= t; }); G.current(CUR.concat(SCUR)); route(); }).catch(function () { app.innerHTML = '<p>' + L('Could not load the questions. Please check your internet and reload the page.') + '</p>'; });
  addEventListener('hashchange', route);
})();
