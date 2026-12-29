/* Checks Hindi and Marathi practice questions against the English ones: node tools/practice-lang-test.js [how many of each topic]
   For every question: nothing left in English, the same numbers in the question, options and steps,
   four different options, and the right option in the same place. */
const G = require('../js/practice-gen.js'), make = require('../js/practice-tr.js'), fs = require('fs');
const B = JSON.parse(fs.readFileSync(__dirname + '/../data/practice-bank.json', 'utf8')); G.bank(B);
const N = +process.argv[2] || 1500, ORD = { 'पहला': 1, 'दूसरा': 2, 'तीसरा': 3, 'चौथा': 4, 'छठा': 6, 'पहिला': 1, 'दुसरा': 2, 'तिसरा': 3 };
const strip = s => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<sup>/g, '^').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ');
const nums = (s, plain) => { s = strip(s); if (!plain) Object.keys(ORD).forEach(k => { s = s.split(k + ' ').join(ORD[k] + ' ').replace(new RegExp(k + '$'), ORD[k]); }); return (s.match(/\d[\d,]*(\.\d+)?/g) || []).map(x => x.replace(/,$/, '')).sort().join(' '); };
const okLatin = /^(Mg|as|mr|sp|AgCl|AgBr|AgI|KBr|KCl|NaCl|AlCl|CaCl|BaSO|mx|pA|qI|trace|cot|MeV|[A-Z]{1,5}|[a-z]|ab|pH|pOH|Au|Ag|Go|Gd|HCF|LCM|cm|mm|nm|kg|mol|atm|kJ|mL|eV|rad|Hz|mJ|hc|Wb|sin|cos|tan|sec|cosec|det|log|ut|at|mg|mgh|np|npq|mv|dA|dt|dr|gx|fy|ax|by|na|HCl|NaOH|Na|CO|Zn|Ni|Cu|Fe|Al|XL|XC|kx|cal|MeV|dy|dx|SO|MgO|CuO|FeO|O|LEVEL|BANANA|APPLE|SCHOOL|TOMATO|COFFEE|ASSESS|KERALA|ODISHA|SUCCESS|LETTER|PEPPER|CaCO|Ca|CH|combination|impedance|EMF|IR|gh|bi|ds|αβ)$/;
const ENT = /ENTL = '([^']*)'/.exec(fs.readFileSync(__dirname + '/../js/practice.js', 'utf8'))[1], SCI = /SCIL = '([^']*)'/.exec(fs.readFileSync(__dirname + '/../js/practice.js', 'utf8'))[1]; // languages the science section is ready in
let bad = 0, total = 0; const seen = {};
for (const L of ['hi', 'mr']) {
  const T = make(require('../js/practice-' + L + '.js').VVL, G);
  const fail = (z, m, a, b) => { const k = L + z.topic + z.v + m; seen[k] = (seen[k] || 0) + 1; bad++; if (seen[k] < 3) console.log('BAD', L, z.id, m, '\n   ', a, '\n   ', b); };
  const latin = (z, a, b) => { const w = (strip(b).match(/[A-Za-z]+/g) || []).filter(x => !okLatin.test(x)); if (w.length) fail(z, 'left in English: ' + w.slice(0, 5), a, b); };
  for (const t of G.topics) {
    if (t.sec === 'sci' && !SCI.includes(L) || t.sec === 'mba' || t.sec === 'pg' || t.sec === 'multi') continue; // MBA and PG papers are in English
    if (T.word(t.n) === t.n) fail({ topic: t.k }, 'topic name', t.n, ''); t.tips.forEach(x => { if (!/[ऀ-ॿ]/.test(T.tip(x)) && /[a-z]{3}/i.test(strip(x))) fail({ topic: t.k }, 'tip', x, ''); });
    for (let i = 0; i < N; i++) {
      const z = G.make(t.k + ':' + i), y = T.q(z); total++;
      if (y.a !== z.a || y.o.length !== 4 || new Set(y.o).size !== 4) fail(z, 'options', z.o, y.o);
      const rel = t.k === 'relations'; latin(z, z.q, y.q); if (!rel && nums(z.q) !== nums(y.q)) fail(z, 'numbers in question', z.q, y.q);
      z.o.forEach((o, j) => { latin(z, o, y.o[j]); if (!rel && nums(o) !== nums(y.o[j])) fail(z, 'numbers in option', o, y.o[j]); });
      if (y.s.length !== z.s.length) fail(z, 'steps', z.s, y.s);
      z.s.forEach((s, j) => { latin(z, s, y.s[j]); if (!rel && nums(s) !== nums(y.s[j])) { const A = nums(s).split(' '), C = nums(y.s[j]).split(' '); fail(z, 'numbers in step', s, y.s[j]); } });
      if (/undefined|\{\d/.test(y.q + y.o + y.s)) fail(z, 'broken', z.q, y.q + y.o + y.s);
      const last = y.s.join(' '), ans = y.o[y.a]; if (!last.includes(ans) && !/syllogism|inequality/.test(t.k) && z.s.join(' ').includes(z.o[z.a])) fail(z, 'steps do not show the answer', ans, last);
    }
  }
  B.forEach((b, i) => { if (b.s === 'sci' && !SCI.includes(L) || b.s === 'ent' && !ENT.includes(L) || b.s === 'mba' || b.s === 'pg' || b.s === 'multi' || b.s === 'hindi' || /^read(net|law|log)$/.test(b.t)) return; if (b.s === 'teach' && /^read|^ped(lang|mr|hi)$/.test(b.t)) return; /* the teaching questions are in Hindi only so far; language papers stay in their language */ const z = G.make('b:' + i), y = T.q(z); total++; if (y === z || !/[ऀ-ॿ]/.test(y.s[0]) && /[a-z]{3}/i.test(b.e)) return fail(z, 'bank not translated', b.q, y.s[0]); if (new Set(y.o).size !== 4 || y.a !== z.a) fail(z, 'bank options', z.o, y.o); if (b.s === 'gk' || b.s === 'teach') { if (!/[ऀ-ॿ]/.test(y.q)) fail(z, 'bank question', b.q, y.q); if (nums(b.q, 1) !== nums(y.q, 1)) fail(z, 'numbers in bank question', b.q, y.q); if (nums(b.e, 1) !== nums(y.s[0], 1)) fail(z, 'numbers in bank reason ' + i, b.e, y.s[0]); } });
}
console.log(total, 'questions compared in Hindi and Marathi; problems:', bad); process.exit(bad ? 1 : 0);
