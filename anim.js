/* Vidyavana animated explainers: one original, interactive illustration per subject. */
(() => {
const NS = 'http://www.w3.org/2000/svg', W = 480;
const FAST = () => !!window.VV_FAST;
const RM = () => FAST() || matchMedia('(prefers-reduced-motion: reduce)').matches;
function h(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function tx(p, x, y, s, a) { const t = h('text', Object.assign({ x, y, 'text-anchor': 'middle' }, a || {}), p); t.textContent = s; return t; }
function A(el, kf, o) { o = o || {}; if (!el || !el.animate) return Promise.resolve(); el.style.transformBox = 'fill-box'; if (!el.style.transformOrigin) el.style.transformOrigin = 'center'; const an = el.animate(kf, { duration: RM() ? 1 : (o.d ?? 600), delay: FAST() ? 0 : (o.delay || 0), easing: o.e || 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }); return an.finished.catch(() => {}); }
const fadeIn = (el, o) => A(el, [{ opacity: 0 }, { opacity: 1 }], o);
const fadeOut = (el, o) => A(el, [{ opacity: 1 }, { opacity: 0 }], o);
const pop = (el, o) => A(el, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }], Object.assign({ e: 'cubic-bezier(.3,1.5,.5,1)' }, o || {}));
const move = (el, dx, dy, o) => A(el, [{ transform: 'translate(0px,0px)' }, { transform: `translate(${dx}px,${dy}px)` }], o);
const hid = (...els) => els.flat().forEach(e => { e.style.opacity = 0; });
function draw(path, o) { const L = path.getTotalLength ? path.getTotalLength() : 300; path.style.strokeDasharray = L; return A(path, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], o); }

function shell(el, H) {
  el.innerHTML = '';
  const box = document.createElement('div'); box.className = 'ax';
  const svg = h('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }, box);
  const cap = document.createElement('p'); cap.className = 'axcap'; cap.setAttribute('aria-live', 'polite');
  const bar = document.createElement('div'); bar.className = 'axbar';
  box.append(cap, bar); el.appendChild(box);
  const S = { svg, box, bar, H, live: false }; bar.__S = S;
  S.cap = (s, silent) => { cap.textContent = s; if (!silent && S.live) say(s); };
  return S;
}
function btn(bar, label, fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.onclick = e => { const S = bar.__S; if (S) S.live = true; hush(); return fn(e); }; bar.appendChild(b); return b; }

/* step-by-step story with Play / Replay */
function story(el, H, build, getSteps, intro, extra) {
  const S = shell(el, H); let tok = 0, ctx;
  const dots = document.createElement('span'); dots.className = 'axdots';
  const setDots = i => { dots.innerHTML = getSteps().map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join(''); };
  const reset = () => { tok++; hush(); S.svg.innerHTML = ''; ctx = build(S.svg); S.cap(intro || 'Press play to watch.', true); setDots(-1); play.textContent = '▶ Play'; };
  const play = btn(S.bar, '▶ Play', async () => {
    const my = ++tok; S.svg.innerHTML = ''; ctx = build(S.svg); play.textContent = '↻ Replay';
    const w = ms => new Promise((res, rej) => setTimeout(() => (my === tok && S.svg.isConnected) ? res() : rej(0), FAST() ? 0 : ms));
    const steps = getSteps();
    try { for (let i = 0; i < steps.length; i++) { S.cap(steps[i][0], true); setDots(i); const sp = say(steps[i][0]); await steps[i][1](ctx, w); if (sp) { await sp; if (my !== tok || !S.svg.isConnected) return; await w(450); } else await w(1500); } } catch (e) {}
  });
  if (extra) extra(S, reset);
  S.bar.appendChild(dots); reset();
  return S;
}
let AC = null;
function tone(f, dur, vol, type) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, AC.currentTime); g.gain.exponentialRampToValueAtTime(vol || 0.2, AC.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (dur || 0.4)); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + (dur || 0.4) + 0.05); } catch (e) {} }

const X = {};
const say = t => (window.VV_NARR && window.VV_SAY) ? window.VV_SAY(t) : null;
const hush = () => { try { window.VV_HUSH && window.VV_HUSH(); } catch (e) {} };

