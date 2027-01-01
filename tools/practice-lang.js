// content/practice-lang.txt + content/practice-bank.{hi,mr}.txt -> js/practice-{hi,mr}.js   (run: node tools/practice-lang.js, after practice-bank.js)
const fs = require('fs'), dir = __dirname + '/../', P = { hi: { lang: 'hi', q: [], ui: [], tips: [], w: {}, rel: [] }, mr: { lang: 'mr', q: [], ui: [], tips: [], w: {}, rel: [] } };
let sec = '', en = '', bad = 0; const seen = {}, die = (i, m) => { bad++; console.log('line ' + (i + 1) + ': ' + m); };
fs.readFileSync(dir + 'content/practice-lang.txt', 'utf8').split('\n').forEach((l, i, all) => {
  if (!l.trim() || l[0] === '#') return; if (l[0] === '@') { sec = l.slice(1).trim(); return; }
  if (sec === 'w') { const p = l.split('|').map(s => s.trim()); if (p.length !== 3 || p.some(s => !s)) return die(i, 'needs 3 parts'); P.hi.w[p[0]] = p[1]; P.mr.w[p[0]] = p[2]; return; }
  const L = { h: 'hi', m: 'mr' }[l[0]], t = l.slice(2).trim();
  if (sec === 'rel') { const p = t.split(' ^ ').map(s => s.trim()); if (!L || p.length !== 5) return die(i, 'relation needs 5 parts'); const w = p[3].split(';').map(s => s.trim()); if (w.length !== 3 || new Set([p[2], ...w]).size !== 4) die(i, 'relation options'); P[L].rel.push([p[0], p[1], p[2], w, p[4]]); return; }
  if (l.slice(0, 2) === '= ') { en = t; if (seen[sec + en]) die(i, 'twice: ' + en); seen[sec + en] = 1; if (!/^h /.test(all[i + 1]) || !/^m /.test(all[i + 2])) die(i, 'needs an h and an m line'); return; }
  if (!L) return die(i, 'what is this?');
  const n = (en.match(/\{(n|o|M|)\}/g) || []).length, used = new Set([...t.matchAll(/\{(\d)/g)].map(m => +m[1])); for (let k = 1; k <= n; k++) if (!used.has(k)) die(i, 'part {' + k + '} is missing: ' + t); if ([...used].some(k => k > n)) die(i, 'too many parts: ' + t);
  P[L][sec].push([en, t]);
});
const B = JSON.parse(fs.readFileSync(dir + 'data/practice-bank.json', 'utf8'));
for (const L of ['hi', 'mr']) {
  const f = dir + 'content/practice-bank.' + L + '.txt'; if (!fs.existsSync(f)) continue;
  const rows = fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#'); if (rows.length !== B.length) { bad++; console.log(L, 'bank has', rows.length, 'lines, needs', B.length); }
  P[L].bank = rows.map((l, i) => { const p = l.split('|').map(s => s.trim()), b = B[i]; if (!b) return; if (/^(teach|sci|ent|mba|pg|multi|hindi)$/.test(b.s) && p[0] === '-') return null; if (b.s === 'english') { if (p.length !== 1) { bad++; console.log(L, i, 'english line needs 1 part', l); } return p[0]; }
    if (p.length !== 6 || p.some(s => !s) || new Set(p.slice(1, 5)).size !== 4) { bad++; console.log(L, i, 'needs 6 parts', l); }
    const N = s => (s.replace(/(\d),(\d)/g, '$1$2').match(/\d+/g) || []).join(); b.o.forEach((o, k) => { if (N(o) !== N(p[1 + k] || '')) { bad++; console.log(L, i, 'numbers differ:', o, '/', p[1 + k]); } }); return p; });
  fs.writeFileSync(dir + 'js/practice-' + L + '.js', '/* made by tools/practice-lang.js from content/practice-lang.txt */\n(typeof window!=="undefined"?window:module.exports).VVL=' + JSON.stringify(P[L]) + ';\n');
}
// Telugu: only the topics in content/practice-bank.te.txt and the screens they need (content/practice-ui.te.txt)
{
  const T = { lang: 'te', q: [], ui: [], tips: [], w: {}, rel: [], bank: B.map(() => null) }, N = s => (s.replace(/(\d),(\d)/g, '$1$2').match(/\d+/g) || []).sort().join(); let s = '', en = '';
  fs.readFileSync(dir + 'content/practice-ui.te.txt', 'utf8').split('\n').forEach((l, i) => { l = l.trim(); if (!l || l[0] === '#') return; if (l[0] === '@') { s = l.slice(1); return; } if (s === 'w') { const p = l.split('|').map(z => z.trim()); if (p.length !== 2) { bad++; console.log('te ui', i + 1, l); } T.w[p[0]] = p[1]; return; } if (l.slice(0, 2) === '= ') en = l.slice(2); else { const n = (en.match(/\{(n|o|M|)\}/g) || []).length; for (let k = 1; k <= n; k++) if (l.indexOf('{' + k) < 0) { bad++; console.log('te ui', i + 1, 'part missing', l); } T.ui.push([en, l]); } });
  fs.readFileSync(dir + 'content/practice-bank.te.txt', 'utf8').split('\n').forEach(l => { if (!l.trim() || l[0] === '#') return; const k = l.indexOf(' ~ '), i = +l.slice(0, k), p = l.slice(k + 3).split('|').map(z => z.trim()), b = B[i]; if (!b || p.length !== 6 || p.some(z => !z) || new Set(p.slice(1, 5)).size !== 4 || b.o.some((o, j) => N(o) !== N(p[1 + j])) || N(b.q) !== N(p[0])) { bad++; console.log('te', i, l.slice(0, 90)); } T.bank[i] = p; });
  fs.writeFileSync(dir + 'js/practice-te.js', '/* made by tools/practice-lang.js from content/practice-bank.te.txt */\n(typeof window!=="undefined"?window:module.exports).VVL=' + JSON.stringify(T) + ';\n'); console.log('Telugu questions', T.bank.filter(Boolean).length);
}
console.log('rules', P.hi.q.length, 'screen', P.hi.ui.length, 'tips', P.hi.tips.length, 'words', Object.keys(P.hi.w).length, 'relations', P.hi.rel.length, P.mr.rel.length, 'problems', bad); process.exit(bad ? 1 : 0);
