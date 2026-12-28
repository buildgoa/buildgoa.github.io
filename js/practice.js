/* Vidyavana exam practice app (/practice/). Free, no sign-in, no AI: questions come from practice-gen.js and data/practice-bank.json.
   Progress stays on this phone (localStorage vv2-prac). Built around three things that help memory:
   testing yourself, bringing mistakes back after 1, 3, 7 and 21 days, and mixing topics. A challenge link carries its questions and scores inside the link; we store nothing. No streak pressure, no guilt messages. */
(function () {
  'use strict';
  var app = document.getElementById('pr'); if (!app) return;
  var G = window.VVGen, KEY = 'vv2-prac', BANK = [], CUR = [], SCUR = []; // CUR: current affairs still in date, newest first; SCUR: a state’s budget and schemes, still in date
  // language: /practice/ is English; /practice/hi/ and /practice/mr/ load js/practice-tr.js and a sentence table
  var LANG = document.documentElement.lang, TR = window.VVL && window.VVTr ? window.VVTr(window.VVL, G) : null, EN = false, NAME = { hi: 'हिन्दी', mr: 'मराठी' }, LK = 'vv2-prac-lang';
  function pref(v) { try { if (v) localStorage.setItem(LK, v); return localStorage.getItem(LK); } catch (e) { return null; } }
  if (!TR && NAME[pref()] && /\/practice\/(index\.html)?$/.test(location.pathname)) { location.replace(pref() + '/' + location.search + location.hash); return; } // they chose Hindi or Marathi last time
  document.querySelectorAll('.plangs a').forEach(function (a) { a.addEventListener('click', function () { pref(a.lang); if (/^#(vs|plan)/.test(location.hash)) a.href = a.href.split('#')[0] + location.hash; }); });
  function make(id) { var q = G.make(id); return TR && !EN ? TR.q(q) : q; }
  function L(s) { return TR ? TR.ui(s) : s; }
  var SEC = { maths: 'Maths', reasoning: 'Reasoning', english: 'English', gk: 'General knowledge', state: 'State general knowledge', teach: 'Teaching (TET)' }, PACE = { maths: 60, reasoning: 50, english: 25, gk: 20, state: 20, teach: 40 };
  var BT = { grammar: 'Grammar', synonym: 'Synonyms', antonym: 'Opposites', idiom: 'Idioms', oneword: 'One-word answers', spelling: 'Spelling', polity: 'Constitution and polity', history: 'History', geography: 'Geography', science: 'General science', culture: 'Arts and culture', economy: 'Economy', computer: 'Computers', 'static': 'Firsts, world bodies and sport', current: 'Current affairs' }, ST = { bihar: 'Bihar', biharnow: 'Bihar budget and schemes', andhra: 'Andhra Pradesh', mp: 'Madhya Pradesh' }; // state questions stay out of the mocks and Today’s 10
  var TE = { cddev: 'Child development', cdlearn: 'How children learn', cdeval: 'Curriculum and evaluation', cdincl: 'Inclusive education', pedlang: 'Teaching English and languages', pedmath: 'Teaching maths', pedevs: 'Teaching Environmental Studies', evsfacts: 'Environmental Studies: facts', edusci: 'Teaching science', edusoc: 'Teaching social studies', civic: 'Social and political life', readen: 'Reading: English', readmr: 'Reading: Marathi', pedmr: 'Teaching Marathi', readhi: 'Reading: Hindi', pedhi: 'Teaching Hindi' }; // for teacher eligibility tests; also outside Today’s 10 and the general mocks
  var PASS = {}, L2N = { mr: 'Marathi', hi: 'Hindi' }, NOTE = { cddev: 'child-development', cdlearn: 'how-children-learn', cdeval: 'curriculum-and-evaluation', cdincl: 'inclusive-education', pedlang: 'teaching-english', pedmath: 'teaching-maths', pedevs: 'teaching-evs', edusci: 'teaching-science', edusoc: 'teaching-social-studies' }; // PASS: reading passages; NOTE: topics with a page of short notes
  Object.keys(ST).forEach(function (k) { BT[k] = ST[k]; }); Object.keys(TE).forEach(function (k) { BT[k] = TE[k]; });
  var TOP = G.topics.map(function (t) { return { k: t.k, s: t.sec, n: t.n, tips: t.tips }; }).concat(Object.keys(BT).map(function (k, i) { return { k: k, s: i < 6 ? 'english' : ST[k] ? 'state' : TE[k] ? 'teach' : 'gk', n: BT[k] }; }));
  // subject mix of the general awareness part: average of published RRB NTPC CBT-1 (2025) shift reviews, scaled to 40
  var RMIX = { current: 10, science: 8, history: 5, polity: 5, geography: 4, computer: 4, 'static': 2, economy: 1, culture: 1 };
  // BPSC prelims: a published count of the 71st paper (2025), fitted to what we have; time, marks and choice E from BPSC's 72nd advertisement
  var BMIX = { current: 25, bihar: 15, biharnow: 5, history: 23, science: 29, geography: 15, polity: 14, economy: 14, series: 2, coding: 2, relations: 2, direction: 2, ranking: 2 };
  var CDP = { cddev: 10, cdlearn: 10, cdeval: 7, cdincl: 3 }; // the split in Goa’s GTET syllabus
  var MOCK = {
    quick: { n: 'Quick mock', d: '25 questions · 20 minutes', min: 20, plus: 1, minus: 1 / 3, sec: { maths: 7, reasoning: 7, english: 5, gk: 6 } },
    rrb: { n: 'RRB NTPC pattern (CBT-1)', d: '100 questions · 90 minutes · −⅓ for a wrong answer', min: 90, plus: 1, minus: 1 / 3, mix: RMIX, real: 0, sec: { gk: 40, maths: 30, reasoning: 30 } },
    rrbgk: { n: 'Railway GK mock', d: '40 questions · 20 minutes · −⅓ for a wrong answer', min: 20, plus: 1, minus: 1 / 3, mix: RMIX, sub: true, sec: { gk: 40 } },
    ssctier: { n: 'SSC CGL and CHSL pattern (Tier 1)', d: '100 questions · 60 minutes · +2 and −0.5', min: 60, plus: 2, minus: .5, real: 15, sec: { reasoning: 25, gk: 25, maths: 25, english: 25 } },
    sscgd: { n: 'SSC GD pattern', d: '80 questions · 60 minutes · +2 and −0.25', min: 60, plus: 2, minus: .25, real: 0, sec: { reasoning: 20, gk: 20, maths: 20, english: 20 } },
    groupd: { n: 'RRB Group D pattern', d: '100 questions · 90 minutes · −⅓ for a wrong answer', min: 90, plus: 1, minus: 1 / 3, real: 0, mix: { science: 25, history: 5, polity: 4, geography: 4, economy: 3, culture: 2, 'static': 2 }, show: [['General science', 25], ['Maths', 25], ['Reasoning', 30], ['General awareness', 20]], sec: { gk: 45, maths: 25, reasoning: 30 } },
    bank: { n: 'Bank clerk prelims pattern', d: '100 questions · 60 minutes · −0.25 for a wrong answer', min: 60, plus: 1, minus: .25, real: 20, sec: { english: 30, maths: 35, reasoning: 35 } },
    bpsc: { n: 'BPSC prelims pattern', d: '150 questions · 120 minutes · −⅓ · choice E to skip', min: 120, plus: 1, minus: 1 / 3, e: true, mix: BMIX, sub: true, show: [['Current affairs', 25], ['Bihar', 15], ['Bihar budget and schemes', 5], ['History', 23], ['General science', 29], ['Geography', 15], ['Constitution and polity', 14], ['Economy', 14], ['Reasoning', 10]], sec: { gk: 150 } },
    tet1: { n: 'TET Paper 1 full mock (Classes 1 to 5)', d: '150 questions · 2½ hours · no negative marking', tet: 1, min: 150, plus: 1, minus: 0, parts: [['Child Development and Pedagogy', CDP], ['English', { readen: 15, pedlang: 15 }], 0, ['Maths', { numbers: 3, simplify: 4, area: 3, data: 2, average: 1, clock: 1, series: 1, pedmath: 15 }], ['Environmental Studies', { evsfacts: 15, pedevs: 15 }]] },
    tet2m: { n: 'TET Paper 2 full mock: Maths and Science (Classes 6 to 8)', d: '150 questions · 2½ hours · no negative marking', tet: 1, min: 150, plus: 1, minus: 0, parts: [['Child Development and Pedagogy', CDP], ['English', { readen: 15, pedlang: 15 }], 0, ['Maths', { numbers: 4, simplify: 4, ratio: 2, algebra: 3, area: 4, data: 3, pedmath: 10 }], ['Science', { science: 20, edusci: 10 }]] },
    tet2s: { n: 'TET Paper 2 full mock: Social Studies (Classes 6 to 8)', d: '150 questions · 2½ hours · no negative marking', tet: 1, min: 150, plus: 1, minus: 0, parts: [['Child Development and Pedagogy', CDP], ['English', { readen: 15, pedlang: 15 }], 0, ['Social Studies', { history: 20, geography: 10, civic: 6, polity: 4, edusoc: 20 }]] },
    tetcdp: { n: 'TET Child Development mock', d: '30 questions · 30 minutes · no negative marking', tet: 1, min: 30, plus: 1, minus: 0, sub: true, mix: CDP, note: 'Paper 1 and Paper 2 both have 30 questions on Child Development and Pedagogy. The questions are Vidyavana’s own, not past papers.', sec: { teach: 30 } },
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
  function pid(id) { return id[0] === 'b' && BANK[+id.slice(2)] ? BANK[+id.slice(2)].p : ''; } // the passage a question belongs to
  function pace(q) { return pid(q.id) ? 75 : PACE[q.sec]; }
  function passIds(p) { var o = []; BANK.forEach(function (q, i) { if (q.p === p) o.push('b:' + i); }); return o; }
  function passSeen(p) { return passIds(p).filter(function (i) { return D.seen.indexOf(+i.slice(2)) >= 0; }).length; }
  function readIds(k, n) { // whole passages, the ones not read yet first; more than 10 questions: one story or article and one poem
    var l = mix(Object.keys(PASS).filter(function (p) { return PASS[p].t === k; })).sort(function (a, b) { return passSeen(a) / passIds(a).length - passSeen(b) / passIds(b).length; }), pr = l.filter(function (p) { return PASS[p].k === 'prose'; })[0], po = l.filter(function (p) { return PASS[p].k === 'poem'; })[0];
    return !l.length ? [] : n > 10 ? passIds(pr).concat(passIds(po)) : passIds(l[0]);
  }
  var PO = {};
  function passHtml(p, open, again) { var x = PASS[p]; return !x ? '' : '<details class="ppass"' + (open ? ' open' : '') + '><summary><span>' + (again ? 'Read it again' : x.k === 'poem' ? 'Read the poem' : 'Read the passage') + '</span></summary><div class="nt' + (x.k === 'poem' ? ' poem' : '') + '" lang="' + x.l + '"><b>' + esc(x.n) + '</b>' + x.x.split('\n\n').map(function (z) { return '<p>' + esc(z).replace(/\n/g, '<br>') + '</p>'; }).join('') + '</div></details>'; }
  function month(m, short) { return new Date(m + '-15T00:00:00Z').toLocaleDateString(TR ? LANG + '-IN-u-nu-latn' : 'en-IN', { month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC' }); }
  function topicIds(k, n) { if (/now$/.test(k)) return curIds(n, function (c) { return c.t === k; }, SCUR); return k === 'current' ? curIds(n) : /^read/.test(k) ? readIds(k, n) : BT[k] ? bankIds(function (q) { return q.t === k; }).slice(0, n) : Array.apply(null, Array(n)).map(function () { return k + ':' + (1 + rnd(9e8)); }); }
  function mixIds(m) { var o = []; Object.keys(m).forEach(function (k) { var l = topicIds(k, m[k]), b = k.replace(/now$/, ''); if (l.length < m[k] && b !== k) l = l.concat(topicIds(b, 1e3).filter(function (i) { return o.indexOf(i) < 0; }).slice(0, m[k] - l.length)); o = o.concat(l); }); /* budget questions past their last day: that state’s other questions instead */ var tot = Object.keys(m).reduce(function (p, k) { return p + m[k]; }, 0); if (o.length < tot) o = o.concat(bankIds(function (q) { return q.s === 'gk'; }).filter(function (i) { return o.indexOf(i) < 0; }).slice(0, tot - o.length)); return mix(o); } // so many from each subject, shuffled
  function secIds(s, n) { if (s === 'english' || s === 'gk') return bankIds(function (q) { return q.s === s; }).slice(0, n); var ks = mix(G.topics.filter(function (t) { return t.sec === s; }).map(function (t) { return t.k; })), o = []; for (var i = 0; i < n; i++) o.push(ks[i % ks.length] + ':' + (1 + rnd(9e8))); return o; }
  function dailyIds() { // the same ten for everyone on a day
    var d = today(), r = G.rng(d * 7919), pick = function (s) { var l = G.topics.filter(function (t) { return t.sec === s; }), o = []; while (o.length < 3) { var k = l[Math.floor(r() * l.length)].k; if (!o.some(function (z) { return z.split(':')[0] === k; })) o.push(k + ':' + (d * 100 + o.length)); } return o; };
    var two2 = function (s) { var l = []; BANK.forEach(function (q, i) { if (q.s === s) l.push(i); }); var q = G.rng(s.length * 31), i, j, t; for (i = l.length - 1; i > 0; i--) { j = Math.floor(q() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } return ['b:' + l[d * 2 % l.length], 'b:' + l[(d * 2 + 1) % l.length]]; };
    return pick('maths').concat(pick('reasoning'), two2('english'), two2('gk'));
  }
  function due() { var t = today(); return Object.keys(D.mis).filter(function (id) { return D.mis[id].due <= t && G.make(id); }); }
  function smartIds() { // due mistakes, then weak and new topics, mixed
    var o = mix(due()).slice(0, 5), w = { weak: 4, 'new': 2, fair: 2, strong: 1 }, bag = []; TOP.forEach(function (t) { if ((t.s === 'state' || t.s === 'teach') && (!D.top[t.k] || !topicIds(t.k, 1).length)) return; for (var i = 0; i < w[level(t.k)]; i++) bag.push(t.k); }); // a state only once they have practised it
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
  var PIC = /^(?:[\u{1F000}-\u{1FAFF}\u2600-\u2604\u2607-\u2712\u2714-\u2716\u2718-\u27BF\u23E9-\u23FA]\uFE0F?)+\s+/u;
  function plain(el) { el.querySelectorAll('b,h2,h3,button,a,p').forEach(function (e) { var n = e.firstChild; if (n && n.nodeType === 3 && PIC.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(PIC, ''); }); } // the exam section uses drawn icons, not emoji
  function show(h, focus) { clearInterval(timer); timer = null; app.innerHTML = h; if (TR) TR.dom(app); plain(app); atHome = focus === 'home'; document.body.classList.toggle('sub', !atHome); if (atHome) return; if (focus !== false) { var t = app.getBoundingClientRect().top; if (t < 60 || t > 200) window.scrollTo(0, window.scrollY + t - 70); } }
  function on(sel, f) { app.querySelectorAll(sel).forEach(function (b) { b.onclick = function (e) { f(b, e); }; }); }
  function home(focus) {
    run = null; var n = due().length, dn = D.daily[today()], px = null, any = Object.keys(D.top).length, h = '';
    if (D.open) h += '<div class="pcard pgo"><b>⏸ You have a mock test in progress</b><p>' + MOCK[D.open.k].n + ' · ' + mmss(D.open.left) + ' left</p><button class="btn" data-go="resume">Continue</button> <button class="btn ghost" data-go="drop">Throw it away</button></div>';
    if (PL.x.length) { px = D.plan && pexam(D.plan.x); var py = px && pday(); h += '<div class="pcard pgo"><b>📅 What should I do today?</b><p>' + (px ? '<span class="nt">' + esc(px.n) + '</span><br><span>' + pwhen(px) + '</span>' + (py.l.length ? ' · <span>' + py.l.filter(function (z) { return z.ok; }).length + ' of ' + py.l.length + ' done today</span>' : '') : 'Choose your exam and get a short list for each day, based on the days left and your weak topics.') + '</p><button class="btn" data-go="plan">' + (px ? 'Open today’s list' : 'Choose my exam') + '</button></div>'; }
    var ln = function (g, t, d, off) { return '<li><button data-go="' + g + '"' + (off ? ' disabled' : '') + '><span><b>' + t + '</b><small>' + d + '</small></span><svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>'; };
    h += '<ul class="xr">' + ln('daily', '☀️ Today’s 10', dn != null ? 'Done: ' + dn + ' out of 10.' : 'Ten mixed questions, the same for everyone today. About 8 minutes.') + ln('mist', '🔁 My mistakes', n ? n + ' ready to try again today.' : Object.keys(D.mis).length ? 'Nothing to redo today. ' + Object.keys(D.mis).length + ' will come back on the right day.' : 'Questions you get wrong come back after 1, 3, 7 and 21 days, with new numbers.', !n) + ln('smart', '🎯 For me', any ? 'Ten questions picked from your weaker topics.' : 'Picks your weaker topics once you have answered a few.');
    if (CUR.length) { var fresh = CUR.filter(function (c) { return D.cs.indexOf(c.i) < 0; }).length; h += ln('months', '📰 Current affairs', CUR.length + ' questions on the news that exams ask about. ' + (fresh ? fresh + ' you have not seen yet.' : 'You have seen them all. New ones are added regularly.')); }
    h += ln('vs', '⚔️ Challenge a friend', 'Answer 10 questions, then send your friend the same 10. See who gets more right.') + '</ul>';
    // mocks: the ones for their exam first, the rest folded away
    var own = px ? (px.p ? px.p.map(function (z) { return PL.p[z].k; }).concat('tetcdp') : px.k ? [px.k] : []) : [], mr = function (k) { var b = D.mocks.filter(function (m) { return m.k === k; }); b = b.length ? ' · best ' + two(Math.max.apply(null, b.map(function (m) { return m.s; }))) + '/' + b[0].max : ''; return '<button class="prow" data-mock="' + k + '"><span><b>' + MOCK[k].n + '</b><small>' + MOCK[k].d + b + '</small></span><i>›</i></button>'; }, rest = Object.keys(MOCK).filter(function (k) { return own.indexOf(k) < 0; }), gr = function (t, l, op) { return !l.length ? '' : '<details class="psecd"' + (op ? ' open' : '') + '><summary>' + t + '<span class="nt">' + l.length + '</span></summary><div class="ptopics2"><div class="plist">' + l.map(mr).join('') + '</div></div></details>'; };
    h += '<h2 id="mocks">⏱ Mock tests</h2>' + (own.length ? '<div class="plist">' + own.map(mr).join('') + '</div>' : '') + '<div class="pfold">' + gr(own.length ? 'More mock tests' : 'Railway, SSC, bank and state exams', rest.filter(function (k) { return !MOCK[k].tet; }), false) + gr('Teacher tests (TET)', rest.filter(function (k) { return MOCK[k].tet; }), false) + '</div>';
    var want = px ? ptopics(px).map(function (z) { return top(z[0]).s; }) : [], secs = Object.keys(SEC).sort(function (a, b) { return (want.indexOf(b) >= 0) - (want.indexOf(a) >= 0); }), opened = false;
    h += '<h2 id="topics">📚 Practise a topic</h2><div class="pfold">' + secs.map(function (s) {
      var l = TOP.filter(function (t) { return t.s === s && (!/now$/.test(t.k) || topicIds(t.k, 1).length); }), op = !opened && want.indexOf(s) >= 0; if (op) opened = true;
      return '<details class="psecd"' + (op ? ' open' : '') + '><summary>' + SEC[s] + '<span class="nt">' + l.length + '</span></summary><div class="ptopics">' + l.map(function (t) { var a = acc(t.k), l = level(t.k); return '<button data-topic="' + t.k + '" class="l-' + l + '"><b>' + esc(t.n) + '</b><small>' + (a && a.n > 5 ? a.p + '% · ' + LV[l] : 'Start') + '</small></button>'; }).join('') + '</div></details>'; }).join('') + '</div>';
    h += '<p class="note">Your progress is kept only on this phone. Clearing the browser’s data will erase it.</p>';
    show(h, 'home'); if (HS) { window.scrollTo(0, HS); HS = 0; }
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-mock]', function (b) { nav('mock=' + b.dataset.mock); }); on('[data-topic]', function (b) { nav('topic=' + b.dataset.topic); });
  }
  var HS = 0, atHome = false; // where the start screen was scrolled to
  function nav(h) { if (atHome) HS = window.scrollY; if (location.hash.slice(1) === h) route(); else location.hash = h; }
  function go(w) {
    if (/^(daily|mist|smart|report|vs|plan)$/.test(w) && location.hash.slice(1) !== w) return nav(w); if (w === 'home') return nav(''); if (w === 'months') return location.hash === '#current' ? months() : nav('current');
    if (w === 'daily') start('Today’s 10', dailyIds(), 'daily'); else if (w === 'mist') start('My mistakes', mix(due()).slice(0, 15), 'mist'); else if (w === 'smart') start('For me', smartIds(), 'smart');
    else if (w === 'cur') start('Current affairs', curIds(15), 'cur', 'current'); else if (w === 'months') months();
    else if (w === 'report') report(); else if (w === 'vs') vsHome(); else if (w === 'plan') plan(); else if (w === 'pick') planPick(); else if (w === 'resume') { D.open.ids = D.open.ids.map(function (i) { return G.make(i) ? i : bankIds(function (q) { return q.s === 'gk'; }).filter(function (z) { return D.open.ids.indexOf(z) < 0; })[0]; }); mock(D.open); } else if (w === 'drop') { delete D.open; save(); home(); } else home();
  }
  function months() {
    var ms = []; CUR.forEach(function (c) { if (ms.indexOf(c.m) < 0) ms.push(c.m); });
    show('<button class="pback" data-go="home">← All practice</button><h2>Current affairs</h2><p><button class="btn" data-go="cur">Start 15 questions</button></p><div class="plist">' + ms.map(function (m) { var l = CUR.filter(function (c) { return c.m === m; }), s = l.filter(function (c) { return D.cs.indexOf(c.i) >= 0; }).length; return '<button class="prow" data-m="' + m + '"><span><b class="nt">' + month(m) + '</b><small>' + l.length + (l.length === 1 ? ' question' : ' questions') + '' + (s ? ' · ' + s + ' seen' : '') + '</small></span><i>›</i></button>'; }).join('') + '</div><p class="note">Every fact was checked against official pages or at least two sources. When a post, a rate or a rank changes, we take the question out.</p><p><a href="current-affairs/">Read them all with answers →</a></p>');
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-m]', function (b) { start(month(b.dataset.m), curIds(30, function (c) { return c.m === b.dataset.m; }), 'cur', 'current'); });
  }
  function enNote(t) { return !TR || t.s !== 'teach' || /(mr|hi)$/.test(t.k) ? '' : /^(readen|pedlang)$/.test(t.k) ? '<p class="note">These questions are in English, as in the exam.</p>' : LANG === 'hi' ? '' : '<p class="note">These questions are in English for now.</p>'; } // the teaching questions are in Hindi, not yet in Marathi
  function readIntro(t) {
    var l = Object.keys(PASS).filter(function (p) { return PASS[p].t === t.k; }); if (!l.length) return home();
    show('<button class="pback" data-go="home">← All practice</button><h2>' + esc(t.n) + '</h2><p>Teacher tests give one passage and one poem, with 15 questions on them.</p><p><button class="btn" data-s="15">Start a passage and a poem</button></p><h3 class="psec">Or choose one</h3><div class="plist">' + l.map(function (p) { var x = PASS[p], n = passIds(p).length, s = passSeen(p); return '<button class="prow" data-p="' + p + '"><span><b class="nt" lang="' + x.l + '">' + esc(x.n) + '</b><small>' + (x.k === 'poem' ? 'Poem' : 'Passage') + ' · ' + n + ' questions' + (s ? ' · ' + s + ' seen' : '') + '</small></span><i>›</i></button>'; }).join('') + '</div><p class="note">All passages and poems were written for Vidyavana.</p>');
    on('[data-go]', function () { nav(''); }); on('[data-s]', function () { start(t.n, topicIds(t.k, 15), 'topic', t.k); }); on('[data-p]', function (b) { start(t.n, passIds(b.dataset.p), 'topic', t.k); });
  }
  function topicIntro(k) {
    if (k === 'current') return CUR.length ? months() : home();
    var t = top(k); if (!t) return home(); if (/^read/.test(k)) return readIntro(t); var now = /now$/.test(k), have = now ? topicIds(k, 99).length : BT[k] ? BANK.filter(function (q) { return q.t === k; }).length : 1e4; if (!have) return home();
    show('<button class="pback" data-go="home">← All practice</button><h2>' + esc(t.n) + '</h2>' + (t.tips ? '<div class="pcard"><b>Remember</b><ul>' + t.tips.map(function (x) { return '<li class="nt">' + (TR ? TR.tip(x) : x) + '</li>'; }).join('') + '</ul></div>' : '') + '<p><button class="btn" data-s="' + Math.min(10, have) + '">' + Math.min(10, have) + ' questions</button>' + (have > 10 ? ' <button class="btn ghost" data-s="' + Math.min(20, have) + '">' + Math.min(20, have) + ' questions</button>' : '') + '</p>' + (NOTE[k] ? '<p><a class="btn ghost" href="/practice/' + (LANG === 'hi' ? 'hi/' : '') + 'tet-' + NOTE[k] + '/">📖 Read the short notes first</a></p>' : '') + enNote(t) + (now ? '<p class="note">The figures are from the state’s own budget papers and economic survey. When a new budget comes, we take these questions out.</p>' : ''));
    on('[data-go]', function () { nav(''); }); on('[data-s]', function (b) { start(t.n, topicIds(k, +b.dataset.s), 'topic', k); });
  }

  /* ---------- practice: answer, then see why ---------- */
  function start(title, ids, mode, k) { if (!ids.length) return home(); PO = {}; run = { title: title, ids: ids, mode: mode, k: k, i: 0, log: [] }; stat('practice-' + mode); ask(); }
  function steps(q) { return q.s.map(function (s) { return '<li>' + s + '</li>'; }).join(''); }
  function qhtml(q, i, n, extra) { var p = pid(q.id), ps = ''; if (p) { if (PO.p !== p) PO = { p: p, q: q.id, o: true }; else if (PO.q !== q.id) { PO.q = q.id; PO.o = false; PO.again = true; } ps = passHtml(p, PO.o, PO.again); } return ps + '<div class="pq"><div class="pqh"><span>' + (i + 1) + ' of ' + n + '</span>' + (q.m ? '<span class="nt">📰 ' + month(q.m, 1) + '</span>' : '<span>' + (ST[q.topic] ? ST[q.topic.replace(/now$/, '')] : SEC[q.sec]) + '</span>') + (extra || '') + (TR && G.make(q.id).q !== TR.q(G.make(q.id)).q ? '<button class="plang nt" data-lg="1">' + (EN ? NAME[LANG] : 'English') + '</button>' : '') + '</div><div class="pqt nt"' + (p ? ' lang="' + PASS[p].l + '"' : '') + '>' + q.q + '</div>'; }
  document.addEventListener('click', function (e) { var d = e.target.closest && e.target.closest('.ppass>summary'); if (d) PO.o = !d.parentNode.open; }); // keep it open or shut as they left it while they stay on a question
  function ask() {
    var q = make(run.ids[run.i]), t0 = Date.now(), n = run.ids.length, done = false;
    show('<div class="ptop"><button class="pback" data-x="1">✕ Stop</button><b>' + esc(run.title) + '</b></div><div class="pbar"><i style="width:' + run.i / n * 100 + '%"></i></div>' + qhtml(q, run.i, n, '<span class="pt" aria-hidden="true">0:00</span>') +
      '<div class="po">' + q.o.map(function (o, j) { return '<button data-o="' + j + '"><i>' + 'ABCD'[j] + '</i><span class="nt">' + esc(o) + '</span></button>'; }).join('') + '</div><button class="pskip" data-skip="1">I don’t know, show me</button><div class="pwhy" aria-live="polite"></div></div>');
    var T = app.querySelector('.pt'); timer = setInterval(function () { var s = (Date.now() - t0) / 1000; T.textContent = mmss(s); if (s > pace(q)) T.classList.add('slow'); }, 500);
    function answer(j) {
      if (done) return; done = true; clearInterval(timer); var ms = Date.now() - t0, ok = j === q.a; record(q, ok, ms); run.log.push({ id: q.id, ok: ok, j: j, ms: ms });
      app.querySelectorAll('.po button').forEach(function (b, z) { b.disabled = true; if (z === q.a) b.classList.add('ok'); else if (z === j) b.classList.add('no'); }); var sk = app.querySelector('.pskip'); if (sk) sk.remove();
      var last = run.i === n - 1, w = app.querySelector('.pwhy');
      w.innerHTML = '<p class="pv ' + (ok ? 'g' : 'r') + '">' + (ok ? '✓ Correct' : j < 0 ? 'Here is how' : '✗ Not this one') + ' <small>' + mmss(ms / 1000) + (!pid(q.id) && ms / 1000 > PACE[q.sec] * 1.3 ? ' · aim for under ' + PACE[q.sec] + ' seconds' : '') + '</small></p><ol class="nt">' + steps(q) + '</ol>' + (ok ? '' : '<p class="note">🔁 Saved. It will come back tomorrow.</p>') +
        '<p><button class="btn" data-n="1">' + (last ? 'See my result' : 'Next') + '</button>' + (!/^[bc]:/.test(q.id) && run.mode !== 'daily' ? ' <button class="btn ghost" data-like="1">One more like this</button>' : '') + '</p><p class="prep"><a href="mailto:contact@vidyavanagurukul.in?subject=' + encodeURIComponent('Practice question ' + q.id) + '">Something wrong with this question?</a></p>'; if (TR) TR.dom(w); plain(w);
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
    var L = run.log, c = L.filter(function (x) { return x.ok; }).length, n = L.length, mode = run.mode, title = run.title, k = run.k, V = run.vs, task = run.task;
    if (V && n < run.ids.length) { show('<div class="pcard"><h2>Finish to see who won</h2><p>' + (run.ids.length - n) + ' questions are left.</p><p><button class="btn" data-c="1">Continue</button> <button class="btn ghost" data-go="home">All practice</button></p></div>'); on('[data-c]', function () { ask(); }); on('[data-go]', function () { nav(''); }); return; }
    if (V) { V.b = { r: L.map(function (x) { return x.ok ? 1 : 0; }), s: Math.round(sum(L.map(function (x) { return Math.min(x.ms, 6e5); })) / 1000) }; D.vs = D.vs || {}; D.vs[key2(V)] = V.b; var vk = Object.keys(D.vs); if (vk.length > 30) delete D.vs[vk[0]]; save(); return compare(V, 'b', L); }
    if (task != null && n >= run.ids.length * .8) pdone(task);
    if (mode === 'daily' && n === 10 && D.daily[today()] == null) { D.daily[today()] = c; Object.keys(D.daily).forEach(function (d) { if (d < today() - 60) delete D.daily[d]; }); save(); }
    var p = c / n, msg = p === 1 ? 'Every one right. Try a harder mix or a mock test next.' : p >= .7 ? 'Good work. Read the ones you missed once more below.' : p >= .4 ? 'You are building it. Going over the misses below is where marks come from.' : 'This is new ground, and that is fine. Read the steps below slowly, then try a few more.';
    show('<h2>' + esc(title) + '</h2><div class="pcard pscore"><b>' + c + ' / ' + n + '</b><p>' + msg + '</p></div>' + (D.day.n >= 80 ? '<div class="pcard"><b>🌿 ' + D.day.n + ' questions today.</b><p>That is a full day’s practice. Rest and sleep help it stay in your memory.</p></div>' : '') +
      '<p>' + (task != null ? '<button class="btn" data-go="plan">Back to today’s list</button> ' : '') + (k ? '<button class="btn' + (task != null ? ' ghost' : '') + '" data-again="1">Another round</button> ' : '') + (n > 4 && n < 21 && mode !== 'mist' ? '<button class="btn' + (k || task != null ? ' ghost' : '') + '" data-vs="1">⚔️ Challenge a friend</button> ' : '') + '<button class="btn ghost" data-go="home">All practice</button></p>' + review(L.filter(function (x) { return !x.ok; })));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-again]', function () { start(title, topicIds(k, 10), 'topic', k); });
    on('[data-vs]', function () { vsSend(L, k); });
  }
  function review(l) { return !l.length ? '' : '<h3 class="psec">Go over these</h3>' + l.map(function (x) { var q = make(x.id); return '<details class="prv"><summary>' + (q.q.indexOf('<table') < 0 ? '' : 'Table: ') + '<span class="nt">' + (q.q.indexOf('<table') < 0 ? q.q.replace(/<br>/g, ' ').replace(/<\/?(ul|li|b)[^>]*>/g, ' ') : q.q.split('</table>')[1]) + '</span></summary><div>' + (q.q.indexOf('<table') < 0 ? '' : '<div class="nt">' + q.q.split('</table>')[0] + '</table></div>') + passHtml(pid(x.id), false) + '<p>' + (x.j >= 0 ? 'You chose <b>' + esc(q.o[x.j]) + '</b>. ' : '') + 'Right answer: <b>' + esc(q.o[q.a]) + '</b></p><ol class="nt">' + steps(q) + '</ol></div></details>'; }).join(''); }

  /* ---------- mock tests ---------- */
  function parts(m, l2) { return m.parts.map(function (p) { if (p) return p; if (!L2N[l2]) return null; var x = {}; x['read' + l2] = 15; x['ped' + l2] = 15; return [L2N[l2], x]; }).filter(Boolean); }
  function l2now() { return D.l2 || (LANG === 'mr' ? 'mr' : 'hi'); }
  function l2chips(l) { return '<p class="pch">' + ['mr', 'hi', 'no'].map(function (z) { return '<button data-l2="' + z + '" aria-pressed="' + (l === z) + '">' + (L2N[z] || 'Another language') + '</button>'; }).join('') + '</p>'; }
  function tetIntro(k) {
    var m = MOCK[k], l2 = l2now(), P = parts(m, l2), cnt = function (x) { return Object.keys(x).reduce(function (p, z) { return p + x[z]; }, 0); }, tot = P.reduce(function (p, x) { return p + cnt(x[1]); }, 0);
    show('<button class="pback" data-go="home">← All practice</button><h2>' + m.n + '</h2><div class="pcard"><b>Your other language</b><p>English is one of the two languages in this mock. Choose the other one.</p>' + l2chips(l2) + (l2 === 'no' ? '<p class="note">We do not have papers in Konkani, Telugu, Odia, Gujarati, Urdu and other languages yet. This part is left out, so the test has 120 questions.</p>' : '') + '</div><div class="pcard"><ul class="pparts">' + P.map(function (x) { return '<li class="nt">' + L(x[0]) + ': ' + cnt(x[1]) + '</li>'; }).join('') + '</ul><ul><li>' + tot + ' questions in ' + tot + ' minutes.</li><li>Right answer +1, wrong answer no loss, so answer every question.</li><li>You can move around, mark a question to come back to, and change answers.</li><li>If you close the page, the test waits for you.</li></ul><p class="note">The parts follow the common teacher test pattern: CTET, GTET, UPTET and most states. Some states change a part, so check your official notice. The questions are Vidyavana’s own, not past papers.</p>' + enNote({ s: 'teach', k: '' }) + '</div>' + (D.open && D.open.k === k ? '<div class="pcard pgo"><b>⏸ You have a mock test in progress</b><p>' + mmss(D.open.left) + ' left</p><button class="btn" data-go="resume">Continue</button> <button class="btn ghost" data-b="1">Start a new one</button></div>' : '<p><button class="btn" data-b="1">Start the test</button></p>'));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-l2]', function (b) { D.l2 = b.dataset.l2; save(); tetIntro(k); });
    on('[data-b]', function () {
      var ids = [], pp = P.map(function (x) { var a = [], b = []; Object.keys(x[1]).forEach(function (t) { var l = topicIds(t, x[1][t]); if (/^read/.test(t)) a = l; else b = b.concat(l); }); a = a.concat(mix(b)); ids = ids.concat(a); return [x[0], a.length]; });
      D.open = { k: k, ids: ids, p: pp, a: ids.map(function () { return -1; }), f: [], v: [0], t: ids.map(function () { return 0; }), left: tot * 60, i: 0 }; save(); stat('mock-' + k); mock(D.open);
    });
  }
  function mockIntro(k) {
    var m = MOCK[k]; if (!m) return home(); if (m.parts) return tetIntro(k); var tot = 0; Object.keys(m.sec).forEach(function (s) { tot += m.sec[s]; });
    show('<button class="pback" data-go="home">← All practice</button><h2>' + m.n + '</h2><div class="pcard"><p>' + (m.show ? m.show.map(function (z) { return z.join(': '); }) : m.sub ? Object.keys(m.mix).map(function (t) { return BT[t] + ': ' + m.mix[t]; }) : Object.keys(m.sec).map(function (s) { return SEC[s] + ': ' + m.sec[s]; })).join(' · ') + '</p><ul><li>' + tot + ' questions in ' + m.min + ' minutes.</li><li>Right answer +' + m.plus + ', wrong answer ' + (m.minus ? '−' + (m.minus === .5 ? '0.5' : m.minus < .3 ? '0.25' : '⅓') : 'no loss') + (m.e ? ', choice E 0, nothing marked −⅓.' : ', left blank 0.') + '</li>' + (m.e ? '<li>E means “not attempted”. Mark E when you skip a question, because an empty row loses marks.</li>' : '') + '<li>You can move around, mark a question to come back to, and change answers.</li><li>If you close the page, the test waits for you.</li></ul>' + (m.real ? '<p class="note">In the real exam each part is locked to ' + m.real + ' minutes. Here you have one clock, so try to keep to that yourself.</p>' : '') + (m.note ? '<p class="note">' + m.note + '</p>' + (m.tet ? enNote({ s: 'teach', k: '' }) : '') : k === 'rrb' ? '<p class="note">It follows the pattern reported for this exam’s latest cycle, with about 10 current affairs questions. The questions are Vidyavana’s own, not past papers. Check the official notice for your exam.</p>' : 'real' in m ? '<p class="note">It follows the pattern reported for this exam’s latest cycle. The questions are Vidyavana’s own, not past papers, and current affairs are not included. Check the official notice for your exam.</p>' : m.e ? '<p class="note">The time, the marks and choice E are from BPSC’s 72nd advertisement. The subject mix follows a published count of the 71st paper. The questions are Vidyavana’s own, not past papers, and Bihar’s own monthly news is not covered yet.</p>' : m.sub ? '<p class="note">The subject mix follows published reviews of the 2025 RRB NTPC shifts. The questions are Vidyavana’s own, and the 20 minutes is our time limit.</p>' : '') + '</div>' + (D.open && D.open.k === k ? '<div class="pcard pgo"><b>⏸ You have a mock test in progress</b><p>' + mmss(D.open.left) + ' left</p><button class="btn" data-go="resume">Continue</button> <button class="btn ghost" data-b="1">Start a new one</button></div>' : '<p><button class="btn" data-b="1">Start the test</button></p>'));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-b]', function () { var ids = []; Object.keys(m.sec).forEach(function (s) { ids = ids.concat((s === 'gk' || s === 'teach') && m.mix ? mixIds(m.mix) : secIds(s, m.sec[s])); }); D.open = { k: k, ids: ids, a: ids.map(function () { return -1; }), f: [], v: [0], t: ids.map(function () { return 0; }), left: m.min * 60, i: 0 }; save(); stat('mock-' + k); mock(D.open); });
  }
  function mock(S) {
    var m = MOCK[S.k], Q = S.ids.map(make), last = Date.now(), n = Q.length, PT = S.p, at = PT ? PT.map(function (_, i) { return PT.slice(0, i).reduce(function (p, x) { return p + x[1]; }, 0); }) : [], part = function (i) { var j = at.length - 1; while (j > 0 && at[j] > i) j--; return j; }; run = {}; PO = {}; draw(); window.scrollTo(0, Math.max(0, window.scrollY + app.getBoundingClientRect().top - 70)); // start at the question, not at the button just pressed
    function tick() { var now = Date.now(), d = (now - last) / 1000; last = now; if (d > 5) return; S.left -= d; S.t[S.i] += d; var c = app.querySelector('.pclock'); if (c) { c.textContent = mmss(S.left); c.classList.toggle('slow', S.left < 300); } if (S.left <= 0) return finish(true); if (Math.round(S.left) % 5 === 0) save(); }
    function draw() {
      var q = Q[S.i], secs = PT ? [] : Object.keys(m.sec); if (S.v.indexOf(S.i) < 0) S.v.push(S.i);
      show('<div class="ptop"><b class="pclock">' + mmss(S.left) + '</b><button class="btn pfin" data-fin="1">Finish</button></div>' + (PT ? '<div class="ptabs">' + PT.map(function (x, j) { return '<button data-j="' + at[j] + '"' + (part(S.i) === j ? ' aria-current="true"' : '') + '>' + x[0] + '</button>'; }).join('') + '</div>' : secs.length < 2 ? '' : '<div class="ptabs">' + secs.map(function (s) { var f = Q.map(function (z) { return z.sec; }).indexOf(s); return '<button data-j="' + f + '"' + (q.sec === s ? ' aria-current="true"' : '') + '>' + SEC[s] + '</button>'; }).join('') + '</div>') + qhtml(q, S.i, n) +
        '<div class="po">' + q.o.map(function (o, j) { return '<button data-o="' + j + '" aria-pressed="' + (S.a[S.i] === j) + '"' + (S.a[S.i] === j ? ' class="sel"' : '') + '><i>' + 'ABCD'[j] + '</i><span class="nt">' + esc(o) + '</span></button>'; }).join('') + (m.e ? '<button data-o="4" aria-pressed="' + (S.a[S.i] === 4) + '"' + (S.a[S.i] === 4 ? ' class="sel"' : '') + '><i>E</i><span>Not attempted</span></button>' : '') + '</div></div>' +
        '<div class="pnav"><button class="btn ghost" data-j="' + (S.i - 1) + '"' + (S.i ? '' : ' disabled') + '>‹ Back</button><button class="btn ghost" data-f="1" aria-pressed="' + (S.f.indexOf(S.i) >= 0) + '">' + (S.f.indexOf(S.i) >= 0 ? '★ Marked' : '☆ Mark') + '</button><button class="btn" data-j="' + (S.i + 1) + '"' + (S.i < n - 1 ? '' : ' disabled') + '>Next ›</button></div>' +
        '<details class="ppal"><summary>All questions · ' + S.a.filter(function (z) { return z >= 0; }).length + ' of ' + n + (m.e ? ' marked' : ' answered') + '</summary><div>' + Q.map(function (_, i) { return '<button data-j="' + i + '" class="' + (S.a[i] === 4 ? 'ee ' : S.a[i] >= 0 ? 'an ' : S.v.indexOf(i) >= 0 ? 'vi ' : '') + (S.f.indexOf(i) >= 0 ? 'fl ' : '') + (i === S.i ? 'cu' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div><p class="note">' + (m.e ? 'Green: answered. Grey: marked E. Orange: seen, nothing marked. Star colour: to come back to.' : 'Green: answered. Orange: seen, not answered. Star colour: marked.') + '</p></details>', false);
      var ct = app.querySelector('.ptabs [aria-current]'); if (ct) ct.parentNode.scrollLeft = ct.offsetLeft - ct.parentNode.offsetLeft - 12; // keep the current part in sight
      timer = setInterval(tick, 1000);
      on('[data-j]', function (b) { var j = +b.dataset.j; if (j < 0 || j >= n) return; tick(); S.i = j; save(); draw(); window.scrollTo(0, Math.max(0, window.scrollY + app.getBoundingClientRect().top - 70)); });
      on('[data-o]', function (b) { var j = +b.dataset.o; S.a[S.i] = S.a[S.i] === j ? -1 : j; save(); draw(); }); on('[data-f]', function () { var z = S.f.indexOf(S.i); if (z < 0) S.f.push(S.i); else S.f.splice(z, 1); save(); draw(); });
      on('[data-lg]', function () { EN = !EN; Q = S.ids.map(make); draw(); });
      on('[data-fin]', function () { var bl = S.a.filter(function (z) { return z < 0; }).length; clearInterval(timer); show('<div class="pcard"><h2>Finish the test?</h2><p>' + (bl ? bl + ' questions are still blank. ' : 'You have answered everything. ') + mmss(S.left) + ' left.</p>' + (m.e && bl ? '<p>Each blank loses ⅓ mark. Go back and mark E for the ones you are skipping.</p>' : '') + '<p><button class="btn" data-y="1">Finish and see marks</button> <button class="btn ghost" data-no="1">Go back</button></p></div>'); on('[data-y]', function () { finish(); }); on('[data-no]', function () { last = Date.now(); draw(); }); });
    }
    function finish(up) {
      clearInterval(timer); var c = 0, w = 0, em = 0, bySec = {}, log = [], slow = 0, max = n * m.plus;
      Q.forEach(function (q, i) { var a = S.a[i], g = PT ? PT[part(i)][0] : m.sub && BT[q.topic] ? q.topic : q.sec, b = bySec[g] = bySec[g] || { c: 0, w: 0, n: 0, t: 0 }; b.n++; b.t += S.t[i]; if (a === 4) em++; if (a >= 0 && a < 4) { var ok = a === q.a; ok ? (c++, b.c++) : (w++, b.w++); record(q, ok, S.t[i] * 1000); log.push({ id: q.id, ok: ok, j: a }); if (!ok && S.t[i] > pace(q) * 2) slow++; } else log.push({ id: q.id, ok: false, j: -1 }); });
      var bl = n - c - w - em, s = c * m.plus - (w + (m.e ? bl : 0)) * m.minus, prev = D.mocks.filter(function (z) { return z.k === S.k; }).slice(-1)[0]; D.mocks.push({ k: S.k, d: Date.now(), s: Math.round(s * 100) / 100, max: max, c: c, w: w, n: n }); if (D.mocks.length > 60) D.mocks.shift(); delete D.open; save(); run = null; if (D.plan && D.plan.day && D.plan.day.d === today()) D.plan.day.l.forEach(function (z, i) { if (z.mock === S.k && c + w + em >= n * .5) pdone(i); });
      var tips = [], ws = Object.keys(bySec).filter(function (z) { return bySec[z].n > 4; }).sort(function (x, y) { return bySec[x].c / bySec[x].n - bySec[y].c / bySec[y].n; })[0];
      var gain = m.plus / 4 - m.minus * 3 / 4; // what a blind guess among four options is worth on average
      if (m.e && bl) tips.push('<b>' + bl + '</b> rows had nothing marked. That cost you <b>' + two(bl * m.minus) + ' marks</b>. Mark E for every question you skip.');
      if (gain > .01 && bl) tips.push('You left <b>' + bl + ' blank</b>. With this marking, a guess gains more than it loses on average, so answer every question before time ends.');
      if (gain <= .01 && w) tips.push('Wrong answers cost you <b>' + two(w * m.minus) + ' marks</b>. With this marking, a blind guess gains nothing on average. Guess only when you can rule out at least one option.');
      if (slow) tips.push('<b>' + slow + '</b> wrong ' + (slow > 1 ? 'answers' : 'answer') + ' took more than double the usual time. Mark such questions and come back at the end.');
      if (bySec[ws].c / bySec[ws].n < .8) tips.push('<b>' + (SEC[ws] || BT[ws] || ws) + '</b> was your weakest part: ' + bySec[ws].c + ' of ' + bySec[ws].n + '. Practise it before the next mock.');
      show('<h2>' + (up ? 'Time is up. ' : '') + 'Your marks</h2><div class="pcard pscore"><b>' + two(s) + ' / ' + max + '</b><p>' + c + ' right · ' + w + ' wrong · ' + (m.e ? em + ' marked E · ' : '') + bl + ' blank' + (prev ? ' · last time ' + two(prev.s) : '') + '</p></div><div class="tw"><table class="xt"><thead><tr><th>' + (PT || m.sub ? 'Subject' : 'Section') + '</th><th>Right</th><th>Wrong</th><th>Time</th></tr></thead><tbody>' + Object.keys(bySec).map(function (z) { var b = bySec[z]; return '<tr><td>' + (SEC[z] || BT[z] || z) + '</td><td style="white-space:nowrap">' + b.c + ' of ' + b.n + '</td><td>' + b.w + '</td><td>' + mmss(b.t) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (m.tet ? '<p class="note">Pass marks are usually 60% in the general category, and lower for reserved categories. You got ' + Math.round(s / max * 100) + '%.</p>' : '') + (tips.length ? '<div class="pcard"><b>What would raise your marks</b><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' : '') + '<p>' + (D.plan && D.plan.day && D.plan.day.l.some(function (z) { return z.mock === S.k; }) ? '<button class="btn" data-go="plan">Back to today’s list</button> ' : '') + '<button class="btn ghost" data-go="report">My report</button> <button class="btn ghost" data-go="home">All practice</button></p>' + (n > 30 ? '<p class="note">Take a short break before you go over the answers.</p>' : '') + review(log.filter(function (x) { return !x.ok; })));
      on('[data-go]', function (b) { go(b.dataset.go); });
    }
  }

  /* ---------- report ---------- */
  function report() {
    var T = TOP.map(function (t) { return { t: t, a: acc(t.k), l: level(t.k) }; }).filter(function (z) { return z.a; }), tot = T.reduce(function (p, z) { return p + z.a.all; }, 0);
    T.sort(function (x, y) { return x.a.p - y.a.p; }); var next = T.filter(function (z) { return z.l === 'weak' || z.l === 'fair'; }).slice(0, 3), M = D.mocks.slice(-8).reverse();
    show('<button class="pback" data-go="home">← All practice</button><h2>My report</h2>' + (!T.length ? '<p>Answer a few questions first. Your strong and weak topics will show up here.</p><p><button class="btn" data-go="daily">Start today’s 10</button></p>' :
      '<p>' + tot + ' questions answered so far.</p>' + (next.length ? '<div class="pcard"><b>Work on these next</b><p>' + next.map(function (z) { return '<button class="btn ghost" data-topic="' + z.t.k + '">' + esc(z.t.n) + '</button>'; }).join(' ') + '</p></div>' : '') +
      '<h3 class="psec">Topics, weakest first</h3><p class="note">Based on your last 20 answers in each.</p>' + T.map(function (z) { var sl = !/^read/.test(z.t.k) && z.a.t > PACE[z.t.s] * 1.3; return '<div class="prow2"><span><b>' + esc(z.t.n) + '</b><small>' + LV[z.l] + ' · ' + Math.round(z.a.t) + ' s a question' + (sl ? ' (aim for ' + PACE[z.t.s] + ')' : '') + '</small></span><span class="pmt l-' + z.l + '"><i style="width:' + z.a.p + '%"></i></span><b>' + z.a.p + '%</b></div>'; }).join('')) +
      (M.length ? '<h3 class="psec">Mock tests</h3>' + M.map(function (x) { return '<div class="prow2"><span><b>' + MOCK[x.k].n + '</b><small>' + new Date(x.d).toLocaleDateString(TR ? LANG + '-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'short' }) + ' · ' + x.c + ' right, ' + x.w + ' wrong</small></span><span class="pmt"><i style="width:' + Math.max(0, x.s / x.max * 100) + '%"></i></span><b>' + two(x.s) + '/' + x.max + '</b></div>'; }).join('') : ''));
    on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-topic]', function (b) { topicIntro(b.dataset.topic); });
  }

  /* ---------- challenge a friend: the link itself carries the questions and the score, so nothing is stored by us ---------- */
  function enc(id) { var p = id.split(':'); return p[0] === 'b' || p[0] === 'c' ? p[0] + p[1] : p[0] + '-' + (+p[1]).toString(36); }
  function dec(s) { var m = /^([bc])(\d{1,6})$/.exec(s); if (m) return m[1] + ':' + m[2]; m = /^([a-z]{2,12})-([0-9a-z]{1,7})$/.exec(s); return m ? m[1] + ':' + parseInt(m[2], 36) : ''; }
  function bits(l) { return parseInt('1' + l.map(function (x) { return x ? 1 : 0; }).join(''), 2).toString(36); }
  function unbits(s, n) { var b = /^[0-9a-z]{1,6}$/.test(s) ? parseInt(s, 36).toString(2).slice(1) : ''; return b.length === n ? b.split('').map(Number) : null; }
  function pack(v) { return v.b ? ['2', v.ids.map(enc), bits(v.a.r), v.a.s, v.t, bits(v.b.r), v.b.s].join('/') : ['1', v.ids.map(enc), bits(v.a.r), v.a.s, v.t].join('/'); }
  function unpack(s) {
    try { s = decodeURIComponent(s); } catch (e) {} var p = s.split('/'), ids = (p[1] || '').split(',').map(dec), n = ids.length, a = unbits(p[2] || '', n), b = p[0] === '2' ? unbits(p[5] || '', n) : null;
    if (!/^[12]$/.test(p[0]) || n < 3 || n > 20 || !a || (p[0] === '2' && !b)) return null;
    var ok = ids.map(function (i) { try { return !!(i && G.make(i)); } catch (e) { return false; } }), keep = function (l) { return l.filter(function (_, i) { return ok[i]; }); }; // a news question past its last day drops out for both
    var v = { ids: keep(ids), a: { r: keep(a), s: Math.min(+p[3] || 0, 35999) }, t: top(p[4]) ? p[4] : 'mix', lost: n - keep(ids).length }; if (b) v.b = { r: keep(b), s: Math.min(+p[6] || 0, 35999) }; return v.ids.length < 3 ? null : v;
  }
  function sum(l) { return l.reduce(function (p, x) { return p + x; }, 0); }
  function key2(v) { return v.ids.map(enc).join() + '/' + bits(v.a.r); }
  function mixed10() { var ks = function (s) { return mix(G.topics.filter(function (t) { return t.sec === s; })).slice(0, 3).map(function (t) { return t.k + ':' + (1 + rnd(9e8)); }); }; return mix(ks('maths').concat(ks('reasoning'), secIds('english', 2), secIds('gk', 2))); }
  function vsNew(t) { if (t && t !== 'mix' && top(t)) start(top(t).n, topicIds(t, 10), 'topic', t); else start('Mixed 10', mixed10(), 'mixed'); }
  function send(text, v) { var u = location.origin + '/practice/' + (TR ? LANG + '/' : '') + 'challenge/#' + pack(v); if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text: text, url: u }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + u), '_blank', 'noopener'); }
  function vsSend(l, t) { // l: the answers just given
    var v = { ids: l.map(function (x) { return x.id; }), a: { r: l.map(function (x) { return x.ok ? 1 : 0; }), s: Math.round(sum(l.map(function (x) { return Math.min(x.ms, 6e5); })) / 1000) }, t: t || 'mix' }, k = key2(v);
    D.sent = (D.sent || []).filter(function (x) { return x !== k; }).concat(k).slice(-20); save(); stat('vs-send'); send(L('⚔️ I got ' + sum(v.a.r) + ' out of ' + v.ids.length + ' in Vidyavana exam practice. Can you beat me? Same questions, no sign-in:'), v);
  }
  function vsHome() {
    show('<button class="pback" data-go="home">← All practice</button><h2>⚔️ Challenge a friend</h2><div class="pcard"><ol class="pol"><li>Answer 10 questions.</li><li>Send the link on WhatsApp.</li><li>Your friend gets the same 10, and sees both scores.</li><li>They can send their score back to you.</li></ol><p><button class="btn" data-v="mix">Start with a mixed 10</button></p></div><h3 class="psec">Or pick a topic</h3><div class="ptopics">' + TOP.filter(function (t) { return topicIds(t.k, 5).length > 4; }).map(function (t) { return '<button data-v="' + t.k + '"><b>' + esc(t.n) + '</b><small>' + SEC[t.s] + '</small></button>'; }).join('') + '</div>');
    on('[data-go]', function () { nav(''); }); on('[data-v]', function (b) { vsNew(b.dataset.v); });
  }
  function vsOpen(s) {
    var v = unpack(s); if (!v) { show('<div class="pcard"><h2>This challenge has ended</h2><p>The link is incomplete, or its questions are out of date. You can start a new one.</p><p><button class="btn" data-go="vs">Start a new challenge</button> <button class="btn ghost" data-go="home">All practice</button></p></div>'); return on('[data-go]', function (b) { go(b.dataset.go); }); }
    var n = v.ids.length, k = key2(v), mine = (D.sent || []).indexOf(k) >= 0, old = (D.vs || {})[k];
    if (v.b) return compare(v, mine ? 'a' : old ? 'b' : ''); if (old && old.r.length === n) { v.b = old; return compare(v, 'b'); }
    show('<div class="pcard pscore"><b>⚔️</b><h2>' + (mine ? 'This is the challenge you sent' : 'A friend challenged you') + '</h2><p>' + (mine ? 'Send the link to a friend. When they finish, they can send their score back.' : 'They got <b>' + sum(v.a.r) + ' of ' + n + '</b> in ' + mmss(v.a.s) + '. You get the same ' + n + ' questions.') + '</p>' + (v.t === 'mix' ? '' : '<p><span>' + esc(top(v.t).n) + '</span></p>') + '<p>' + (mine ? '<button class="btn" data-re="1">Send it again</button>' : '<button class="btn" data-y="1">Accept the challenge</button>') + '</p><p class="note">Right answers count first. Time only decides a tie.</p></div>');
    on('[data-re]', function () { send(L('⚔️ I got ' + sum(v.a.r) + ' out of ' + n + ' in Vidyavana exam practice. Can you beat me? Same questions, no sign-in:'), v); });
    on('[data-y]', function () { start('Challenge', v.ids.slice(), 'vs'); run.vs = v; });
  }
  function compare(v, me, log) { // me: 'a' sent it, 'b' answered it, '' only looking
    var n = v.ids.length, A = sum(v.a.r), B = sum(v.b.r), d = A - B || v.b.s - v.a.s, w = d > 0 ? 'a' : d < 0 ? 'b' : '', tie = A === B, my = me === 'a' ? v.a : v.b, fr = me === 'a' ? v.b : v.a;
    var h = !me ? (w ? (w === 'a' ? 'The challenger won' : 'The friend won') : 'It is a draw') : !w ? 'It is a draw' : w === me ? '🏆 You won' : 'Your friend won this one', row = function (n2, x) { return '<p class="pvl">' + n2 + '</p><div class="pvm" role="img" aria-label="' + sum(x.r) + ' / ' + n + '">' + x.r.map(function (r) { return '<i class="' + (r ? 'y' : 'n') + '">' + (r ? '✓' : '✗') + '</i>'; }).join('') + '</div>'; };
    show('<div class="pcard pscore"><h2>' + h + '</h2><div class="pvs"><div><small>' + (me ? 'You' : 'Challenger') + '</small><b>' + sum((me ? my : v.a).r) + '</b><small>' + mmss((me ? my : v.a).s) + '</small></div><i>:</i><div><small>Friend</small><b>' + sum((me ? fr : v.b).r) + '</b><small>' + mmss((me ? fr : v.b).s) + '</small></div></div>' + (tie && w ? '<p>Same score, so the quicker one wins.</p>' : '') +
      row(me ? 'You' : 'Challenger', me ? my : v.a) + row('Friend', me ? fr : v.b) + (v.lost ? '<p class="note">Some questions went out of date, so they were left out for both.</p>' : '') + '</div><p>' + (me === 'b' ? '<button class="btn" data-s="1">Send my score back</button> ' : '') + '<button class="btn' + (me === 'b' ? ' ghost' : '') + '" data-n="1">' + (me ? 'New challenge' : 'Start my own challenge') + '</button> <button class="btn ghost" data-go="home">All practice</button></p>' + (log ? review(log.filter(function (x) { return !x.ok; })) : ''));
    on('[data-go]', function () { nav(''); }); on('[data-n]', function () { vsNew(v.t); }); on('[data-s]', function () { stat('vs-reply'); send(L('⚔️ Challenge done: I got ' + B + ', you got ' + A + '. See both scores:'), v); });
  }

  /* ---------- what should I do today? ---------- */
  var PL = { x: [], g: {} }, TALL = 'polity history geography science culture economy computer static'.split(' ');
  function pap(x) { return x.p ? PL.p[D.plan && x.p.indexOf(D.plan.pa) >= 0 ? D.plan.pa : x.p[0]] : null; } // which paper of a teacher test
  function pexam(i) { return PL.x.filter(function (x) { return x.i === i; })[0]; }
  function pleft(x) { var t = today(), P = D.plan, own = x.s && P && P.x === x.i && x.s.indexOf(P.on) >= 0, one = x.pd && P && P.x === x.i && x.pd[x.p.indexOf(P.pa) < 0 ? x.p[0] : P.pa], l = (one ? [one] : own ? [P.on] : x.d).map(function (d) { return Date.parse(d) / 864e5 - t; }); l = l.filter(function (z) { return z >= 0; }); return l.length ? l[0] : x.d.length ? -1 : null; } // days to the next exam day, -1 when it has passed, null when no date is out
  function pwhen(x) { var l = pleft(x); return l === null ? (x.m && x.m >= new Date().toISOString().slice(0, 7) ? 'Expected in ' + month(x.m) : 'Date not out yet') : l < 0 ? 'The exam date has passed' : l === 0 ? 'The exam is today' : l === 1 ? 'The exam is tomorrow' : l + ' days left'; }
  function pdate(d) { return new Date(d + 'T00:00:00Z').toLocaleDateString(TR ? LANG + '-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  function ptopics(x) { // [topic, group, weight of the group in this exam]
    var o = [], pp = pap(x), l2 = x.l2 && x.l2.length === 1 ? x.l2[0] : D.l2; (pp ? pp.t.split(' ').concat(L2N[l2] && (x.l2 || []).indexOf(l2) >= 0 ? ['read' + l2, 'ped' + l2 + '*2'] : []) : x.t).forEach(function (s) { var p = s.split('*'), k = p[0], l = k === 'gk' ? TALL : BT[k] ? [k] : TOP.filter(function (t) { return t.s === k; }).map(function (t) { return t.k; }); l = l.filter(function (z) { return topicIds(z, 1).length; }); l.forEach(function (z) { o.push([z, k, (+p[1] || 1) / l.length]); }); }); return o;
  }
  function pmin(k, n) { return /^read/.test(k) ? 9 : Math.max(3, Math.round(n * PACE[top(k).s] * 1.4 / 60)); } // answering plus reading the reason
  function makeDay() {
    var P = D.plan, x = pexam(P.x), l = pleft(x), t = today(), T = [], left = P.m, r = G.rng(t * 7919 + G.hash(P.x)), nd = Math.min(15, due().length);
    if (l === 0 || l < 0 && l !== null) return { d: t, x: P.x, m: P.m, l: [] };
    if (l === 1) { T.push(nd ? { k: 'mist', n: Math.min(10, nd) } : { k: ptopics(x)[0][0], n: 5 }); return { d: t, x: P.x, m: P.m, l: T, easy: 1 }; }
    var mk = x.p ? pap(x).k : x.k; if (mk && P.no !== t && (l !== null && l <= 30 ? l % 5 === 2 : new Date().getDay() === 0)) T.push({ k: 'mock', mock: mk }); // a full test every fifth day in the last month, else on Sundays
    else {
      if (nd > 2) { nd = Math.min(nd, P.m < 30 ? 6 : 15); T.push({ k: 'mist', n: nd }); left -= Math.round(nd * .8); }
      var tp = ptopics(x), W = { weak: 5, 'new': 3, fair: 2, strong: 1 }, used = {};
      if (tp.some(function (z) { return z[0] === 'current'; }) && (P.m >= 40 || t % 2)) { T.push({ k: 'current', n: 10 }); left -= 5; } tp = tp.filter(function (z) { return z[0] !== 'current'; });
      while (tp.length && left > 3 && T.length < 7) { // by the subject’s share of the paper and by how weak they are in it; a group picked once today counts a third
        var f = tp.map(function (z) { return z[2] * W[level(z[0])] / Math.pow(3, used[z[1]] || 0) * (pmin(z[0], 10) > left + 6 ? 0 : 1); }), tot = f.reduce(function (p, z) { return p + z; }, 0); if (!tot) break; tot *= r(); var i = 0; while (i < f.length - 1 && (tot -= f[i]) > 0) i++;
        var pk = tp.splice(i, 1)[0]; used[pk[1]] = (used[pk[1]] || 0) + 1; var nq = P.m > 50 && PACE[top(pk[0]).s] < 30 ? topicIds(pk[0], 20).length : /^read/.test(pk[0]) ? topicIds(pk[0], 10).length : 10; T.push({ k: pk[0], n: nq }); left -= pmin(pk[0], nq); // quick subjects get 20 on a long day
      }
    }
    return { d: t, x: P.x, m: P.m, l: T };
  }
  function pday() { var P = D.plan, y = P.day; if (!y || y.d !== today() || y.x !== P.x || y.m !== P.m) { P.day = makeDay(); save(); } return P.day; }
  function pdone(i) { var y = D.plan && D.plan.day; if (!y || !y.l[i]) return; y.l[i].ok = 1; if (y.l.every(function (z) { return z.ok; })) { D.plan.log = (D.plan.log || []).filter(function (z) { return z > today() - 30 && z !== today(); }).concat(today()); stat('plan-done'); } save(); }
  function plan() {
    var P = D.plan, x = P && pexam(P.x); if (!x) return planPick(); var y = pday(), l = pleft(x), dn = y.l.filter(function (z) { return z.ok; }).length, all = y.l.length && dn === y.l.length, nx = y.l.map(function (z) { return !z.ok; }).indexOf(true), h = '<button class="pback" data-go="home">← All practice</button><div class="pcard pscore"><p class="nt pxn">' + esc(x.n) + '</p><b class="pdl">' + pwhen(x) + '</b></div>';
    if (x.p && x.p.length > 1) h += '<div class="pcard"><b>Which paper are you taking?</b><p class="pch">' + x.p.map(function (z) { return '<button data-pa="' + z + '" aria-pressed="' + (PL.p[z] === pap(x)) + '">' + { '1': 'Paper 1: Classes 1 to 5', '2m': 'Paper 2: Maths and Science', '2s': 'Paper 2: Social Studies' }[z] + '</button>'; }).join('') + '</p></div>';
    if (x.l2 && x.l2.length > 1) h += '<div class="pcard"><b>Your other language</b><p class="pch">' + x.l2.map(function (z) { return '<button data-l2="' + z + '" aria-pressed="' + (D.l2 === z) + '">' + (L2N[z] || 'Another language') + '</button>'; }).join('') + '</p></div>';
    if (x.s) h += '<div class="pcard"><b>Which day is your exam?</b><p>It is on your admit card. We count from the first day until you choose.</p><p class="pch">' + x.s.map(function (d) { return '<button class="nt" data-on="' + d + '" aria-pressed="' + (P.on === d) + '">' + pdate(d) + '</button>'; }).join('') + '</p></div>';
    if (l !== null && l < 0) h += '<div class="pcard"><p>We hope it went well. Choose your next exam when you are ready.</p><p><button class="btn" data-go="pick">Choose an exam</button></p></div>';
    else if (l === 0) h += '<div class="pcard"><h3 class="psec">Good luck today 🌿</h3><p>No new study now. Check your admit card, photo and ID, reach early, and read each question twice.</p></div>';
    else {
      h += '<h3 class="psec">' + (y.easy ? 'A light day before the exam' : 'Your list for today') + '</h3>' + (y.easy ? '<p>Only a quick look back. Pack your admit card and ID, and sleep on time.</p>' : '') + '<div class="plist">' + y.l.map(function (z, i) { var mk = z.k === 'mock', nm = mk ? MOCK[z.mock].n : z.k === 'mist' ? 'My mistakes' : top(z.k).n; return '<button class="prow' + (z.ok ? ' pok' : '') + '" data-t="' + i + '"><span><b>' + nm + '</b><small>' + (z.ok ? 'Done' : mk ? 'Full test · ' + MOCK[z.mock].min + ' minutes' : z.n + ' questions · about ' + (z.k === 'mist' ? Math.max(3, Math.round(z.n * .8)) : pmin(z.k, z.n)) + ' minutes') + '</small></span><i>' + (z.ok ? '✓' : '›') + '</i></button>'; }).join('') + '</div>';
      if (y.l.some(function (z) { return z.k === 'mock' && !z.ok; })) h += '<p class="note">Today is a full test day. Pick a time when nobody will disturb you.</p><p><button class="btn ghost" data-nomock="1">Not today, give me a short list</button></p>';
      if (all) h += '<div class="pcard pgo"><b>Today’s list is done 🌿</b><p>Rest well. A new list will be ready tomorrow.</p></div>'; else if (nx >= 0 && !y.l.some(function (z) { return z.k === 'mock'; })) h += '<p><button class="btn" data-t="' + nx + '">' + (dn ? 'Next on the list' : 'Start') + '</button></p>';
      h += '<div class="pcard"><b>Time you have each day</b><p class="pch">' + [20, 40, 60].map(function (m) { return '<button data-m="' + m + '" aria-pressed="' + (P.m === m) + '">' + m + ' minutes</button>'; }).join('') + '</p></div>';
    }
    h += '<div class="pcard"><b>Not covered here</b><ul>' + x.g.map(function (g) { return '<li class="nt">' + esc(PL.g[g][TR ? (LANG === 'hi' ? 1 : 2) : 0]) + '</li>'; }).join('') + '</ul><p>Use your books and the official syllabus for these.</p></div><p><a class="btn ghost" href="/exams/' + (TR ? LANG + '/' : '') + x.i + '/">Exam dates and pattern</a> <button class="btn ghost" data-go="pick">Change exam</button></p><p class="note">Your weaker topics come more often. The list is kept only on this phone.</p>';
    show(h); on('[data-on]', function (b) { P.on = b.dataset.on; P.day = null; save(); plan(); }); on('[data-pa]', function (b) { P.pa = b.dataset.pa; P.day = null; save(); plan(); }); on('[data-l2]', function (b) { D.l2 = b.dataset.l2; P.day = null; save(); plan(); }); on('[data-go]', function (b) { go(b.dataset.go); }); on('[data-m]', function (b) { P.m = +b.dataset.m; save(); plan(); }); on('[data-nomock]', function () { P.no = today(); P.day = null; save(); plan(); });
    on('[data-t]', function (b) { var i = +b.dataset.t, z = y.l[i]; if (z.k === 'mock') return mockIntro(z.mock); var ids = z.k === 'mist' ? mix(due()).slice(0, z.n) : topicIds(z.k, z.n); if (!ids.length) { pdone(i); return plan(); } start(z.k === 'mist' ? 'My mistakes' : top(z.k).n, ids, 'plan', z.k === 'mist' ? '' : z.k); run.task = i; });
  }
  function planPick() {
    var l = PL.x.map(function (x) { return { x: x, l: pleft(x) }; }).filter(function (z) { return z.l === null || z.l > 0; }).sort(function (a, b) { return (a.l === null ? a.x.m ? 900 : 999 : a.l) - (b.l === null ? b.x.m ? 900 : 999 : b.l); });
    show('<button class="pback" data-go="home">← All practice</button><h2>📅 Which exam is yours?</h2><p>You get a short list for each day, based on the days left and your weak topics.</p><div class="plist">' + l.map(function (z) { return '<button class="prow" data-x="' + z.x.i + '"><span><b class="nt">' + esc(z.x.n) + '</b><small>' + pwhen(z.x) + '</small></span><i>›</i></button>'; }).join('') + '</div><p class="note">JEE, NEET, GATE and a few others are missing because we do not have their subjects yet.</p>');
    on('[data-go]', function () { nav(''); }); on('[data-x]', function (b) { planSet(b.dataset.x); });
  }
  function planSet(i) { try { localStorage.setItem('vv2-exam', JSON.stringify(i)); } catch (e) {} D.plan = { x: i, on: '', pa: D.plan ? D.plan.pa : '', m: D.plan ? D.plan.m : 40, log: D.plan ? D.plan.log : [] }; save(); stat('plan-start'); plan(); }
  function planLink(i) { // from an exam page
    var P = D.plan, x = pexam(i); if (!x) return plan(); if (!P || !pexam(P.x) || P.x === i || pleft(pexam(P.x)) === -1) return P && P.x === i ? plan() : planSet(i);
    show('<div class="pcard"><h2>Change your exam?</h2><p>Your plan now is for:</p><p><b class="nt">' + esc(pexam(P.x).n) + '</b></p><p>Change it to:</p><p><b class="nt">' + esc(x.n) + '</b></p><p><button class="btn" data-y="1">Change</button> <button class="btn ghost" data-no="1">Keep it</button></p></div>'); on('[data-y]', function () { planSet(i); }); on('[data-no]', plan);
  }

  function route() { var h = location.hash.slice(1).split('='); if (h[0] === 'vs' && h[1]) vsOpen(h[1]); else if (h[0] === 'plan' && PL.x.length) { if (h[1]) planLink(h[1]); else plan(); } else if (h[0] === 'topic' && top(h[1])) topicIntro(h[1]); else if (h[0] === 'mock' && MOCK[h[1]]) mockIntro(h[1]); else if (h[0] === 'current' && CUR.length) months(); else if (/^(daily|mist|smart|report|vs)$/.test(h[0])) go(h[0]); else if (h[0] === 'resume' && D.open) go('resume'); else { home(false); if (/^(mocks|topics|tet)$/.test(h[0])) { var e = document.getElementById(h[0] === 'tet' ? 'mocks' : h[0]); if (e) e.scrollIntoView(); } } }
  app.innerHTML = '<p class="note">' + L('Loading the questions…') + '</p>';
  function json(r) { if (!r.ok) throw 0; return r.json(); }
  Promise.all([fetch('/data/practice-bank.json?v=6').then(json), fetch('/data/current.json', { cache: 'no-cache' }).then(json).catch(function () { return { q: [] }; }), fetch('/data/plan.json', { cache: 'no-cache' }).then(json).catch(function () { return PL; }), fetch('/data/passages.json?v=1').then(json)]).then(function (z) {
    var d = new Date(), t = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    BANK = z[0]; G.bank(BANK); CUR = z[1].q.filter(function (c) { return c.u >= t; }).sort(function (a, b) { return a.m < b.m ? 1 : a.m > b.m ? -1 : 0; }); SCUR = (z[1].st || []).filter(function (c) { return c.u >= t; }); G.current(CUR.concat(SCUR)); PL = z[2]; PASS = z[3]; route(); }).catch(function () { app.innerHTML = '<p>' + L('Could not load the questions. Please check your internet and reload the page.') + '</p>'; });
  addEventListener('hashchange', route);
})();
