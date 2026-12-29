/* Hindi and Marathi for the exam practice (works in the browser and in Node).
   The question engine stays in English and stays the only place where answers are worked out.
   This file swaps whole sentences, using the sentence tables in js/practice-hi.js and js/practice-mr.js
   (made from content/practice-lang.txt), so an id has the same numbers and the same answer in every language. */
(function (root) {
  'use strict';
  var FEM = /^(Asha|Meena|Farida|Leela|Nisha|Priya|Tara|Usha|Bela|Chetna|Esha|Gita)$/;
  var MON = 'January|February|March|April|May|June|July|August|September|October|November|December';
  function rule(p) {
    var re = '', i = 0, m, T = /\{(n|o|M|s|)\}/g;
    while ((m = T.exec(p[0]))) { re += esc(p[0].slice(i, m.index)); i = T.lastIndex; re += m[1] === 'n' ? '([\\d,]+(?:\\.\\d+)?)' : m[1] === 'o' ? '(\\d+)(?:th|st|nd|rd)' : m[1] === 'M' ? '(' + MON + ')' : m[1] === 's' ? 's?' : '([\\s\\S]+?)'; }
    return [new RegExp('^' + re + esc(p[0].slice(i)) + '$'), p[1]];
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  function make(P, G) {
    var hi = P.lang === 'hi', C = {};
    function rules(k) { return C[k] || (C[k] = P[k].map(rule)); }
    function ord(n) { var s = (hi ? { 1: 'पहला', 2: 'दूसरा', 3: 'तीसरा', 4: 'चौथा', 6: 'छठा' } : { 1: 'पहिला', 2: 'दुसरा', 3: 'तिसरा', 4: 'चौथा' })[n]; return s || n + (hi ? 'वाँ' : 'वा'); }
    function word(w, f) { return f && P.w[w + '#' + f] || P.w[w]; }
    function dot(s) { return hi ? s.replace(/\.$/, '।') : s; }
    function tr(s, set, f) {
      if (word(s, f)) return word(s, f); if (!/[A-Za-z]/.test(s)) return dot(s);
      var R = rules(set), m, i;
      for (i = 0; i < R.length; i++) if ((m = R[i][0].exec(s))) return R[i][1].replace(/\{(\d)(?:\?([^|}]*)\|([^}]*)|(~)|#(\w+))?\}/g, function (_, n, a, b, o, k) { var v = m[n]; return a !== undefined ? (FEM.test(v) ? b : a) : o ? ord(v) : tr(v, set, k); });
      if (set === 'q' && s.indexOf('<table') === 0) { i = s.indexOf('</table>') + 8; return s.slice(0, i).replace(/<th>([^<]+)<\/th>/g, function (_, w) { return '<th>' + tr(w, set) + '</th>'; }) + tr(s.slice(i), set); }
      if (set === 'q' && s.indexOf('<svg') === 0) { i = s.indexOf('</svg>') + 6; var g = s.slice(0, i); if (g.indexOf('class="fg tl"') > 0) g = g.replace(/(<text[^>]*>)([^<]*[a-z]{2}[^<]*)(<)/g, function (_, a, w, b) { return a + tr(w, set) + b; }); return g + tr(s.slice(i), set); }
      if (s.indexOf('<li>') === 0) return s.replace(/<li>(.*?)<\/li>/g, function (_, w) { return '<li>' + tr(w, set) + '</li>'; });
      var sep = s.indexOf(' · ') > 0 ? ' · ' : ', ', l = s.split(sep); if (l.length > 1 && (sep !== ', ' || l.every(function (w) { return P.w[w]; }))) return l.map(function (w) { return tr(w, set); }).join(sep);
      return /[a-z]{2}/.test(s) ? s : dot(s);
    }
    // one question from VVGen.make(), in this language
    function q(z) {
      if (!z) return z; if (z.id.slice(0, 2) === 'n:') { var t = q(G.make(z.id.slice(2))); if (t.q === G.make(z.id.slice(2)).q) return z; var u = {}; for (var j in t) u[j] = t[j]; u.id = z.id; u.nat = z.nat; return u; } if (z.id.slice(0, 2) === 'c:') return G.make(z.id, P.lang); var o = {}; for (var k in z) o[k] = z[k];
      if (z.id[0] === 'b') { var i = +z.id.slice(2), b = P.bank && P.bank[i], src = G.src(i); if (!b) return z; if (typeof b === 'string') { o.s = [b]; return o; } o.q = b[0]; o.o = z.o.map(function (t) { return b[1 + src.o.indexOf(t)]; }); o.s = [b[5]]; return o; }
      if (z.topic === 'relations') { var r = P.rel[z.meta.r], fill = function (s) { return s.replace(/\{(\w)\}/g, function (_, c) { return z.meta.l['abcd'.indexOf(c)]; }); }, all = [r[2]].concat(r[3]); o.q = fill(r[0]) + '<br>' + fill(r[1]); o.o = z.o.map(function (t) { return all[z.meta.o.indexOf(t)]; }); o.s = [fill(r[4]), tr('Answer: <b>#</b>. Drawing a small family tree makes these quick.', 'q').replace('#', r[2])]; return o; }
      o.q = tr(z.q, 'q'); o.o = z.o.map(function (t) { return z.sec === 'sci' && / (m|cm|s)$/.test(t) ? t : tr(t, 'q'); }); /* science papers keep m, cm and s in every language */ o.s = z.s.map(function (t) { return tr(t, 'q'); }); return o;
    }
    function ui(s) { return tr(s, 'ui'); }
    // translate the app's own words inside an element; anything marked class "nt" is left alone
    function dom(el) {
      if (el.nodeType === 3) { var t = el.nodeValue, c = t.trim(); if (c && /[A-Za-z]/.test(c)) { var u = ui(c); if (u !== c) el.nodeValue = t.replace(c, function () { return u; }); } return; }
      if (el.nodeType !== 1 || el.classList.contains('nt')) return;
      if (el.children.length && !el.querySelector('.nt,button,a,div,p')) { var h = el.innerHTML.trim(); if (rules('ui').some(function (r) { return r[0].test(h); })) { el.innerHTML = ui(h); return; } } // a whole sentence with bold parts in it
      Array.prototype.slice.call(el.childNodes).forEach(dom);
    }
    return { lang: P.lang, q: q, ui: ui, tip: function (s) { return tr(s, 'tips'); }, word: function (s) { return P.w[s] || s; }, dom: dom };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.VVTr = make;
})(typeof window !== 'undefined' ? window : this);
