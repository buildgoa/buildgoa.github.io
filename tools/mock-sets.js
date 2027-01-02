/* Numbered mock tests: node tools/mock-sets.js [--fresh]
   Test 1, Test 2 ... of a mock hold the same questions for everybody. They are written to data/sets/<mock>.json and never change again:
   a later run only ADDS tests when the question bank has grown enough for one more paper without a repeated question. (--fresh: begin again, only before they are published.)
   An entry: number = question of the bank, "percent:123" = a made question, "n:..." = typed answer, "@current:5" = five news questions, picked on the day. */
const fs = require('fs'), G = require('../js/practice-gen.js'), D = __dirname + '/../', B = JSON.parse(fs.readFileSync(D + 'data/practice-bank.json')), PS = JSON.parse(fs.readFileSync(D + 'data/passages.json')), MAX = 10, FRESH = process.argv.includes('--fresh');
G.bank(B);
const src = fs.readFileSync(D + 'js/practice.js', 'utf8'), a = src.indexOf('  // subject mix of the general awareness part'), z = src.indexOf('  function load() {');
const MOCK = new Function(src.slice(a, z) + '; return MOCK;')();
const byT = {}, byP = {}; B.forEach((q, i) => { (byT[q.t] = byT[q.t] || []).push(i); if (q.p) (byP[q.p] = byP[q.p] || []).push(i); });
const OUT = /^(textile|baslaw|womlaw|labour|banking|defgk)$/, TE = JSON.parse(fs.readFileSync(D + 'js/practice-te.js', 'utf8').split('VVL=')[1].replace(/;\s*$/, '')).bank;
const shuf = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const pas = (t, k) => Object.keys(PS).filter(p => PS[p].t === t && (!k || PS[p].k === k));
class Out extends Error {}
function one(k, m, no, used, wrap) { // one test: its question ids, part by part; throws Out when the bank has no new questions left
  const key = k + '.' + no, r = G.rng(G.hash(key)), take = (pool, n, what) => { // n unused questions, in an order that belongs to this mock
    let l = shuf(pool.filter(i => !used.has(i)), G.rng(G.hash(key + what))); if (l.length < n) { if (!wrap) throw new Out(what); l = l.concat(shuf(pool.filter(i => used.has(i) && !l.includes(i)), r)); } l = l.slice(0, n); l.forEach(i => used.add(i)); return l; };
  const made = (t, n, typed) => { const o = []; let g = 0; if (G.sets[t] && !typed) { for (let i = 0; i < n; i++) { if (i % 5 === 0) g = 5 * (1 + Math.floor(r() * 1.7e8)); o.push(t + ':' + (g + i % 5)); } return o; } while (o.length < n && g++ < n * 60) { const id = t + ':' + (1 + Math.floor(r() * 9e8)); if (!typed || G.numeric(G.make(id))) o.push((typed ? 'n:' : '') + id); } if (o.length < n) throw new Out('typed ' + t); return o; };
  const read = (t, n) => { // whole passages, as js/practice.js does
    const T = t === 'readprose' ? 'readen' : t === 'readhi5' ? 'readhi' : t, ok = p => byP[p].every(i => !used.has(i)) || wrap, get = (k2, f) => { const l = shuf(pas(T, k2).filter(p => ok(p) && (!f || f(p))), G.rng(G.hash(key + t + k2))).sort((x, y) => byP[x].some(i => used.has(i)) - byP[y].some(i => used.has(i))); return l; }, use = l => { l.forEach(i => used.add(i)); return l; };
    if (t === 'readhi5') { const l = get('prose').slice(0, Math.ceil(n / 5)); if (l.length < Math.ceil(n / 5)) throw new Out(t); return l.reduce((o, p) => o.concat(use(byP[p]).slice(0, 5)), []).slice(0, n); }
    const poems = t !== 'readprose' && pas(T, 'poem').length; if (!poems) { let o = []; for (const p of get(t === 'readprose' ? 'prose' : undefined)) if (o.length < n) o = o.concat(use(byP[p])); if (o.length < n) throw new Out(t); return o.slice(0, n); }
    if (n > 10) { const p = get('prose', p => byP[p].length > 5)[0], q = get('poem')[0]; if (!p || !q) throw new Out(t); return use(byP[p]).concat(use(byP[q])); }
    const p = get()[0]; if (!p) throw new Out(t); return use(byP[p]).slice(); };
  const pool = t => (byT[t] || []).filter(i => m.g !== 'te' || TE[i]), topic = (t, n) => { const ty = t.slice(0, 2) === 'n:'; if (ty) t = t.slice(2); if (t === 'current' || /now$/.test(t)) return ['@' + t + ':' + n]; if (/^read/.test(t)) { const l = read(t, n); return ty ? l.map((i, j) => j % 2 && G.numeric(G.make('b:' + i)) ? 'n:b:' + i : i) : l; } if (byT[t]) { if (!ty) return take(pool(t), n, t); return take(pool(t).filter(i => G.numeric(G.make('b:' + i))), n, 'n' + t).map(i => 'n:b:' + i); } return made(t, n, ty); };
  const mixq = l => { const fix = l.filter(x => typeof x === 'string' && x[0] === '@'), o = shuf(l.filter(x => !fix.includes(x)), r); return o.concat(fix); };
  if (m.parts) { const ids = [], p = []; for (const P of m.parts) { if (!P) { ids.push('@l2'); p.push(['@l2', 0]); continue; } let head = [], mid = [], ty = []; for (const t of Object.keys(P[1])) { const l = topic(t, P[1][t]); if (/^(n:)?read/.test(t) || G.sets[t]) head = head.concat(l); else if (t.slice(0, 2) === 'n:') ty = ty.concat(l); else mid = mid.concat(l); } const l = head.concat(mixq(mid), shuf(ty, r)); ids.push(...l); p.push([P[0], l.reduce((n, x) => n + (x[0] === '@' ? +x.split(':')[1] : 1), 0)]); } return { q: ids, p }; }
  const ids = []; for (const s of Object.keys(m.sec)) { const n = m.sec[s]; if ((s === 'gk' || s === 'teach') && m.mix) { let o = []; for (const t of Object.keys(m.mix)) o = o.concat(topic(t, m.mix[t])); ids.push(...mixq(o)); } else if (/^(english|gk|hindi)$/.test(s)) ids.push(...take(B.map((q, i) => i).filter(i => B[i].s === s && !OUT.test(B[i].t)), n, s)); else { const ks = shuf(G.topics.filter(t => t.sec === s).map(t => t.k), r); for (let i = 0; i < n; i++) ids.push(...made(ks[i % ks.length], 1)); } }
  return { q: ids };
}
const dir = D + 'data/sets/'; fs.mkdirSync(dir, { recursive: true }); const IX = {}; let bad = 0, sum = 0, l2w = {};
const ALL = {};
for (const k of Object.keys(MOCK)) {
  const m = MOCK[k], f = dir + k + '.json', old = !FRESH && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : { t: [] }, used = new Set(); const mark = l => l.forEach(x => { if (typeof x === 'number') used.add(x); else { const q = /^n:b:(\d+)$/.exec(x); if (q) used.add(+q[1]); } });
  old.t.forEach(t => { mark(t.q); if (t.l2) Object.values(t.l2).forEach(mark); });
  while (old.t.length < MAX) { const no = old.t.length + 1, u = new Set(used); let t; try { t = one(k, m, no, u, no === 1); } catch (e) { if (e instanceof Out) { old.stop = e.message; break; } throw e; }
    if (m.parts && m.parts.includes(0)) { t.l2 = {}; for (const l of ['mr', 'hi']) { const have = new Set(u); try { t.l2[l] = one(k + l, { parts: [['x', { ['read' + l]: 15, ['ped' + l]: 15 }]] }, no, u, false).q; } catch (e) { t.l2[l] = one(k + l, { parts: [['x', { ['read' + l]: 15, ['ped' + l]: 15 }]] }, no, u, true).q; l2w[k + ' ' + l + ' ' + no] = e.message; } } }
    u.forEach(i => used.add(i)); old.t.push(t); }
  // checks: nothing twice inside a test or between two tests of the same mock
  const all = {}; old.t.forEach((t, i) => { const s = new Set(); t.q.forEach(x => { if (x[0] === '@') return; if (s.has(x)) { bad++; console.log(k, 'twice in test', i + 1, x); } s.add(x); if (all[x]) { bad++; console.log(k, 'in two tests', x); } all[x] = 1; if (typeof x === 'string' && !G.make(x)) { bad++; console.log(k, 'cannot be made', x); } }); });
  ALL[k] = { t: old.t }; IX[k] = old.t.length; sum += old.t.length; fs.writeFileSync(f, JSON.stringify({ t: old.t, stop: old.stop }));
}
fs.writeFileSync(dir + 'index.json', JSON.stringify(IX)); fs.writeFileSync(dir + 'all.json', JSON.stringify(ALL)); /* every test in one file, for the no-internet pack */ const c = {}; Object.values(IX).forEach(n => c[n] = (c[n] || 0) + 1);
console.log('numbered tests', sum, 'of', Object.keys(IX).length, 'mocks', JSON.stringify(c), 'second language repeats', Object.keys(l2w).length, 'problems', bad); process.exit(bad ? 1 : 0);
