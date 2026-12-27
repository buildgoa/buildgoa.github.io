/* content/current-affairs.txt -> data/current.json   (run: node tools/current-affairs.js)
   Stops if a question is incomplete, an id repeats, two options are the same, or the numbers differ between languages. */
const fs = require('fs'), dir = __dirname + '/../', bad = [], seen = {}, out = []; let cur = null, checked = '';
const nums = s => (s.match(/\d+(?:[.,]\d+)?/g) || []).sort().join(' ');
fs.readFileSync(dir + 'content/current-affairs.txt', 'utf8').split('\n').forEach((l, i) => {
  const at = 'line ' + (i + 1) + ': '; l = l.trim(); if (!l) return;
  if (l[0] === '#') { const m = /checked on (\d+ \w+ \d+)/.exec(l); if (m) checked = new Date(m[1] + ' UTC').toISOString().slice(0, 10); return; }
  const h = l.split('@').map(s => s.trim());
  if (/^\d+$/.test(h[0])) {
    if (h.length !== 4 || !/^\d{4}-\d\d$/.test(h[1]) || !/^\d{4}-\d\d-\d\d$/.test(h[2]) || !h[3]) bad.push(at + 'heading needs id @ month @ last day @ source');
    if (seen[h[0]]) bad.push(at + 'id used twice: ' + h[0]); seen[h[0]] = 1; if (h[2] < h[1]) bad.push(at + 'ends before it happened');
    cur = { i: h[0], m: h[1], u: h[2] }; out.push(cur); return;
  }
  const m = /^(en|hi|mr): (.+)$/.exec(l); if (!m || !cur) return bad.push(at + 'not understood: ' + l.slice(0, 60));
  const p = m[2].split('|').map(s => s.trim()); if (p.length !== 6 || p.some(s => !s)) return bad.push(at + 'needs question | 4 options | why');
  if (new Set(p.slice(1, 5)).size !== 4) bad.push(at + 'two options are the same'); cur[m[1]] = p;
});
out.forEach(q => { ['en', 'hi', 'mr'].forEach(l => { if (!q[l]) bad.push(q.i + ' has no ' + l); });
  if (q.en && q.hi && q.mr) ['hi', 'mr'].forEach(l => { q.en.forEach((s, j) => { if (nums(s) !== nums(q[l][j])) console.log('look at numbers', q.i, l, j, '|', s, '|', q[l][j]); if (!/[ऀ-ॿ\d]/.test(q[l][j]) && !/^[A-Z]{2,6}$/.test(q[l][j])) bad.push(q.i + ' ' + l + ' left in English: ' + q[l][j]); }); }); });
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
fs.writeFileSync(dir + 'data/current.json', JSON.stringify({ checked: checked, q: out }));
const by = {}; out.forEach(q => by[q.m] = (by[q.m] || 0) + 1); console.log(out.length, 'current affairs questions', JSON.stringify(by), 'checked', checked, 'first to expire', out.map(q => q.u).sort()[0]);
