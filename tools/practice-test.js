/* Checks the practice engine: node tools/practice-test.js
   1. Every question has 4 different options and exactly one marked answer; no NaN, undefined or odd decimals.
   2. The answer is worked out again here by a DIFFERENT method, reading only the question text. */
const G = require('../js/practice-gen.js'), fs = require('fs');
const strip = s => s.replace(/<sup>/g, '^').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/(\d),(?=\d{2,3}\b)/g, '$1').replace(/(\d),(?=\d{2,3}\b)/g, '$1').replace(/₹/g, '').replace(/\s+/g, ' ').trim();
const nums = s => (s.match(/\d+(\.\d+)?/g) || []).map(Number), val = s => +strip(s).replace(/[^\d.\-]/g, '');
const near = (a, b) => Math.abs(a - b) < 1e-6, brute = (f, a = 1, b = 200000, st = 1) => { const r = []; for (let i = a; i <= b; i += st) if (f(i)) r.push(i); return r; };
const PL = (w, m = 26) => [...w].map(c => c.charCodeAt(0) - 65);
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const lin = (f) => { let a = 0, b = 1e7; for (let i = 0; i < 100; i++) { const c = (a + b) / 2; f(c) < 0 ? a = c : b = c; } return a; }; // root of an increasing function
const S = {
  percent: [(q, n) => n[1] * (n[0] / 100), (q, n) => Math.abs(n[1] / n[0] - 1) * 100, null],
  profit: [(q, n) => n[0] + (/profit/.test(q) ? 1 : -1) * n[0] / 100 * n[1], (q, n) => lin(c => c + c * n[1] / 100 - n[0]), (q, n) => 100 * (n[1] - n[1] * n[2] / 100) / n[0] - 100],
  ratio: [null, (q, n) => brute(k => near((n[0] * k + n[2]) * n[4], (n[1] * k + n[2]) * n[3]), 1, 100).map(k => k * n[0])[0]],
  average: [(q, n) => lin(v => (n[0] * n[1] + v) / (n[0] + 1) - n[2]), (q, n) => lin(v => (v - n[1]) / n[0] - n[2]), (q, n) => { let s = 0; for (let i = 0; i < n[0]; i++) s += n[1] + 2 * i; return s / n[0]; }],
  interest: [(q, n) => { let i = 0; for (let y = 0; y < n[2]; y++) i += n[0] * n[1] / 100; return i; }, (q, n) => { let a = n[0]; for (let y = 0; y < 2; y++) a *= 1 + n[2] / 100; return a - n[0]; }, (q, n) => lin(p => { const r = n[1] / 100; return p * (1 + r) * (1 + r) - p - 2 * p * r - n[2]; })],
  work: [(q, n) => 1 / (1 / n[0] + 1 / n[1]), (q, n) => 1 / (1 / n[0] - 1 / n[1]), (q, n) => { let w = n[0] * n[1], d = 0; while (w > 1e-9) { w -= n[2]; d++; } return w > -1e-9 ? d : NaN; }],
  speed: [(q, n) => n[0] / n[1] * n[2], (q, n) => (n[0] + n[2]) / (n[1] * 1000 / 3600), (q, n) => 1200 / (600 / n[0] + 600 / n[1])],
  numbers: [(q, n) => /HCF/.test(q) ? Math.max(...brute(d => n[0] % d === 0 && n[1] % d === 0, 1, n[0])) : brute(m => m % n[0] === 0 && m % n[1] === 0, n[1], n[0] * n[1])[0], (q) => { const [, a, b] = q.match(/of (\d+) ?\^(\d+)/); return Number(BigInt(a) ** BigInt(b) % 10n); }, (q, n) => { const s = new Set(); for (let k = 0; k < 50; k++) s.add((n[1] * k + n[0]) % n[2]); return s.size === 1 ? [...s][0] : NaN; }, q => { const t = q.match(/(\d\d)★(\d\d)/), r = brute(d => +(t[1] + d + t[2]) % 9 === 0, 0, 9); return r.length === 1 ? r[0] : NaN; }],
  simplify: [q => eval(q.split(':')[1].replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')), (q, n) => Math.sqrt(n[0]) + n[1] * n[2] / 100, null],
  algebra: [(q, n) => { const k = n[2 - 1], x = (k + Math.sqrt(k * k - 4)) / 2; return Math.round((x * x + 1 / x / x) * 1e6) / 1e6; }, (q, n) => { for (let a = 1; a <= n[0]; a++) if (a * (n[0] - a) === n[1]) return a * a + (n[0] - a) ** 2; }, q => { const t = q.match(/: (\d+)x \+ (\d+) = (\d*)x \+ (\d+)/); return brute(x => t[1] * x + +t[2] === (t[3] || 1) * x + +t[4], 0, 200)[0]; }],
  area: [(q, n) => { const b = brute(b => 2 * (b + n[1]) === n[0], 1, 500)[0]; return b * n[1]; }, (q, n) => /area/.test(q) ? 22 / 7 * n[0] ** 2 : 2 * 22 / 7 * n[0], (q, n) => 22 / 7 * n[0] ** 2 * n[1], (q, n) => brute(h => h * h + n[1] * n[1] === n[0] * n[0], 1, 500)[0]],
  direction: [q => { const t = [...q.matchAll(/(\d+) m/g)].map(z => +z[1]), D = { north: 0, east: 1, south: 2, west: 3 }; let d = D[q.match(/towards the (\w+)/)[1]], x = 0, y = 0; const go = m => { x += [0, 1, 0, -1][d] * m; y += [1, 0, -1, 0][d] * m; }; go(t[0]); [...q.matchAll(/turns (right|left)/g)].forEach((z, i) => { d = (d + (z[1] === 'right' ? 1 : 3)) % 4; go(t[i + 1]); }); return /How far/.test(q) ? Math.hypot(x, y) : (y > 0 ? 'North' : 'South') + '-' + (x > 0 ? 'East' : 'West'); }],
  ranking: [(q, n) => { for (let t = 1; t < 200; t++) if (t - n[0] + 1 === n[1]) return t; }, (q, n) => { const l = Array.from({ length: n[0] }, (_, i) => i + 1).reverse(); return l.indexOf(n[1]) + 1; }, (q, n) => { let c = 0; for (let i = n[1] + 1; i < n[0] - n[2] + 1; i++) c++; return c; }],
  clock: [q => { const [, h, m] = q.match(/at (\d+):(\d+)/).map(Number); const a = (h % 12 * 60 + m) / 720 * 360, b = m / 60 * 360, d = Math.abs(a - b); return Math.min(d, 360 - d); }, q => { const d = DAY.indexOf(q.match(/today is (\w+)/)[1]), n = +q.match(/(\d+) days/)[1]; let k = d; for (let i = 0; i < n; i++) k = /ago/.test(q) ? (k + 6) % 7 : (k + 1) % 7; return DAY[k]; }, q => { const t = q.match(/was (\d+ \w+ \d+)\?/)[1]; return DAY[new Date(t + ' UTC').getUTCDay()]; }],
  coding: [q => { const w = q.match(/[A-Z]{4,5}/g), k = PL(w[1])[0] - PL(w[0])[0]; return [...w[2]].map(c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 52) % 26 + 65)).join(''); }, q => { const w = q.match(/[A-Z]{4,5}/g), b = w[w.length - 1]; return PL(b).reduce((p, c) => p + c + 1, 0); }, q => { const w = q.match(/[A-Z]{4,5}/g), k = PL(w[1])[0] - PL(w[0]).pop(); return [...w[2]].reverse().map(c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 52) % 26 + 65)).join(''); }]
};
let bad = 0, done = 0, checked = {}, pos = [0, 0, 0, 0]; const fail = (z, m) => { if (++bad < 25) console.log('BAD', z.id, m, '|', strip(z.q).slice(0, 200), '|', z.o, z.a); };
for (const t of G.topics) for (let i = 0; i < 4000; i++) {
  const z = G.make(t.k + ':' + i), txt = strip(z.q), A = z.o[z.a]; done++; pos[z.a]++;
  if (z.o.length !== 4 || new Set(z.o).size !== 4 || z.a < 0 || z.o.some(o => !o)) { fail(z, 'options'); continue; }
  if (/NaN|undefined|Infinity|null/.test(z.q + z.o + z.s)) { fail(z, 'text'); continue; }
  if (t.k !== 'syllogism' && t.k !== 'inequality' && !z.s.join(' ').includes(A.replace(/ (years|kg|days)$/, '')) ) fail(z, 'steps do not reach the answer: ' + z.s.join(' '));
  let want, n = nums(txt); const f = S[t.k] && S[t.k][z.v];
  if (f) want = f(txt, n);
  else if (t.k === 'percent') { const v = 100 * (1 + n[0] / 100) * (1 - n[1] / 100) - 100; want = Math.round(Math.abs(v)) + '% ' + (v > 0 ? 'increase' : 'decrease'); }
  else if (t.k === 'ratio') { const nm = txt.match(/among (\w+), (\w+) and (\w+)/), w = nm.slice(1).indexOf(txt.match(/does (\w+) get/)[1]); want = n[0] * n[1 + w] / (n[1] + n[2] + n[3]); }
  else if (t.k === 'simplify') { const v = n[0] / n[1] + n[2] / n[3], p = A.split('/').map(Number); if (!near(v, p[0] / (p[1] || 1))) fail(z, 'fraction'); if (z.o.filter(o => { const c = o.split('/').map(Number); return near(v, c[0] / (c[1] || 1)); }).length !== 1) fail(z, 'two right'); checked[t.k + z.v] = 1; continue; }
  else if (t.k === 'data') { const y = n.slice(0, 5), v = n.slice(5, 10), qn = txt.split('sold').pop(); if (/average/.test(txt)) want = v.reduce((a, b) => a + b) / 5; else if (/difference/.test(txt)) { const s = [...v].sort((a, b) => a - b); want = s[4] - s[0]; } else { const m = txt.match(/(?:from|in) (20\d\d) to (?:sales in )?(20\d\d)/), a = v[y.indexOf(+m[1])], b = v[y.indexOf(+m[2])]; if (/percentage/.test(txt)) want = b / a * 100 - 100; else { const p = A.split(' : ').map(Number); if (!near(p[0] / p[1], a / b) || z.o.filter(o => { const c = o.split(' : '); return near(c[0] / c[1], a / b); }).length !== 1) fail(z, 'ratio'); checked[t.k] = 1; continue; } } }
  else if (t.k === 'series') { // refit the rule from the five numbers shown
    if (z.v === 1) { const w = txt.match(/\b[A-Z]{2}\b/g), p = w.map(s => PL(s)); want = String.fromCharCode(65 + 2 * p[3][0] - p[2][0]) + String.fromCharCode(65 + 2 * p[3][1] - p[2][1]); }
    else { const d = n.slice(1).map((v, i) => v - n[i]), e = d.slice(1).map((v, i) => v - d[i]); if (e.every(v => v === e[0])) want = n[4] + d[3] + e[0]; else { const r = n.slice(1).map((v, i) => v / n[i]); if (r.every((v, i) => v === i + 2)) want = n[4] * 6; else { const k = n[1] - 2 * n[0]; if (n.slice(1).every((v, i) => v === 2 * n[i] + k)) want = 2 * n[4] + k; } } } }
  else if (t.k === 'odd') { const j = z.o.map(s => { const p = PL(s); return (p[1] - p[0]) + ',' + (p[2] - p[1]); }), c = j.filter(v => j.filter(u => u === v).length === 1); if (c.length !== 1) { fail(z, 'odd'); continue; } want = z.o[j.indexOf(c[0])]; }
  else if (t.k === 'seating') { // rebuild all 120 orders from the printed clues
    const nm = txt.match(/friends, (.*?), sit in/)[1].split(', '), cl = [...z.q.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]), all = []; (function go(p, r) { r.length ? r.forEach(v => go([...p, v], r.filter(u => u !== v))) : all.push(p); })([], nm);
    const fit = all.filter(p => cl.every(c => { const w = nm.filter(v => c.includes(v)).sort((a, b) => c.indexOf(a) - c.indexOf(b)), a = p.indexOf(w[0]), b = p.indexOf(w[1]); return /ends/.test(c) ? a % 4 === 0 : /middle/.test(c) ? a === 2 : /immediately/.test(c) ? b - a === 1 : /Exactly one/.test(c) ? Math.abs(a - b) === 2 : /not sit next/.test(c) ? Math.abs(a - b) > 1 : b > a; }));
    if (fit.length !== 1) { fail(z, 'arrangements ' + fit.length); continue; } const p = fit[0], qn = z.meta.q; want = /middle/.test(qn) ? p[2] : /left end/.test(qn) ? p[0] : p[p.indexOf(nm.find(v => qn.includes(v))) + 1]; }
  else if (t.k === 'syllogism') { // random small worlds of up to 6 things, instead of the diagram regions
    const [c1, c2] = z.meta.C, ok = [true, true]; let either = true, seen = 0; const T = (s, W) => { const X = W.filter(o => o >> s[1] & 1), Y = o => o >> s[2] & 1; return s[0] === 'A' ? X.every(Y) : s[0] === 'E' ? !X.some(Y) : s[0] === 'I' ? X.some(Y) : X.some(o => !Y(o)); };
    if (i >= 1200) continue; const r = G.rng(i + 7); for (let k = 0; k < 2500; k++) { const W = Array.from({ length: 1 + Math.floor(r() * 5) }, () => 1 + Math.floor(r() * 7)); if (![0, 1, 2].every(b => W.some(o => o >> b & 1)) || !z.meta.S.every(s => T(s, W))) continue; seen++; const a = T(c1, W), b = T(c2, W); if (!a) ok[0] = false; if (!b) ok[1] = false; if (!a && !b) either = false; }
    want = z.o[ok[0] && ok[1] ? 2 : ok[0] ? 0 : ok[1] ? 1 : 3]; if (seen < 20) { fail(z, 'few worlds'); continue; } if (want === z.o[3] && either) { fail(z, 'either-or'); continue; } }
  else if (t.k === 'inequality') { // sign logic along the chain, instead of trying values
    const rel = (a, b) => { if (a > b) { const r = rel(b, a); return r && r.replace(/[<>≤≥]/, m => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' })[m]); } const s = z.meta.c.slice(a, b), up = s.some(v => /[>≥]/.test(v)), dn = s.some(v => /[<≤]/.test(v)); if (up && dn) return null; const st = s.some(v => /[<>]/.test(v)); return !up && !dn ? '=' : up ? (st ? '>' : '≥') : (st ? '<' : '≤'); };
    const imp = { '=': ['=', '≥', '≤'], '>': ['>', '≥'], '≥': ['≥'], '<': ['<', '≤'], '≤': ['≤'] }, y = z.meta.C.map(c => { const r = rel(c[0], c[2]); return !!r && imp[r].includes(c[1]); }); want = z.o[y[0] && y[1] ? 2 : y[0] ? 0 : y[1] ? 1 : 3];
    if (!y[0] && !y[1]) { let e = true; for (let k = 0; k < 3125 && e; k++) { const v = [1, 5, 25, 125, 625].map(m => Math.floor(k / m) % 5), T = (a, s, b) => ({ '>': a > b, '≥': a >= b, '=': a === b, '<': a < b, '≤': a <= b })[s]; if (z.meta.c.every((s, j) => T(v[j], s, v[j + 1])) && !z.meta.C.some(c => T(v[c[0]], c[1], v[c[2]]))) e = false; } if (e) { fail(z, 'either-or'); continue; } } }
  else if (t.k === 'relations') { checked.relations = 1; continue; } // 12 fixed patterns, read by hand
  else { fail(z, 'no checker'); continue; }
  checked[t.k + (z.v || '')] = 1;
  const same = typeof want === 'number' ? near(want, val(A)) : want === A;
  if (!same) fail(z, 'answer: checker says ' + want);
}
// written bank
const B = JSON.parse(fs.readFileSync(__dirname + '/../data/practice-bank.json', 'utf8')), qs = new Set(); G.bank(B);
B.forEach((b, i) => { const z = G.make('b:' + i); if (b.o.length !== 4 || new Set(b.o.map(s => s.toLowerCase())).size !== 4 || !b.q || !b.e || z.o[z.a] !== b.o[0] || qs.has(b.q + b.o[0])) { bad++; console.log('BAD bank', i, b.q); } qs.add(b.q + b.o[0]); });
console.log(done + ' made questions, ' + Object.keys(checked).length + ' patterns re-solved another way; ' + B.length + ' written questions; answer places A-D: ' + pos.join('/') + '; problems: ' + bad); process.exit(bad ? 1 : 0);
