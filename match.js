/* Vidyavana matchstick puzzles: a safe, built-in player.
   Vidya (the AI) only describes a puzzle as text, e.g. <<<MATCH 6+4=4 | 1>>>;
   this file draws it, lets the learner move sticks, and checks the answer itself.
   No AI-written code ever runs. Also makes the "Matchstick puzzle of the day". */
(function () {
  'use strict';
  const SEG = 'abcdefg';
  // seven-segment digits: a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle
  const DIG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const PAT = {}; Object.keys(DIG).forEach(d => { PAT[[...DIG[d]].sort().join('')] = d; });
  const MAXLEN = 12;

  // ---------- model ----------
  function parse(eq) {
    eq = String(eq || '').replace(/\s+/g, '').replace(/[−–—]/g, '-');
    if (!/^[0-9+\-=]+$/.test(eq) || eq.length > MAXLEN || (eq.match(/=/g) || []).length !== 1) return null;
    const cells = [], lit = new Set();
    [...eq].forEach((ch, i) => {
      if (/\d/.test(ch)) { cells.push({ t: 'd' }); [...DIG[ch]].forEach(s => lit.add(i + s)); }
      else if (ch === '=') cells.push({ t: 'e' });
      else { cells.push({ t: 'o' }); lit.add(i + 'h'); if (ch === '+') lit.add(i + 'v'); }
    });
    return { cells, lit };
  }
  const slots = cells => cells.flatMap((c, i) => c.t === 'd' ? [...SEG].map(s => i + s) : c.t === 'o' ? [i + 'h', i + 'v'] : []);
  function read(cells, lit) { // -> equation text, or null when a shape is not a digit or sign
    let s = '';
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (c.t === 'e') { s += '='; continue; }
      if (c.t === 'o') { const h = lit.has(i + 'h'), v = lit.has(i + 'v'); if (h && v) s += '+'; else if (h) s += '-'; else return null; continue; }
      const p = [...SEG].filter(k => lit.has(i + k)).join('');
      if (!p) continue; // an emptied digit simply disappears
      if (!(p in PAT)) return null;
      s += PAT[p];
    }
    return s;
  }
  function sum(side) {
    if (!/^\d+([+-]\d+)*$/.test(side)) return null;
    if (/(^|[+-])0\d/.test(side)) return null; // no numbers like 04
    return side.match(/[+-]?\d+/g).reduce((a, x) => a + Number(x), 0);
  }
  function correct(text) {
    if (!text) return false; const [l, r] = text.split('=');
    if (l == null || r == null || !l || !r) return false;
    const a = sum(l), b = sum(r); return a !== null && b !== null && a === b;
  }
  function combos(arr, k, start = 0, pre = [], out = []) {
    if (pre.length === k) { out.push(pre.slice()); return out; }
    for (let i = start; i < arr.length; i++) { pre.push(arr[i]); combos(arr, k, i + 1, pre, out); pre.pop(); }
    return out;
  }
  // every way to fix the equation by moving exactly n sticks (n = 1 or 2)
  function solve(cells, lit0, n, limit = 20) {
    const on = [...lit0], off = slots(cells).filter(x => !lit0.has(x)), sols = [];
    const rem = combos(on, n), add = combos(off, n);
    for (const r of rem) for (const a of add) {
      const L = new Set(lit0); r.forEach(x => L.delete(x)); a.forEach(x => L.add(x));
      const t = read(cells, L);
      if (correct(t)) { sols.push({ from: r, to: a, text: t }); if (sols.length >= limit) return sols; }
    }
    return sols;
  }

  // ---------- puzzle of the day ----------
  function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function daily(key) { // key like 2026-12-21
    const R = rng([...String(key)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
    for (let tries = 0; tries < 400; tries++) {
      const plus = R() < 0.55, a = 1 + Math.floor(R() * 9), b = 1 + Math.floor(R() * 9);
      if (!plus && b > a) continue;
      const c = plus ? a + b : a - b, good = `${a}${plus ? '+' : '-'}${b}=${c}`;
      const P = parse(good); if (!P) continue;
      const on = [...P.lit], off = slots(P.cells).filter(x => !P.lit.has(x));
      for (let k = 0; k < 40; k++) {
        const L = new Set(P.lit); L.delete(on[Math.floor(R() * on.length)]); L.add(off[Math.floor(R() * off.length)]);
        const t = read(P.cells, L);
        if (!t || correct(t) || t.length !== good.length) continue;
        const Q = parse(t); if (!Q || !solve(Q.cells, Q.lit, 1, 1).length) continue;
        return { eq: t, n: 1 };
      }
    }
    return { eq: '6+4=4', n: 1 };
  }

  // ---------- drawing ----------
  const W = 66, H = 112, OPW = 56, EQW = 50, T = 9;
  function geo(cells) { // x position of each cell
    let x = 10; return cells.map(c => { const g = x; x += (c.t === 'd' ? W : c.t === 'o' ? OPW : EQW) + 10; return g; }).concat([x]);
  }
  function segRect(c, x, s) {
    const L = 10, R = W - 10, M = H / 2, Y0 = 8, Y1 = H - 8;
    if (c.t === 'o') return s === 'h' ? [x + 6, M - T / 2, OPW - 12, T] : [x + OPW / 2 - T / 2, M - (OPW - 12) / 2, T, OPW - 12];
    switch (s) {
      case 'a': return [x + L + 4, Y0, R - L - 8, T];
      case 'g': return [x + L + 4, M - T / 2, R - L - 8, T];
      case 'd': return [x + L + 4, Y1 - T, R - L - 8, T];
      case 'f': return [x + L - T / 2, Y0 + 6, T, M - Y0 - 10];
      case 'b': return [x + R - T / 2, Y0 + 6, T, M - Y0 - 10];
      case 'e': return [x + L - T / 2, M + 4, T, Y1 - M - 10];
      case 'c': return [x + R - T / 2, M + 4, T, Y1 - M - 10];
    }
  }
  function stick(r, horiz) { // a matchstick: wooden body with a red head
    const [x, y, w, h] = r, head = horiz ? `<rect x="${x + w - 11}" y="${y - 1.5}" width="12" height="${h + 3}" rx="${(h + 3) / 2}" fill="#c0392b"/>` : `<rect x="${x - 1.5}" y="${y - 1}" width="${w + 3}" height="12" rx="${(w + 3) / 2}" fill="#c0392b"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#e9c98a" stroke="#a67c3d" stroke-width="1"/>${head}`;
  }

  const CSS = `.mpz{background:#fffaf0;border:1px solid #e5d3ad;border-radius:16px;padding:12px 12px 10px;margin:10px 0;color:#2a2116}
.mpz .mq{margin:0 0 6px;font-weight:600}.mpz svg{display:block;width:100%;height:auto;max-height:170px;touch-action:manipulation;user-select:none}
.mpz .sl{cursor:pointer}.mpz .sl:focus{outline:none}.mpz .sl:focus-visible .hit{stroke:#1d6fd6;stroke-width:3}
.mpz .mst{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 0}.mpz .mst button{border:1.5px solid #d6ae5c;background:#fbf1d8;color:#0f2a22;border-radius:99px;padding:6px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;min-height:38px}
.mpz .mmsg{margin:6px 0 0;font-size:15px}.mpz .mmsg.ok{color:#11683a;font-weight:700}.mpz .mmsg.no{color:#9a3412}`;
  function style() { if (document.getElementById('mpzCss')) return; const s = document.createElement('style'); s.id = 'mpzCss'; s.textContent = CSS; document.head.appendChild(s); }

  function mount(el, eq, n, opts = {}) {
    style();
    n = Math.max(1, Math.min(2, Number(n) || 1));
    const P = parse(eq);
    if (!P) { el.innerHTML = '<p class="note">This matchstick puzzle could not be shown.</p>'; return; }
    const sols = solve(P.cells, P.lit, n);
    if (correct(read(P.cells, P.lit)) || !sols.length) { el.innerHTML = `<p class="note">Vidya made a matchstick puzzle that has no answer (${eq.replace(/</g, '')}). Ask for another one!</p>`; return; }
    const X = geo(P.cells), VW = X[X.length - 1] + 0;
    let lit = new Set(P.lit), hand = null, moved = 0, done = false, hint = null;
    el.classList.add('mpz');
    const id = 'mz' + Math.random().toString(36).slice(2, 7);
    function render(msg, cls) {
      let g = '';
      P.cells.forEach((c, i) => {
        const x = X[i];
        if (c.t === 'e') { const y = H / 2; g += stick([x + 6, y - 14, EQW - 12, T], 1) + stick([x + 6, y + 6, EQW - 12, T], 1); return; }
        (c.t === 'd' ? [...SEG] : ['h', 'v']).forEach(s => {
          const k = i + s, r = segRect(c, x, s), horiz = r[2] > r[3], on = lit.has(k), isHand = hand === k;
          const canDrop = hand && !on, canPick = !done && on && !hand;
          const pad = 6, hit = `<rect class="hit" x="${r[0] - pad}" y="${r[1] - pad}" width="${r[2] + pad * 2}" height="${r[3] + pad * 2}" rx="8" fill="transparent" stroke="none"/>`;
          let body = '';
          if (on && !isHand) body = stick(r, horiz);
          else if (isHand) body = `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>`;
          else if (canDrop) body = `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="4" fill="#d6ae5c" fill-opacity=".18" stroke="#b08a3a" stroke-width="1.5" stroke-dasharray="4 4"/>`;
          if (hint && hint.includes(k) && on && !isHand) body += `<rect x="${r[0] - 4}" y="${r[1] - 4}" width="${r[2] + 8}" height="${r[3] + 8}" rx="8" fill="none" stroke="#1d6fd6" stroke-width="3"/>`;
          const act = canPick || canDrop || isHand;
          g += act ? `<g class="sl" data-k="${k}" role="button" tabindex="0" aria-label="${canDrop ? 'Place the stick here' : isHand ? 'Put the stick back' : 'Pick up this stick'}">${hit}${body}</g>` : body;
        });
      });
      const ask = `Move ${n} matchstick${n > 1 ? 'es' : ''} to make the equation correct.`;
      el.innerHTML = `${opts.title ? `<p class="mq">${opts.title}</p>` : ''}<p class="note" style="margin:0 0 6px">${ask} Tap a stick to pick it up, then tap a dotted place to put it down.</p>
        <svg viewBox="0 0 ${VW} ${H}" aria-label="Matchstick puzzle">${g}</svg>
        <div class="mst"><span class="note">Moves: <b>${moved}</b> of ${n}${hand ? ' · stick in hand ✋' : ''}</span>
        <button type="button" data-a="reset">↺ Start again</button>${done ? '' : '<button type="button" data-a="hint">💡 Hint</button><button type="button" data-a="show">Show answer</button>'}${opts.share || ''}</div>
        <p class="mmsg ${cls || ''}" role="status">${msg || ''}</p>`;
      el.querySelectorAll('.sl').forEach(s => { s.onclick = () => tap(s.dataset.k); s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(s.dataset.k); } }; });
      el.querySelector('[data-a=reset]').onclick = () => { lit = new Set(P.lit); hand = null; moved = 0; done = false; hint = null; render(); };
      const hb = el.querySelector('[data-a=hint]'); if (hb) hb.onclick = () => { const left = sols[0].from.filter(k => lit.has(k)); if (!left.length || hand) { lit = new Set(P.lit); hand = null; moved = 0; } hint = sols[0].from.filter(k => lit.has(k)).slice(0, 1); render('Try moving the stick with the blue outline.'); };
      const sb = el.querySelector('[data-a=show]'); if (sb) sb.onclick = () => { const s = sols[0]; lit = new Set(P.lit); s.from.forEach(k => lit.delete(k)); s.to.forEach(k => lit.add(k)); hand = null; moved = n; done = true; hint = null; render(`Answer: <b>${pretty(s.text)}</b>${sols.length > 1 ? ` (there ${sols.length === 2 ? 'is 1 other answer' : 'are other answers'} too)` : ''}`, 'ok'); if (opts.onDone) opts.onDone(false); };
    }
    const pretty = t => t.replace(/-/g, ' − ').replace(/\+/g, ' + ').replace(/=/g, ' = ');
    function tap(k) {
      if (done) return; hint = null;
      if (!hand) { if (!lit.has(k)) return; if (moved >= n && P.lit.has(k)) { render('You have used all your moves. Move a stick you already moved, or tap "Start again".', 'no'); return; } hand = k; lit.delete(k); return render(); }
      if (k === hand) { lit.add(k); hand = null; return render(); }
      if (lit.has(k)) return;
      lit.add(k); hand = null;
      // putting a stick back where it started is not a move
      moved = [...P.lit].filter(x => !lit.has(x)).length;
      const t = read(P.cells, lit);
      if (moved === n) {
        if (correct(t)) { done = true; render(`✅ Correct! <b>${pretty(t)}</b>`, 'ok'); if (opts.onDone) opts.onDone(true); }
        else render(t ? `Not yet: ${pretty(t)} is not true. Tap "Start again" to try another way.` : 'Those sticks do not make proper numbers. Tap "Start again".', 'no');
      } else render();
    }
    render();
  }
  function mountAll(root) {
    (root || document).querySelectorAll('.mpz[data-eq]:not([data-on])').forEach(el => { el.dataset.on = '1'; mount(el, el.dataset.eq, el.dataset.n); });
  }
  window.VVMatch = { mount, mountAll, daily, solve: (eq, n) => { const P = parse(eq); return P ? solve(P.cells, P.lit, n || 1).map(s => s.text) : []; }, read: eq => { const P = parse(eq); return P ? read(P.cells, P.lit) : null; } };
})();
