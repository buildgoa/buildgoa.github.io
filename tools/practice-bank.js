// content/practice-bank.txt -> data/practice-bank.json   (run: node tools/practice-bank.js)
const fs = require('fs'), dir = __dirname + '/../'; let sec = ''; const out = [];
fs.readFileSync(dir + 'content/practice-bank.txt', 'utf8').split('\n').forEach((l, i) => {
  l = l.trim(); if (!l || l[0] === '#') return; if (l[0] === '@') { sec = l.slice(1); return; }
  const p = l.split('|').map(s => s.trim()); if (p.length !== 7 || p.some(s => !s)) throw new Error('line ' + (i + 1) + ': needs 7 parts: ' + l.slice(0, 80));
  out.push({ s: sec, t: p[0], q: p[1], o: p.slice(2, 6), e: p[6] });
});
fs.writeFileSync(dir + 'data/practice-bank.json', JSON.stringify(out));
const c = {}; out.forEach(q => c[q.s + '/' + q.t] = (c[q.s + '/' + q.t] || 0) + 1); console.log(out.length, 'questions', JSON.stringify(c));