/* ---------- Veda: chanting patterns ---------- */
X.veda = el => story(el, 260, svg => {
  const words = ['gurur', 'brahma', 'gurur', 'vishnuh'], cw = 100, gap = 12, x0 = (W - (4 * cw + 3 * gap)) / 2;
  const label = tx(svg, W / 2, 50, '', { class: 'big' });
  const chips = words.map((w, i) => { const g = h('g', { class: 'chip' }, svg); h('rect', { x: x0 + i * (cw + gap), y: 90, width: cw, height: 56, rx: 14, class: 'crd' }, g); tx(g, x0 + i * (cw + gap) + cw / 2, 125, w); return g; });
  const br = h('path', { class: 'ks', fill: 'none', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  const note = tx(svg, W / 2, 215, '', { class: 'mut' });
  const cx = i => x0 + i * (cw + gap) + cw / 2;
  return { chips, label, br, note, cx };
}, () => [
  ['Samhita pattern: the whole line is chanted in one flow.', async (c, w) => { c.label.textContent = 'Samhita'; for (const g of c.chips) { g.classList.add('on'); await w(150); } }],
  ['Pada pattern: now each word is chanted on its own.', async (c, w) => { c.label.textContent = 'Pada'; c.chips.forEach(g => g.classList.remove('on')); for (const g of c.chips) { g.classList.add('on'); await w(700); g.classList.remove('on'); } }],
  ['Krama pattern: words are joined in overlapping pairs: 1-2, 2-3, 3-4.', async (c, w) => {
    c.label.textContent = 'Krama';
    for (let i = 0; i < 3; i++) { c.chips.forEach((g, j) => g.classList.toggle('on', j === i || j === i + 1)); c.br.setAttribute('d', `M${c.cx(i) - 30} 162 Q${(c.cx(i) + c.cx(i + 1)) / 2} 190 ${c.cx(i + 1) + 30} 162`); await draw(c.br, { d: 500 }); c.note.textContent = `pair ${i + 1}: ${['gurur brahma', 'brahma gurur', 'gurur vishnuh'][i]}`; await w(1100); }
  }],
  ['Every inner word is linked to both neighbours, so a single slip in sound is caught at once. That is how the Vedas stayed exact for thousands of years.', async (c, w) => { c.br.setAttribute('d', ''); c.note.textContent = 'checked again and again'; for (const g of c.chips) { g.classList.add('on'); await w(120); } }]
], 'Press play to see how Vedic students memorised every syllable.');

/* ---------- Sanskrit: sandhi ---------- */
X.sanskrit = el => story(el, 280, svg => {
  const g1 = h('g', {}, svg), g2 = h('g', {}, svg);
  const left = tx(g1, 150, 110, 'dev', { 'text-anchor': 'end', class: 'big' });
  const c1 = h('circle', { cx: 172, cy: 99, r: 20, class: 'k' }, g1); const v1 = tx(g1, 172, 108, 'a', { class: 'wt big2' });
  const plus = tx(svg, 220, 108, '+', { class: 'big' });
  const c2 = h('circle', { cx: 268, cy: 99, r: 20, class: 'k' }, g2); const v2 = tx(g2, 268, 108, 'ā', { class: 'wt big2' });
  const right = tx(g2, 292, 110, 'laya', { 'text-anchor': 'start', class: 'big' });
  const merged = h('g', {}, svg); h('circle', { cx: 220, cy: 99, r: 24, class: 'gd' }, merged); tx(merged, 220, 109, 'ā', { class: 'big2' });
  const res = tx(svg, W / 2, 190, 'devālaya = a temple, “house of the gods”', { class: 'mid' });
  const ex2 = tx(svg, W / 2, 245, 'sūrya + udaya → sūryodaya (sunrise)', { class: 'mid mutfill' });
  hid(g1, g2, plus, merged, res, ex2);
  return { g1, g2, plus, merged, res, ex2, c1, c2, v1, v2 };
}, () => [
  ['Two words meet: deva (god) and ālaya (house).', async c => { pop(c.g1); await pop(c.g2, { delay: 200 }); await fadeIn(c.plus); }],
  ['Look at the sounds where they touch: a short “a” and a long “ā”. They are the same kind of vowel.', async (c, w) => { for (let i = 0; i < 2; i++) { A(c.c1, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { d: 700 }); await A(c.c2, [{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { d: 700 }); } }],
  ['So they melt together into one long ā, and the words slide into one.', async c => { fadeOut(c.plus, { d: 300 }); fadeOut(c.c1, { d: 400 }); fadeOut(c.v1, { d: 400 }); fadeOut(c.c2, { d: 400 }); fadeOut(c.v2, { d: 400 }); move(c.g1, 48, 0, { d: 900 }); await move(c.g2, -48, 0, { d: 900 }); await pop(c.merged); }],
  ['The result is devālaya, a temple. This joining of sounds is called sandhi.', async c => { await fadeIn(c.res); }],
  ['Different vowels change in their own way: a + u becomes o, so sūrya + udaya becomes sūryodaya.', async c => { await fadeIn(c.ex2); }]
], 'Press play to watch two Sanskrit words join together.');

/* ---------- Dharma: four stages of life ---------- */
X.dharma = el => story(el, 280, svg => {
  const road = h('path', { d: 'M20 175 C120 140 160 205 240 175 S360 140 460 175', class: 'ln', fill: 'none', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  const xs = [62, 180, 300, 418], names = ['Brahmacharya', 'Grihastha', 'Vanaprastha', 'Sannyasa'], subs = ['student', 'householder', 'retreat', 'renunciation'];
  const ms = xs.map((x, i) => {
    const g = h('g', { class: 'chip' }, svg); h('circle', { cx: x, cy: 100, r: 34, class: 'crd' }, g);
    const ic = h('g', { class: 'icon' }, g);
    if (i === 0) { h('rect', { x: x - 18, y: 88, width: 17, height: 24, rx: 2, class: 'k' }, ic); h('rect', { x: x + 1, y: 88, width: 17, height: 24, rx: 2, class: 'k' }, ic); }
    if (i === 1) { h('path', { d: `M${x - 20} 103 L${x} 84 L${x + 20} 103 Z`, class: 'k' }, ic); h('rect', { x: x - 14, y: 103, width: 28, height: 16, class: 'k' }, ic); }
    if (i === 2) { h('circle', { cx: x, cy: 94, r: 15, class: 'k' }, ic); h('rect', { x: x - 3, y: 104, width: 6, height: 16, class: 'k' }, ic); }
    if (i === 3) { h('circle', { cx: x, cy: 100, r: 11, class: 'k' }, ic); for (let a = 0; a < 8; a++) { const r1 = 15, r2 = 22, t = a * Math.PI / 4; h('line', { x1: x + r1 * Math.cos(t), y1: 100 + r1 * Math.sin(t), x2: x + r2 * Math.cos(t), y2: 100 + r2 * Math.sin(t), class: 'ks', 'stroke-width': 3, 'stroke-linecap': 'round' }, ic); } }
    tx(svg, x, 220, names[i], { class: 'xs b' }); tx(svg, x, 244, subs[i], { class: 'xs mutfill' });
    return g;
  });
  const walker = h('g', {}, svg); h('circle', { cx: 30, cy: 150, r: 8, class: 'gd' }, walker); h('rect', { x: 25, y: 159, width: 10, height: 16, rx: 4, class: 'gd' }, walker);
  return { ms, walker, xs, road };
}, () => {
  const caps = ['Brahmacharya: the student years. Learn from the guru, build discipline and character. This is the stage of every gurukul shishya.',
    'Grihastha: the householder. Work, raise a family, earn wealth honestly and support society.',
    'Vanaprastha: gradual retreat. Hand over responsibilities, guide the young, and turn towards reflection.',
    'Sannyasa: renunciation. Let go of possessions and seek moksha, liberation.'];
  return caps.map((cap, i) => [cap, async c => { c.ms.forEach((m, j) => m.classList.toggle('on', j === i)); const px = i ? c.xs[i - 1] - 30 : 0; await A(c.walker, [{ transform: `translate(${px}px,0px)` }, { transform: `translate(${c.xs[i] - 30}px,0px)` }], { d: 900 }); }]).concat([[
    'The texts describe these four ashramas as an ideal path through life, each stage with its own duties. Today they are read as wise guidance rather than strict rules.', async c => { c.ms.forEach(m => m.classList.add('on')); }]]);
}, 'Press play to walk through the four stages of life.');

/* ---------- Sangeeta: saptak + Teentaal ---------- */
X.sangeeta = el => {
  const S = shell(el, 300); let run = 0;
  const SW = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa'], R = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2];
  const BOL = ['dha', 'dhin', 'dhin', 'dha', 'dha', 'dhin', 'dhin', 'dha', 'dha', 'tin', 'tin', 'ta', 'ta', 'dhin', 'dhin', 'dha'];
  function saptak() {
    const my = ++run; S.svg.innerHTML = ''; S.cap('The saptak: Sa Re Ga Ma Pa Dha Ni Sa. Turn your sound on and sing along.');
    const steps = SW.map((s, i) => { const g = h('g', { class: 'chip' }, S.svg); h('rect', { x: 28 + i * 54, y: 230 - i * 26, width: 50, height: 40, rx: 10, class: 'crd' }, g); tx(g, 53 + i * 54, 257 - i * 26, s, { class: 'b' }); return g; });
    tx(S.svg, 120, 60, 'Sa and Pa never change', { class: 'sm mutfill' });
    (async () => { for (let i = 0; i < 8; i++) { if (my !== run || !S.svg.isConnected) return; steps.forEach((g, j) => g.classList.toggle('on', j === i)); tone(261.63 * R[i], 0.6, 0.25, 'triangle'); await new Promise(r => setTimeout(r, FAST() ? 0 : 650)); } steps.forEach(g => g.classList.add('on')); })();
  }
  function taal() {
    const my = ++run; S.svg.innerHTML = '';
    const cx = 170, cy = 150, r = 95;
    S.cap('Teentaal: 16 beats in four parts. Clap on X, 2 and 3; wave your hand on 0 (khali).');
    const marks = { 0: 'X', 4: '2', 8: '0', 12: '3' };
    const dots = BOL.map((b, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / 16; const g = h('g', { class: 'chip' }, S.svg); h('circle', { cx: cx + r * Math.cos(t), cy: cy + r * Math.sin(t), r: marks[i] ? 15 : 11, class: i === 8 ? 'crd dash' : 'crd' }, g); if (marks[i]) tx(g, cx + r * Math.cos(t), cy + r * Math.sin(t) + 6, marks[i], { class: 'sm b' }); return g; });
    const big = tx(S.svg, cx, cy + 4, '', { class: 'big' }), num = tx(S.svg, cx, cy + 34, '', { class: 'sm mutfill' });
    const lg = h('g', {}, S.svg); [['X', 'sam: first beat, clap'], ['2, 3', 'clap (taali)'], ['0', 'wave (khali)']].forEach(([a, b], i) => { tx(lg, 300, 90 + i * 40, a, { 'text-anchor': 'start', class: 'b' }); tx(lg, 340, 90 + i * 40, b, { 'text-anchor': 'start', class: 'sm' }); });
    let i = 0;
    (async () => { while (my === run && S.svg.isConnected) { dots.forEach((g, j) => g.classList.toggle('on', j === i)); big.textContent = BOL[i]; num.textContent = 'beat ' + (i + 1); tone(i === 8 ? 660 : (marks[i] ? 196 : 440), marks[i] ? 0.25 : 0.12, marks[i] ? 0.3 : 0.08, 'sine'); i = (i + 1) % 16; await new Promise(r => setTimeout(r, FAST() ? 400 : 650)); } })();
  }
  btn(S.bar, '▶ Saptak', saptak); btn(S.bar, '▶ Teentaal', taal); btn(S.bar, '■ Stop', () => { run++; }, 'ghost');
  S.svg.innerHTML = ''; tx(S.svg, W / 2, 140, 'Choose Saptak or Teentaal', { class: 'mid mutfill' }); tx(S.svg, W / 2, 175, 'Turn your sound on', { class: 'sm mutfill' });
  S.cap('Hear the seven swaras, then feel the 16-beat cycle of Teentaal.');
};

/* ---------- Natya: navarasa faces ---------- */
const RASA = [
  ['Shringara', 'love and beauty', { brow: 0, eye: 'soft', mouth: 'smile', blush: 1 }],
  ['Hasya', 'laughter and joy', { brow: 4, eye: 'happy', mouth: 'laugh' }],
  ['Karuna', 'compassion and sorrow', { brow: 18, eye: 'open', mouth: 'frown', tear: 1 }],
  ['Raudra', 'fury', { brow: -24, eye: 'narrow', mouth: 'grim' }],
  ['Vira', 'courage and heroism', { brow: -8, eye: 'open', mouth: 'firm' }],
  ['Bhayanaka', 'fear', { brow: 20, eye: 'wide', mouth: 'o', up: 1 }],
  ['Bibhatsa', 'disgust', { brow: -14, eye: 'narrow', mouth: 'wavy' }],
  ['Adbhuta', 'wonder', { brow: 6, eye: 'wide', mouth: 'bigo', up: 1 }],
  ['Shanta', 'peace (added later)', { brow: 0, eye: 'closed', mouth: 'calm' }]];
function face(p, cx, cy, r, f) {
  const g = h('g', {}, p); h('circle', { cx, cy, r, class: 'skin' }, g);
  const ey = cy - .12 * r, ex = .36 * r, by = cy - .42 * r - (f.up ? .08 * r : 0);
  [-1, 1].forEach(s => {
    const x = cx + s * ex;
    const L = .3 * r, ang = f.brow * s;
    const ar = ang * Math.PI / 180, dx = Math.cos(ar) * L / 2, dy = Math.sin(ar) * L / 2;
    h('line', { x1: x - dx, y1: by - dy, x2: x + dx, y2: by + dy, class: 'inkS', 'stroke-width': Math.max(2, r * .07), 'stroke-linecap': 'round' }, g);
    if (f.eye === 'open') h('circle', { cx: x, cy: ey, r: .1 * r, class: 'inkF' }, g);
    if (f.eye === 'wide') { h('circle', { cx: x, cy: ey, r: .15 * r, class: 'eyeW' }, g); h('circle', { cx: x, cy: ey, r: .06 * r, class: 'inkF' }, g); }
    if (f.eye === 'narrow') h('line', { x1: x - .1 * r, y1: ey, x2: x + .1 * r, y2: ey, class: 'inkS', 'stroke-width': Math.max(2, r * .07), 'stroke-linecap': 'round' }, g);
    if (f.eye === 'happy') h('path', { d: `M${x - .1 * r} ${ey + .04 * r} Q${x} ${ey - .1 * r} ${x + .1 * r} ${ey + .04 * r}`, class: 'inkS', fill: 'none', 'stroke-width': Math.max(2, r * .06), 'stroke-linecap': 'round' }, g);
    if (f.eye === 'soft' || f.eye === 'closed') h('path', { d: `M${x - .1 * r} ${ey} Q${x} ${ey + .08 * r} ${x + .1 * r} ${ey}`, class: 'inkS', fill: 'none', 'stroke-width': Math.max(2, r * .06), 'stroke-linecap': 'round' }, g);
    if (f.blush) h('ellipse', { cx: x + s * .06 * r, cy: cy + .14 * r, rx: .11 * r, ry: .06 * r, class: 'blush' }, g);
  });
  const my = cy + .38 * r, mw = .26 * r, sw = Math.max(2, r * .07);
  const M = {
    smile: `M${cx - mw} ${my} Q${cx} ${my + .18 * r} ${cx + mw} ${my}`, calm: `M${cx - mw * .7} ${my} Q${cx} ${my + .08 * r} ${cx + mw * .7} ${my}`,
    frown: `M${cx - mw} ${my + .1 * r} Q${cx} ${my - .1 * r} ${cx + mw} ${my + .1 * r}`, firm: `M${cx - mw} ${my} L${cx + mw} ${my - .03 * r}`,
    wavy: `M${cx - mw} ${my} q${mw / 2} ${-.08 * r} ${mw} 0 t${mw} 0`
  };
  if (M[f.mouth]) h('path', { d: M[f.mouth], class: 'inkS', fill: 'none', 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
  if (f.mouth === 'laugh') h('path', { d: `M${cx - mw} ${my - .04 * r} Q${cx} ${my + .3 * r} ${cx + mw} ${my - .04 * r} Z`, class: 'inkF' }, g);
  if (f.mouth === 'o') h('ellipse', { cx, cy: my + .02 * r, rx: .07 * r, ry: .09 * r, class: 'inkF' }, g);
  if (f.mouth === 'bigo') h('ellipse', { cx, cy: my + .04 * r, rx: .11 * r, ry: .15 * r, class: 'inkF' }, g);
  if (f.mouth === 'grim') { h('rect', { x: cx - mw, y: my - .06 * r, width: 2 * mw, height: .13 * r, rx: .03 * r, class: 'eyeW' }, g); h('line', { x1: cx - mw, y1: my, x2: cx + mw, y2: my, class: 'inkS', 'stroke-width': 1.5 }, g); }
  if (f.tear) h('path', { d: `M${cx + ex + .02 * r} ${ey + .12 * r} q${.05 * r} ${.12 * r} 0 ${.16 * r} q${-.05 * r} ${-.04 * r} 0 ${-.16 * r}`, class: 'tear' }, g);
  return g;
}
X.natya = el => {
  const S = shell(el, 300); let cur = 0, run = 0;
  const bigG = h('g', {}, S.svg), name = tx(S.svg, 110, 262, '', { class: 'mid b' }), mean = tx(S.svg, 110, 288, '', { class: 'sm mutfill' });
  const minis = RASA.map((r, i) => { const x = 280 + (i % 3) * 70, y = 60 + Math.floor(i / 3) * 86; const g = h('g', { class: 'pick', tabindex: 0, role: 'button', 'aria-label': r[0] }, S.svg); h('circle', { cx: x, cy: y, r: 31, class: 'ring' }, g); face(g, x, y, 26, r[2]); tx(g, x, y + 50, r[0], { class: 'xs' }); g.onclick = () => { S.live = true; hush(); run++; show(i); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run++; show(i); } }; return g; });
  function show(i, quiet) { cur = i; bigG.innerHTML = ''; const f = face(bigG, 110, 130, 92, RASA[i][2]); pop(f, { d: 450 }); name.textContent = RASA[i][0]; mean.textContent = RASA[i][1]; minis.forEach((m, j) => m.classList.toggle('on', j === i)); S.cap(`${RASA[i][0]} rasa: ${RASA[i][1]}. Can you make this face in a mirror?`, quiet); }
  btn(S.bar, '▶ Play all nine', async () => { const my = ++run; for (let i = 0; i < 9; i++) { if (my !== run || !S.svg.isConnected) return; show(i, true); const sp = say(`${RASA[i][0]}. ${RASA[i][1]}.`); if (sp) { await sp; await new Promise(r => setTimeout(r, 300)); } else await new Promise(r => setTimeout(r, FAST() ? 0 : 1800)); } });
  show(0); S.cap('Tap a face to see each rasa, or play all nine. Bharata named eight; shanta was added later.');
};

/* ---------- Kavya: anushtubh rhythm ---------- */
X.kavya = el => story(el, 290, svg => {
  tx(svg, W / 2, 40, 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः', { class: 'dvt mid' });
  const rows = [['dhar', 'ma', 'kṣe', 'tre', 'ku', 'ru', 'kṣe', 'tre'], ['sa', 'ma', 've', 'tā', 'yu', 'yut', 'sa', 'vaḥ']], wt = ['GGGGLGGG', 'LLGGLGLG'];
  const cells = [], marks = [];
  rows.forEach((row, ri) => row.forEach((s, i) => {
    const x = 36 + i * 58, y = 110 + ri * 100, G = wt[ri][i] === 'G';
    const g = h('g', {}, svg); tx(g, x, y, s, { class: 'b' });
    const blk = h('rect', { x: x - (G ? 22 : 8), y: y + 14, width: G ? 44 : 16, height: 14, rx: 7, class: G ? 'k' : 'gd' }, g);
    const mk = h('circle', { cx: x, cy: y - 7, r: 24, class: 'hl', fill: 'none', 'stroke-width': 3 }, svg);
    cells.push({ g, blk, x, y, G, i, ri }); marks.push(mk);
  }));
  const ball = h('circle', { cx: 0, cy: 0, r: 8, class: 'ball' }, svg);
  const lg = tx(svg, W / 2, 278, '', { class: 'sm mutfill' });
  hid(cells.map(c => c.blk), marks, ball);
  return { cells, marks, ball, lg };
}, () => [
  ['The first verse of the Bhagavad Gita is in anushtubh metre. Here are its first two lines, split into syllables.', async () => {}],
  ['Each syllable is light (laghu, short gold mark) or heavy (guru, long coloured mark). A syllable is heavy if its vowel is long or it is followed by two consonants.', async c => { for (const x of c.cells) fadeIn(x.blk, { d: 300, delay: (x.ri * 8 + x.i) * 70 }); c.lg.textContent = 'short = laghu (1 beat) · long = guru (2 beats)'; }],
  ['Follow the ball and tap the rhythm: short syllables get one beat, long ones two.', async (c, w) => { c.ball.style.opacity = 1; for (const x of c.cells) { c.ball.setAttribute('cx', x.x); c.ball.setAttribute('cy', x.y - 30); await A(c.ball, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { d: x.G ? 520 : 260 }); } c.ball.style.opacity = 0; }],
  ['The rule of anushtubh: in every line the 5th syllable is light and the 6th is heavy.', async c => { c.marks.forEach((m, j) => { if (j % 8 === 4 || j % 8 === 5) fadeIn(m); }); }],
  ['And the 7th syllable changes: heavy in the 1st and 3rd lines, light in the 2nd and 4th. Four lines of eight make 32 syllables.', async c => { c.marks.forEach((m, j) => { if (j % 8 === 6) fadeIn(m); }); }]
], 'Press play to hear the rhythm hidden in a Sanskrit verse.');

/* ---------- Vastu: mandala, sun, rooms ---------- */
X.vastu = el => story(el, 300, svg => {
  const cs = 22, ox = 141, oy = 40, cx = ox + 99, cy = oy + 99;
  const cells = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const rc = h('rect', { x: ox + c * cs, y: oy + r * cs, width: cs - 2, height: cs - 2, rx: 3, class: 'cell' + ((r > 2 && r < 6 && c > 2 && c < 6) ? ' mid' : '') }, svg); rc.style.opacity = 0; cells.push({ rc, r, c }); }
  const dirs = h('g', {}, svg); [['N', cx, oy - 12], ['S', cx, oy + 9 * cs + 26], ['E', ox + 9 * cs + 18, cy + 6], ['W', ox - 18, cy + 6]].forEach(([s, x, y]) => tx(dirs, x, y, s, { class: 'b' }));
  const arc = h('path', { d: `M${cx + 142} ${cy} A142 142 0 0 1 ${cx - 142} ${cy}`, fill: 'none', class: 'ks dashS', 'stroke-width': 2 }, svg);
  const sun = h('circle', { cx: cx + 142, cy, r: 13, class: 'sun' }, svg);
  const rooms = h('g', {}, svg); [['Prayer', 6, 0], ['Kitchen', 6, 6], ['Rest', 0, 6], ['Guests', 0, 0]].forEach(([s, c, r]) => { h('rect', { x: ox + c * cs, y: oy + r * cs, width: 3 * cs - 2, height: 3 * cs - 2, rx: 5, class: 'k', opacity: .9 }, rooms); tx(rooms, ox + c * cs + 32, oy + r * cs + 38, s, { class: 'xs wt' }); });
  const court = tx(svg, cx, cy + 6, 'open', { class: 'xs' });
  hid(dirs, arc, sun, rooms, court);
  return { cells, dirs, arc, sun, rooms, court, cx, cy };
}, () => [
  ['Builders begin with a square grid, the Vastu Purusha Mandala. This one has 9 × 9 = 81 squares.', async c => { await Promise.all(c.cells.map(x => fadeIn(x.rc, { d: 250, delay: (x.r + x.c) * 40 }))); }],
  ['The central 3 × 3 squares are the Brahmasthana. It is kept open, often as a courtyard.', async c => { c.cells.forEach(x => x.rc.classList.contains('mid') && x.rc.classList.add('on')); await fadeIn(c.court); }],
  ['Next, the directions. In this plan north is at the top and east is on the right, where the sun rises.', async c => { await fadeIn(c.dirs); }],
  ['In India the sun rises in the east, travels across the southern sky and sets in the west. Good plans use this for light and shade.', async (c, w) => { fadeIn(c.arc); c.sun.style.opacity = 1; const t0 = performance.now(), D = FAST() ? 1 : 3200; await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / D), a = k * Math.PI; c.sun.setAttribute('cx', c.cx + 142 * Math.cos(a)); c.sun.setAttribute('cy', c.cy + 142 * Math.sin(a)); if (k < 1 && c.sun.isConnected) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); }],
  ['Rooms go around the open centre, so light and air reach all of them. In traditional plans the kitchen sits in the south-east, the corner of Agni, the fire.', async c => { await fadeIn(c.rooms); }]
], 'Press play to plan a traditional house the Vastu way.');

/* ---------- Ganita: Nikhilam ---------- */
X.ganita = el => {
  let a = 96, b = 97;
  const S = story(el, 280, svg => {
    const da = 100 - a, db = 100 - b, L = a - db, Rr = String(da * db).padStart(2, '0');
    const n1 = tx(svg, 190, 80, a, { class: 'huge', 'text-anchor': 'end' }), n2 = tx(svg, 190, 140, b, { class: 'huge', 'text-anchor': 'end' });
    const x = tx(svg, 92, 140, '×', { class: 'huge mutfill' });
    const d1 = tx(svg, 300, 80, '−' + da, { class: 'huge kfill', 'text-anchor': 'end' }), d2 = tx(svg, 300, 140, '−' + db, { class: 'huge kfill', 'text-anchor': 'end' });
    const lab = tx(svg, 400, 110, 'short of 100', { class: 'sm mutfill' });
    h('line', { x1: 100, y1: 158, x2: 320, y2: 158, class: 'inkS', 'stroke-width': 2 }, svg);
    const cross = h('path', { d: 'M150 64 L276 128', class: 'gdS', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, svg);
    const down = h('path', { d: 'M286 90 L286 120', class: 'gdS', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, svg);
    const left = tx(svg, 190, 215, L, { class: 'huge', 'text-anchor': 'end' }), right = tx(svg, 300, 215, Rr, { class: 'huge kfill', 'text-anchor': 'end' });
    const ans = tx(svg, W / 2, 262, `${a} × ${b} = ${L}${Rr}`, { class: 'mid b' });
    hid(d1, d2, lab, cross, down, left, right, ans);
    return { n1, n2, d1, d2, lab, cross, down, left, right, ans, x };
  }, () => {
    const da = 100 - a, db = 100 - b, L = a - db, Rr = String(da * db).padStart(2, '0');
    return [
      [`Let’s multiply ${a} × ${b}. Both numbers are close to 100.`, async () => {}],
      [`How far is each from 100? ${a} is ${da} short and ${b} is ${db} short.`, async c => { pop(c.d1); await pop(c.d2, { delay: 200 }); fadeIn(c.lab); }],
      [`Cross-subtract: ${a} − ${db} = ${L}. (Try ${b} − ${da}: the same!) This is the left part.`, async c => { await draw(c.cross, { d: 700 }); await pop(c.left); }],
      [`Multiply the shortfalls: ${da} × ${db} = ${da * db}${da * db < 10 ? ', written as ' + Rr : ''}. This is the right part.`, async c => { await draw(c.down, { d: 500 }); await pop(c.right); }],
      [`Put them side by side: ${L}${Rr}. Check on a calculator: ${a} × ${b} = ${a * b}.`, async c => { await fadeIn(c.ans); }]
    ];
  }, 'Press play to see the Nikhilam sutra in action, or try new numbers.', (S, reset) => {
    btn(S.bar, '🎲 New numbers', () => { a = 91 + Math.floor(Math.random() * 9); b = 91 + Math.floor(Math.random() * 9); reset(); S.cap(`New sum: ${a} × ${b}. Press play.`); }, 'ghost');
  });
};

/* ---------- Jyotisha: Moon, tithi, nakshatra ---------- */
X.jyotisha = el => {
  const S = shell(el, 300); let run = 0;
  const ex = 165, ey = 150, mr = 88, nr = 116, sr = 140;
  h('circle', { cx: ex, cy: ey, r: mr, class: 'ln', fill: 'none', 'stroke-dasharray': '3 6' }, S.svg);
  for (let i = 0; i < 27; i++) { const t = -i * 2 * Math.PI / 27; h('line', { x1: ex + (nr - 6) * Math.cos(t), y1: ey + (nr - 6) * Math.sin(t), x2: ex + (nr + 6) * Math.cos(t), y2: ey + (nr + 6) * Math.sin(t), class: 'ks', 'stroke-width': 2 }, S.svg); }
  h('circle', { cx: ex, cy: ey, r: 16, class: 'earth' }, S.svg); tx(S.svg, ex, ey + 36, 'Earth', { class: 'xs' });
  const sun = h('g', {}, S.svg); h('circle', { cx: 0, cy: 0, r: 13, class: 'sun' }, sun);
  const moon = h('g', {}, S.svg); h('circle', { cx: 0, cy: 0, r: 10, class: 'moonD' }, moon); const lit = h('path', { d: 'M0 -10 A10 10 0 0 1 0 10 Z', class: 'moonL' }, moon);
  const ix = 400, iy = 92, ir = 40;
  h('circle', { cx: ix, cy: iy, r: ir, class: 'moonD' }, S.svg); const phase = h('path', { class: 'moonL' }, S.svg);
  tx(S.svg, ix, iy + 60, 'seen from Earth', { class: 'xs mutfill' });
  const t1 = tx(S.svg, ix, 190, '', { class: 'sm b' }), t2 = tx(S.svg, ix, 216, '', { class: 'sm' }), t3 = tx(S.svg, ix, 242, '', { class: 'sm' }), t4 = tx(S.svg, ix, 268, '', { class: 'sm mutfill' });
  function setDay(d) {
    const phi = 2 * Math.PI * d / 27.32, psi = 2 * Math.PI * d / 365.25, e = ((phi - psi) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    sun.setAttribute('transform', `translate(${ex + sr * Math.cos(-psi)},${ey + sr * Math.sin(-psi)})`);
    moon.setAttribute('transform', `translate(${ex + mr * Math.cos(-phi)},${ey + mr * Math.sin(-phi)})`);
    lit.setAttribute('transform', `rotate(${-psi * 180 / Math.PI})`);
    const waning = e > Math.PI, ee = waning ? 2 * Math.PI - e : e, rx = Math.abs(Math.cos(ee)) * ir, sweep = ee < Math.PI / 2 ? 0 : 1;
    phase.setAttribute('d', `M${ix} ${iy - ir} A${ir} ${ir} 0 0 1 ${ix} ${iy + ir} A${rx} ${ir} 0 0 ${sweep} ${ix} ${iy - ir} Z`);
    phase.setAttribute('transform', waning ? `translate(${2 * ix},0) scale(-1,1)` : '');
    const tithi = Math.floor(e / (Math.PI / 15)) + 1;
    t1.textContent = `Day ${Math.floor(d) + 1}`; t2.textContent = `Tithi ${tithi > 15 ? tithi - 15 : tithi} · ${tithi > 15 ? 'krishna paksha' : 'shukla paksha'}`;
    t3.textContent = `Nakshatra ${Math.floor(((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI / 27)) + 1} of 27`;
    t4.textContent = tithi === 15 ? 'Purnima: full moon' : tithi === 30 ? 'Amavasya: new moon' : '';
  }
  setDay(4);
  btn(S.bar, '▶ Play a month', () => { const my = ++run, t0 = performance.now(); const f = now => { if (my !== run || !S.svg.isConnected) return; const d = 4 + (now - t0) / (FAST() ? 50 : 500); setDay(d % 59); if (d < 59.5) requestAnimationFrame(f); }; requestAnimationFrame(f); S.cap('Watch the Moon circle the Earth. Each tick on the outer ring is one of the 27 nakshatras; the Moon passes about one a day. A tithi is each 12° the Moon gains on the Sun.'); });
  btn(S.bar, '■ Pause', () => { run++; }, 'ghost');
  S.cap('Press play to watch one lunar month. (Sizes and distances are not to scale.)');
};

/* ---------- Darshana: smoke on the hill ---------- */
X.darshana = el => story(el, 280, svg => {
  const step = tx(svg, 20, 34, '', { class: 'mid b', 'text-anchor': 'start' });
  const glow = h('circle', { cx: 350, cy: 150, r: 60, class: 'fireGlow' }, svg);
  h('path', { d: 'M230 250 L350 120 L470 250 Z', class: 'hill' }, svg);
  const q = tx(svg, 350, 205, '?', { class: 'huge wt' });
  const smoke = h('g', {}, svg); for (let i = 0; i < 4; i++) { const s = h('circle', { cx: 350 + (i % 2 ? 8 : -8), cy: 110, r: 12, class: 'smoke' }, smoke); s.style.animationDelay = (i * .6) + 's'; }
  const kit = h('g', {}, svg); h('rect', { x: 40, y: 170, width: 120, height: 80, rx: 6, class: 'crd' }, kit); h('path', { d: 'M30 172 L100 120 L170 172 Z', class: 'k' }, kit);
  h('path', { d: 'M88 236 Q100 200 112 236 Z', class: 'flame' }, kit); h('rect', { x: 80, y: 236, width: 40, height: 8, rx: 2, class: 'inkF' }, kit);
  for (let i = 0; i < 3; i++) { const s = h('circle', { cx: 100 + (i % 2 ? 6 : -6), cy: 112, r: 9, class: 'smoke' }, kit); s.style.animationDelay = (i * .7) + 's'; }
  tx(kit, 100, 272, 'kitchen', { class: 'xs mutfill' });
  const link = h('path', { d: 'M130 110 C200 50 280 50 330 95', fill: 'none', class: 'gdS dashS', 'stroke-width': 3 }, svg);
  const ok = tx(svg, 350, 205, '✓', { class: 'huge wt' });
  hid(glow, smoke, kit, link, ok);
  return { step, glow, q, smoke, kit, link, ok };
}, () => [
  ['1 · Pratijna (claim): “The hill has fire.” But we cannot see any fire.', async c => { c.step.textContent = 'Pratijna · claim'; }],
  ['2 · Hetu (reason): “because it has smoke.” Smoke is the sign we can see.', async c => { c.step.textContent = 'Hetu · reason'; await fadeIn(c.smoke); }],
  ['3 · Udaharana (example): “Wherever there is smoke, there is fire, as in a kitchen.”', async c => { c.step.textContent = 'Udaharana · example'; await fadeIn(c.kit); }],
  ['4 · Upanaya (application): “This hill has smoke of that same kind.”', async c => { c.step.textContent = 'Upanaya · application'; await draw(c.link, { d: 900 }); }],
  ['5 · Nigamana (conclusion): “Therefore the hill has fire.” This five-step argument is the heart of Nyaya logic.', async c => { c.step.textContent = 'Nigamana · conclusion'; fadeOut(c.q, { d: 300 }); fadeIn(c.glow, { d: 900 }); await pop(c.ok); }]
], 'Press play to see how Nyaya logic proves something it cannot see.');

/* ---------- Itihasa: the epics at a glance ---------- */
X.itihasa = el => story(el, 300, svg => {
  tx(svg, 20, 34, 'Ramayana · 7 kandas', { class: 'mid b', 'text-anchor': 'start' });
  const rk = []; for (let i = 0; i < 7; i++) { const g = h('g', {}, svg); h('rect', { x: 20 + i * 64, y: 46, width: 58, height: 42, rx: 8, class: 'k' }, g); tx(g, 49 + i * 64, 74, i + 1, { class: 'wt b' }); rk.push(g); }
  tx(svg, 20, 126, 'Mahabharata · 18 parvas', { class: 'mid b', 'text-anchor': 'start' });
  const mp = []; for (let i = 0; i < 18; i++) { const g = h('g', {}, svg); h('rect', { x: 20 + i * 24.6, y: 138, width: 21, height: 42, rx: 5, class: i === 5 ? 'gd' : 'k' }, g); mp.push(g); }
  const call = h('g', {}, svg); h('path', { d: 'M153 184 L153 200', class: 'gdS', 'stroke-width': 3 }, call); tx(call, 20, 224, 'The 6th parva, Bhishma, holds the Bhagavad Gita', { class: 'sm b', 'text-anchor': 'start' }); tx(call, 20, 248, '700 verses in 18 chapters', { class: 'sm mutfill', 'text-anchor': 'start' });
  const b1 = h('rect', { x: 20, y: 268, width: 96, height: 12, rx: 6, class: 'k' }, svg), b2 = h('rect', { x: 20, y: 286, width: 400, height: 12, rx: 6, class: 'gd' }, svg);
  const l1 = tx(svg, 124, 279, '~24,000 verses', { class: 'xs', 'text-anchor': 'start' }), l2 = tx(svg, 412, 297, 'up to ~100,000', { class: 'xs b', 'text-anchor': 'end' });
  hid(rk, mp, call, b1, b2, l1, l2);
  return { rk, mp, call, b1, b2, l1, l2 };
}, () => [
  ['The Ramayana of Valmiki has seven books: Bala, Ayodhya, Aranya, Kishkindha, Sundara, Yuddha and Uttara Kanda.', async c => { for (const g of c.rk) pop(g, { delay: c.rk.indexOf(g) * 120 }); }],
  ['The Mahabharata of Vyasa has eighteen books, called parvas, from the Adi Parva (beginnings) to the Svargarohana Parva (ascent to heaven).', async c => { for (const g of c.mp) pop(g, { delay: c.mp.indexOf(g) * 60, d: 400 }); }],
  ['Inside the sixth book, the Bhishma Parva, is the Bhagavad Gita: Krishna’s teaching to Arjuna before the battle.', async c => { await fadeIn(c.call); }],
  ['How long are they? The Ramayana has about 24,000 verses; the Mahabharata, in its longest versions, about 100,000: roughly four times longer.', async c => { fadeIn(c.l1); fadeIn(c.l2); c.b1.style.opacity = 1; c.b2.style.opacity = 1; c.b1.style.transformOrigin = c.b2.style.transformOrigin = 'left center'; A(c.b1, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { d: 900 }); await A(c.b2, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { d: 1400 }); }]
], 'Press play to see the shape of the two great epics.');

/* ---------- Ayurveda: elements to doshas ---------- */
X.ayurveda = el => story(el, 300, svg => {
  const E = [['Space', '#5b6fa8'], ['Air', '#6f9fbd'], ['Fire', '#d0552a'], ['Water', '#2f7fbf'], ['Earth', '#8a6a3d']], ex = [52, 146, 240, 334, 428];
  const els = E.map(([n, col], i) => { const g = h('g', {}, svg), x = ex[i]; h('circle', { cx: x, cy: 62, r: 30, fill: col }, g);
    if (i === 0) [[-10, -8], [8, -12], [0, 6], [12, 8], [-12, 10]].forEach(([a, b]) => h('circle', { cx: x + a, cy: 62 + b, r: 2.5, fill: '#fff' }, g));
    if (i === 1) [-8, 0, 8].forEach(d => h('path', { d: `M${x - 14} ${62 + d} q7 -6 14 0 t14 0`, stroke: '#fff', 'stroke-width': 2.5, fill: 'none' }, g));
    if (i === 2) h('path', { d: `M${x} ${46} C${x + 14} ${60} ${x + 12} ${78} ${x} ${78} C${x - 12} ${78} ${x - 14} ${62} ${x} ${46} Z`, fill: '#ffd27a' }, g);
    if (i === 3) h('path', { d: `M${x} ${46} C${x + 12} ${62} ${x + 12} ${76} ${x} ${76} C${x - 12} ${76} ${x - 12} ${62} ${x} ${46} Z`, fill: '#fff' }, g);
    if (i === 4) h('path', { d: `M${x - 16} ${74} L${x - 3} ${50} L${x + 4} ${62} L${x + 9} ${55} L${x + 18} ${74} Z`, fill: '#fff' }, g);
    tx(g, x, 112, n, { class: 'sm b' }); return g; });
  const D = [['Vata', 'movement', 100, [0, 1]], ['Pitta', 'digestion', 240, [2, 3]], ['Kapha', 'structure', 380, [4, 3]]];
  const ds = D.map(([n, s, x, from]) => { const g = h('g', {}, svg); h('circle', { cx: x, cy: 204, r: 38, class: 'k' }, g); tx(g, x, 211, n, { class: 'wt b' }); tx(g, x, 262, s, { class: 'xs mutfill' }); const ls = from.map(f => h('path', { d: `M${ex[f]} 122 Q${(ex[f] + x) / 2} 150 ${x} 166`, class: 'gdS', 'stroke-width': 3, fill: 'none' }, svg)); return { g, ls }; });
  const bal = tx(svg, W / 2, 292, 'in balance = health', { class: 'sm b' });
  hid(els, ds.map(d => d.g), ds.flatMap(d => d.ls), bal);
  return { els, ds, bal };
}, () => [
  ['Ayurveda says everything is made of five elements: space, air, fire, water and earth.', async c => { for (const g of c.els) pop(g, { delay: c.els.indexOf(g) * 150 }); }],
  ['Space and air together form Vata, the energy of movement: breathing, the heartbeat, walking.', async c => { c.ds[0].ls.forEach(l => { l.style.opacity = 1; draw(l, { d: 700 }); }); await pop(c.ds[0].g, { delay: 500 }); }],
  ['Fire and water together form Pitta, the energy of transformation: digestion, warmth, sharp thinking.', async c => { c.ds[1].ls.forEach(l => { l.style.opacity = 1; draw(l, { d: 700 }); }); await pop(c.ds[1].g, { delay: 500 }); }],
  ['Earth and water together form Kapha, the energy of structure: strong bones, steady calm, endurance.', async c => { c.ds[2].ls.forEach(l => { l.style.opacity = 1; draw(l, { d: 700 }); }); await pop(c.ds[2].g, { delay: 500 }); }],
  ['In Ayurvedic thought, health is when the three doshas stay in balance. (A traditional idea to learn about, not medical advice.)', async c => { await fadeIn(c.bal); for (let i = 0; i < 2; i++) await Promise.all(c.ds.map(d => A(d.g, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { d: 900 }))); }]
], 'Press play to see how five elements become three doshas.');

/* ---------- Yoga: breathing guide + eight limbs ---------- */
X.yoga = el => {
  const S = shell(el, 300); let run = 0;
  function breathe() {
    const my = ++run; S.svg.innerHTML = '';
    const glow = h('circle', { cx: W / 2, cy: 140, r: 120, class: 'breathGlow' }, S.svg);
    const c = h('circle', { cx: W / 2, cy: 140, r: 110, class: 'k' }, S.svg); c.style.transform = 'scale(.5)';
    const word = tx(S.svg, W / 2, 140, '', { class: 'mid wt b' }), cnt = tx(S.svg, W / 2, 175, '', { class: 'big wt' });
    const ph = [['Breathe in', 4, .5, 1], ['Hold', 2, 1, 1], ['Breathe out', 6, 1, .5], ['Rest', 1, .5, .5]];
    S.cap('Sit tall. Follow the circle: in for 4, hold for 2, out for 6. Do five rounds.');
    (async () => { for (let round = 0; round < 5; round++) for (const [n, sec, a, b] of ph) { if (my !== run || !S.svg.isConnected) return; word.textContent = n; c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; c.animate([{ transform: `scale(${a})` }, { transform: `scale(${b})` }], { duration: FAST() ? 1 : sec * 1000, easing: 'ease-in-out', fill: 'forwards' }); for (let k = sec; k > 0; k--) { if (my !== run) return; cnt.textContent = k; await new Promise(r => setTimeout(r, FAST() ? 0 : 1000)); } } word.textContent = 'Well done'; cnt.textContent = ''; S.cap('Notice how your mind feels now. This is the first taste of pranayama.'); })();
  }
  function limbs() {
    const my = ++run; S.svg.innerHTML = '';
    const L = [['Yama', 'how we treat others'], ['Niyama', 'how we treat ourselves'], ['Asana', 'steady posture'], ['Pranayama', 'breath control'], ['Pratyahara', 'senses turned inward'], ['Dharana', 'concentration'], ['Dhyana', 'meditation'], ['Samadhi', 'complete absorption']];
    const rows = L.map(([n, s], i) => { const y = 270 - i * 33, g = h('g', { class: 'chip' }, S.svg); h('rect', { x: 60, y: y - 24, width: 360, height: 30, rx: 8, class: 'crd' }, g); tx(g, 78, y - 3, `${n}`, { class: 'sm b', 'text-anchor': 'start' }); tx(g, 404, y - 3, s, { class: 'xs', 'text-anchor': 'end' }); return g; });
    S.cap('Patanjali’s eight limbs climb from how we live with others to complete stillness of mind.');
    (async () => { for (let i = 0; i < 8; i++) { if (my !== run || !S.svg.isConnected) return; rows[i].classList.add('on'); await new Promise(r => setTimeout(r, FAST() ? 0 : 800)); } })();
  }
  btn(S.bar, '▶ Breathing guide', breathe); btn(S.bar, '▶ Eight limbs', limbs); btn(S.bar, '■ Stop', () => { run++; }, 'ghost');
  const c0 = h('circle', { cx: W / 2, cy: 140, r: 70, class: 'k' }, S.svg); tx(S.svg, W / 2, 136, 'Tap', { class: 'mid wt b' }); tx(S.svg, W / 2, 162, 'Breathing guide', { class: 'xs wt' });
  S.cap('A calm breathing exercise and Patanjali’s eight limbs of yoga.');
};

/* ---------- Dhanurveda: angle of flight ---------- */
X.dhanurveda = el => {
  const S = shell(el, 300); let best = 0, run = 0, ang = 30;
  const gy = 262, x0 = 46, R0 = 400;
  h('line', { x1: 10, y1: gy, x2: 470, y2: gy, class: 'inkS', 'stroke-width': 2 }, S.svg);
  for (let i = 1; i <= 4; i++) { h('line', { x1: x0 + i * 100, y1: gy, x2: x0 + i * 100, y2: gy + 8, class: 'inkS' }, S.svg); }
  const archer = h('g', {}, S.svg); h('circle', { cx: 30, cy: 220, r: 7, class: 'inkF' }, archer); h('line', { x1: 30, y1: 227, x2: 30, y2: 248, class: 'inkS', 'stroke-width': 3 }, archer); h('line', { x1: 30, y1: 248, x2: 22, y2: 262, class: 'inkS', 'stroke-width': 3 }, archer); h('line', { x1: 30, y1: 248, x2: 38, y2: 262, class: 'inkS', 'stroke-width': 3 }, archer);
  const bow = h('path', { class: 'ks', fill: 'none', 'stroke-width': 3 }, S.svg);
  const trail = h('path', { class: 'gdS dashS', fill: 'none', 'stroke-width': 2.5 }, S.svg);
  const arrow = h('g', {}, S.svg); h('line', { x1: -14, y1: 0, x2: 10, y2: 0, class: 'inkS', 'stroke-width': 3 }, arrow); h('path', { d: 'M10 -5 L18 0 L10 5 Z', class: 'inkF' }, arrow);
  const flagW = h('g', {}, S.svg), flag = h('g', {}, flagW); h('line', { x1: 0, y1: 0, x2: 0, y2: -28, class: 'inkS', 'stroke-width': 2 }, flag); h('path', { d: 'M0 -28 L18 -22 L0 -16 Z', class: 'k' }, flag); flag.style.opacity = 0;
  const bestL = h('line', { y1: gy - 40, y2: gy, class: 'gdS', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, S.svg); bestL.style.opacity = 0;
  const angT = tx(S.svg, 120, 40, '', { class: 'mid b' }), info = tx(S.svg, 360, 40, '', { class: 'sm' });
  function aim() { const t = ang * Math.PI / 180; bow.setAttribute('d', `M${34 + 14 * Math.cos(t + 1.2)} ${236 - 14 * Math.sin(t + 1.2)} Q${34 + 26 * Math.cos(t)} ${236 - 26 * Math.sin(t)} ${34 + 14 * Math.cos(t - 1.2)} ${236 - 14 * Math.sin(t - 1.2)}`); arrow.setAttribute('transform', `translate(${x0},${gy - 26}) rotate(${-ang})`); angT.textContent = `Angle ${ang}°`; }
  const lab = document.createElement('label'); lab.className = 'axrange'; lab.innerHTML = '<span>Angle</span>'; const rng = document.createElement('input'); rng.type = 'range'; rng.min = 10; rng.max = 80; rng.step = 5; rng.value = ang; rng.setAttribute('aria-label', 'Angle of the arrow in degrees'); lab.appendChild(rng); S.bar.appendChild(lab);
  rng.oninput = () => { ang = +rng.value; run++; aim(); trail.setAttribute('d', ''); flag.style.opacity = 0; };
  btn(S.bar, '🏹 Shoot', () => {
    const my = ++run, t = ang * Math.PI / 180, Rg = R0 * Math.sin(2 * t); const pts = []; flag.style.opacity = 0;
    const t0 = performance.now(), D = FAST() ? 1 : 1600;
    const f = now => { if (my !== run || !S.svg.isConnected) return; const k = Math.min(1, (now - t0) / D), x = k * Rg, y = x * Math.tan(t) - x * x * Math.tan(t) / Rg;
      const px = x0 + x, py = gy - 26 - y; pts.push(`${px.toFixed(1)} ${py.toFixed(1)}`); trail.setAttribute('d', 'M' + pts.join(' L'));
      const slope = Math.tan(t) * (1 - 2 * x / Rg); arrow.setAttribute('transform', `translate(${px},${py}) rotate(${-Math.atan(slope) * 180 / Math.PI})`);
      if (k < 1) requestAnimationFrame(f); else { const pct = Math.round(Math.sin(2 * t) * 100); flagW.setAttribute('transform', `translate(${x0 + Rg},${gy})`); pop(flag); if (pct > best) { best = pct; bestL.setAttribute('x1', x0 + Rg); bestL.setAttribute('x2', x0 + Rg); bestL.style.opacity = 1; } info.textContent = `Range: ${pct}% of the best`; S.cap(ang === 45 ? 'Bullseye of physics! At 45° the arrow balances height and forward speed, so it flies farthest (ignoring air).' : (ang < 45 ? 'Too low: the arrow is fast forward but lands early. Try a higher angle.' : 'Too high: the arrow climbs well but has little forward speed. Try a lower angle.')); } };
    requestAnimationFrame(f);
  });
  aim(); S.cap('Choose an angle, then shoot. Which angle sends the arrow farthest? (The ground is flat and air is ignored.)');
};

/* ---------- Artha: seven limbs + mandala ---------- */
X.artha = el => story(el, 300, svg => {
  const cx = 240, cy = 150, L = [['Svami', 'ruler'], ['Amatya', 'ministers'], ['Janapada', 'land, people'], ['Durga', 'fort'], ['Kosha', 'treasury'], ['Danda', 'army'], ['Mitra', 'ally']];
  const hub = h('circle', { cx, cy, r: 34, class: 'gd' }, svg); const ht = tx(svg, cx, cy + 6, 'State', { class: 'sm b' });
  const limbs = L.map(([n, s], i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / 7, x = cx + 105 * Math.cos(t), y = cy + 105 * Math.sin(t); const g = h('g', { class: 'chip' }, svg); h('line', { x1: cx + 34 * Math.cos(t), y1: cy + 34 * Math.sin(t), x2: x - 32 * Math.cos(t), y2: y - 32 * Math.sin(t), class: 'ln', 'stroke-width': 3 }, g); h('circle', { cx: x, cy: y, r: 32, class: 'crd' }, g); tx(g, x, y + 6, n, { class: 'xs b' }); return g; });
  const wheel = h('g', {}, svg); hid(limbs, wheel);
  const rings = h('g', {}, svg); const R = [[132, 'rival', 'bad'], [100, 'ally', 'good'], [68, 'rival', 'bad']];
  R.forEach(([r, n, c]) => { h('circle', { cx, cy, r, class: 'ring2 ' + c, fill: 'none', 'stroke-width': 16 }, rings); tx(rings, cx, cy - r + 6, n, { class: 'xs b' }); });
  h('circle', { cx, cy, r: 30, class: 'gd' }, rings); tx(rings, cx, cy + 6, 'You', { class: 'sm b' });
  hid(rings);
  return { limbs, hub, ht, rings };
}, () => [
  ['Kautilya described the state as having seven limbs, the saptanga: the ruler, ministers, land and people, fort, treasury, army and ally.', async (c, w) => { for (const g of c.limbs) { await pop(g, { d: 400 }); await w(250); } }],
  ['If one limb is weak (an empty treasury, a disloyal army), the whole state suffers. A wise ruler strengthens all seven.', async (c, w) => { for (let i = 0; i < 2; i++) await Promise.all(c.limbs.map(g => A(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { d: 800 }))); }],
  ['His mandala theory of neighbours: your immediate neighbour is a natural rival, and your neighbour’s neighbour a natural ally.', async c => { c.limbs.forEach(g => fadeOut(g, { d: 300 })); fadeOut(c.hub, { d: 300 }); fadeOut(c.ht, { d: 300 }); await fadeIn(c.rings, { d: 800 }); }],
  ['The pattern repeats outward like ripples. It sounds old, yet countries still think this way about borders and friendships today.', async () => {}]
], 'Press play to see how Kautilya pictured a strong state.');


/* ---------- data-driven templates for chapters ---------- */
function fit(t, max) { try { const w = t.getComputedTextLength(); if (w > max) { const fs = parseFloat(getComputedStyle(t).fontSize) || 18; t.style.fontSize = (fs * max / w).toFixed(1) + 'px'; } } catch (e) {} }
const lbl = (p, x, y, s, cls, max, a) => { const t = tx(p, x, y, s, Object.assign({ class: cls }, a || {})); if (max) fit(t, max); return t; };
const TPL = {
  tiles(svg, sp) {
    const n = sp.items.length, cols = n <= 4 ? 2 : 3, gap = 10, w = (460 - (cols - 1) * gap) / cols, hasD = sp.items.some(i => i.d), th = hasD ? 100 : 76;
    const rows = Math.ceil(n / cols), H = 10 + rows * (th + gap);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const els = sp.items.map((it, i) => { const c = i % cols, r = Math.floor(i / cols), x = 10 + c * (w + gap), y = 10 + r * (th + gap);
      const g = h('g', { class: 'chip' }, svg); h('rect', { x, y, width: w, height: th, rx: 14, class: 'crd' }, g);
      if (it.d) lbl(g, x + w / 2, y + 36, it.d, 'dvt mid kfill', w - 16);
      lbl(g, x + w / 2, y + (hasD ? 66 : 36), it.t, 'sm b', w - 16); if (it.s) lbl(g, x + w / 2, y + (hasD ? 88 : 60), it.s, 'xs mutfill', w - 16);
      g.style.opacity = 0; return g; });
    return { show: async i => { els.forEach((g, j) => g.classList.toggle('on', j === i)); await pop(els[i]); }, all: () => els.forEach(g => { g.classList.remove('on'); g.style.opacity = 1; }) };
  },
  flow(svg, sp) {
    const n = sp.items.length, bw = 136, bh = 66, gx = 26, rows = Math.ceil(n / 3), H = 14 + rows * 104 - 22;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pos = sp.items.map((_, i) => { const r = Math.floor(i / 3), c0 = i % 3, c = r % 2 ? 2 - c0 : c0; return { x: 10 + c * (bw + gx), y: 14 + r * 104 }; });
    const arrows = [];
    for (let i = 1; i < n; i++) { const a = pos[i - 1], b = pos[i]; let d;
      if (a.y === b.y) { const dir = b.x > a.x ? 1 : -1, x1 = dir > 0 ? a.x + bw + 3 : a.x - 3, x2 = dir > 0 ? b.x - 5 : b.x + bw + 5; d = `M${x1} ${a.y + bh / 2} L${x2} ${a.y + bh / 2} M${x2 - 7 * dir} ${a.y + bh / 2 - 6} L${x2} ${a.y + bh / 2} L${x2 - 7 * dir} ${a.y + bh / 2 + 6}`; }
      else { const x = a.x + bw / 2; d = `M${x} ${a.y + bh + 3} L${x} ${b.y - 5} M${x - 6} ${b.y - 12} L${x} ${b.y - 5} L${x + 6} ${b.y - 12}`; }
      const p = h('path', { d, class: 'gdS', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg); p.style.opacity = 0; arrows.push(p); }
    const els = sp.items.map((it, i) => { const { x, y } = pos[i], g = h('g', { class: 'chip' }, svg); h('rect', { x, y, width: bw, height: bh, rx: 14, class: 'crd' }, g);
      lbl(g, x + bw / 2, y + (it.s ? 29 : 40), it.t, 'sm b', bw - 14); if (it.s) lbl(g, x + bw / 2, y + 52, it.s, 'xs mutfill', bw - 14); g.style.opacity = 0; return g; });
    return { show: async i => { if (i) { arrows[i - 1].style.opacity = 1; draw(arrows[i - 1], { d: 400 }); } els.forEach((g, j) => g.classList.toggle('on', j === i)); await pop(els[i]); }, all: () => els.forEach(g => g.classList.remove('on')) };
  },
  cycle(svg, sp) {
    const n = sp.items.length, cx = 240, cy = 150; svg.setAttribute('viewBox', `0 0 ${W} 300`);
    if (sp.many || n > 8) {
      h('circle', { cx, cy, r: 118, class: 'ln', fill: 'none', 'stroke-width': 2 }, svg);
      const dots = sp.items.map((_, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n; const g = h('g', { class: 'chip' }, svg); h('circle', { cx: cx + 118 * Math.cos(t), cy: cy + 118 * Math.sin(t), r: n > 15 ? 9 : 13, class: 'crd' }, g); if (n <= 15) tx(g, cx + 118 * Math.cos(t), cy + 118 * Math.sin(t) + 5, i + 1, { class: 'xs b' }); return g; });
      const big = tx(svg, cx, cy - 6, '', { class: 'mid b' }), sub = tx(svg, cx, cy + 22, '', { class: 'sm mutfill' }), num = tx(svg, cx, cy + 50, sp.center || '', { class: 'xs mutfill' });
      return { show: async i => { dots.forEach((g, j) => g.classList.toggle('on', j <= i)); big.textContent = sp.items[i].t; big.style.fontSize = ''; fit(big, 190); sub.textContent = sp.items[i].s || ''; fit(sub, 190); num.textContent = `${i + 1} of ${n}`; await A(dots[i], [{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { d: 400 }); }, all: () => { dots.forEach(g => g.classList.add('on')); big.textContent = sp.center || ''; sub.textContent = ''; num.textContent = `${n} in all`; } };
    }
    const hub = h('g', {}, svg); h('circle', { cx, cy, r: 52, class: 'gd' }, hub); lbl(hub, cx, cy + 6, sp.center || '', 'xs b', 92);
    h('ellipse', { cx, cy, rx: 168, ry: 108, class: 'ln', fill: 'none', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, svg);
    const cw = 120, chh = 50;
    const els = sp.items.map((it, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + 168 * Math.cos(t), y = cy + 108 * Math.sin(t);
      const g = h('g', { class: 'chip' }, svg); h('rect', { x: x - cw / 2, y: y - chh / 2, width: cw, height: chh, rx: 12, class: 'crd' }, g);
      lbl(g, x, y + (it.s ? -2 : 6), it.t, 'sm b', cw - 12); if (it.s) lbl(g, x, y + 17, it.s, 'xs mutfill', cw - 12); g.style.opacity = 0; return g; });
    return { show: async i => { els.forEach((g, j) => g.classList.toggle('on', j === i)); await pop(els[i]); }, all: () => els.forEach(g => g.classList.remove('on')) };
  },
  timeline(svg, sp) {
    const n = sp.items.length, rh = 48, H = 20 + n * rh; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const line = h('line', { x1: 140, y1: 24, x2: 140, y2: H - 18, class: 'ln', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    const els = sp.items.map((it, i) => { const y = 34 + i * rh, g = h('g', { class: 'tl' }, svg);
      lbl(g, 124, y + 6, it.y, 'sm b kfill', 116, { 'text-anchor': 'end' }); h('circle', { cx: 140, cy: y, r: 9, class: 'tdot' }, g); lbl(g, 158, y + 6, it.t, 'sm', 312, { 'text-anchor': 'start' }); g.style.opacity = 0; return g; });
    return { show: async i => { els.forEach((g, j) => g.classList.toggle('on', j === i)); await fadeIn(els[i], { d: 450 }); }, all: () => els.forEach(g => g.classList.remove('on')) };
  },
  compare(svg, sp) {
    const n = sp.items.length, H = 58 + n * 54; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    lbl(svg, 122, 32, sp.a, 'mid b kfill', 220); lbl(svg, 358, 32, sp.b, 'mid b', 220);
    const els = sp.items.map((it, i) => { const y = 50 + i * 54, g = h('g', { class: 'chip' }, svg);
      h('rect', { x: 10, y, width: 225, height: 44, rx: 10, class: 'crd' }, g); h('rect', { x: 245, y, width: 225, height: 44, rx: 10, class: 'crd' }, g);
      lbl(g, 122, y + 28, it.a, 'sm', 210); lbl(g, 358, y + 28, it.b, 'sm', 210); g.style.opacity = 0; return g; });
    return { show: async i => { els.forEach((g, j) => g.classList.toggle('on', j === i)); await fadeIn(els[i], { d: 450 }); }, all: () => els.forEach(g => g.classList.remove('on')) };
  },
  ladder(svg, sp) {
    const n = sp.items.length, rh = 46, H = 16 + n * rh; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const els = sp.items.map((it, i) => { const y = H - 8 - (i + 1) * rh, g = h('g', { class: 'chip' }, svg), ind = i * 10;
      h('rect', { x: 20 + ind, y, width: 440 - 2 * ind, height: 40, rx: 10, class: 'crd' }, g);
      lbl(g, 36 + ind, y + 26, it.t, 'sm b', 180, { 'text-anchor': 'start' }); if (it.s) lbl(g, 444 - ind, y + 26, it.s, 'xs', 200 - ind, { 'text-anchor': 'end' }); g.style.opacity = 0; return g; });
    return { show: async i => { els.forEach((g, j) => g.classList.toggle('on', j === i)); await A(els[i], [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { d: 450 }); }, all: () => els.forEach(g => g.classList.remove('on')) };
  }
};
X.tpl = (el, sp) => {
  if (!sp || !TPL[sp.type]) return false;
  story(el, 300, svg => TPL[sp.type](svg, sp), () => sp.items.map((it, i) => [it.c, async c => { await c.show(i); }]).concat(sp.end ? [[sp.end, async c => { c.all(); }]] : []), (sp.title ? sp.title + '. ' : '') + 'Press play to watch.');
  return true;
};

window.VV_ANIM = X;
})();
