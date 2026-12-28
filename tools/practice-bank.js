// content/practice-bank.txt -> data/practice-bank.json   (run: node tools/practice-bank.js)
const fs = require('fs'), dir = __dirname + '/../'; let sec = ''; const out = [];
fs.readFileSync(dir + 'content/practice-bank.txt', 'utf8').split('\n').forEach((l, i) => {
  l = l.trim(); if (!l || l[0] === '#') return; if (l[0] === '@') { sec = l.slice(1); return; }
  const p = l.split('|').map(s => s.trim()); if (p.length !== 7 || p.some(s => !s)) throw new Error('line ' + (i + 1) + ': needs 7 parts: ' + l.slice(0, 80));
  const [t, ps] = p[0].split(':'), z = { s: sec, t, q: p[1], o: p.slice(2, 6), e: p[6] }; if (ps) z.p = ps;
  if (sec === 'multi') { const R = z.o.filter(o => o[0] === '+'), W = z.o.filter(o => o[0] !== '+'); if (!R.length) throw new Error('line ' + (i + 1) + ': mark the right answers with +'); z.o = R.map(o => o.slice(1).trim()).concat(W); z.r = R.length; }
  out.push(z);
});
fs.writeFileSync(dir + 'data/practice-bank.json', JSON.stringify(out));
// content/passages.txt -> data/passages.json
const P = {}; let cur = null; fs.readFileSync(dir + 'content/passages.txt', 'utf8').split('\n').forEach(l => { if (l[0] === '#') return; if (l.startsWith('%%')) { const [id, t, k, n] = l.slice(2).split('|').map(s => s.trim()); if (P[id] || !n) throw new Error('passage ' + id); cur = P[id] = { t, k, n, l: { readen: 'en', readmr: 'mr', readhi: 'hi', readnet: 'en', readlaw: 'en', readlog: 'en', readcat: 'en', readset: 'en', readdm: 'en', readcase: 'en' }[t], x: '' }; } else if (cur) cur.x += l + '\n'; });
Object.keys(P).forEach(k => { P[k].x = P[k].x.trim(); const at = out.map((q, i) => q.p === k ? i : -1).filter(i => i >= 0); if (at.length < (/^read(dm|cat|case)$/.test(P[k].t) ? 3 : 5) || at[at.length - 1] - at[0] !== at.length - 1 || at.some(i => out[i].t !== P[k].t)) throw new Error('passage ' + k + ': questions missing or not together'); });
out.forEach(q => { if (q.p && !P[q.p]) throw new Error('no passage ' + q.p); }); fs.writeFileSync(dir + 'data/passages.json', JSON.stringify(P));
const c = {}; out.forEach(q => c[q.s + '/' + q.t] = (c[q.s + '/' + q.t] || 0) + 1); console.log(out.length, 'questions', JSON.stringify(c));
