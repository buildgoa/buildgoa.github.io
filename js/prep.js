/* Study plan pages: shows the week you are in, and hides the group you do not need. Everything stays on this phone. */
(function () {
  var box = document.getElementById('weeks'); if (!box) return;
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  var D1 = 864e5, TD = Math.floor((Date.now() + 5.5 * 36e5) / D1), key = 'vv2-prep-' + box.dataset.id, wk = [].slice.call(box.querySelectorAll('.wk')), go = document.getElementById('wkgo');
  function num(s) { return Math.floor(Date.parse(s + 'T00:00:00Z') / D1); }
  function draw() {
    var s = box.dataset.start || get(key), n = s ? Math.floor((TD - num(s)) / 7) : -1;
    wk.forEach(function (w, i) { var on = i === n, b = w.querySelector('.wkn'); w.classList.toggle('now', on); w.open = on || (n < 0 || n >= wk.length ? i === 0 : false); b.hidden = !on; });
    if (go) { go.textContent = s ? go.dataset.again : go.dataset.first; go.nextElementSibling.hidden = !s; }
  }
  if (go) go.onclick = function () { put(key, get(key) ? '' : new Date(TD * D1).toISOString().slice(0, 10)); draw(); };
  // the paper or the group: kept for each exam, and taken from "My exam" the first time
  var g = [].slice.call(document.querySelectorAll('[data-pg]')), gk = 'vv2-prep-g-' + box.dataset.id;
  function first() { var v = get(gk) || (box.dataset.id === 'agniveer-vayu' ? get('vv2-prep-g') : ''); if (!v) try { var p = (JSON.parse(get('vv2-prac') || '{}') || {}).plan; if (p && p.x === box.dataset.id) v = JSON.parse(box.dataset.pa || '{}')[p.pa] || ''; } catch (e) {} return g.some(function (b) { return b.dataset.pg === v; }) ? v : ''; }
  function grp(v) { g.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pg === v)); }); [].forEach.call(document.querySelectorAll('[data-g]'), function (e) { e.hidden = !!v && !!e.dataset.g && e.dataset.g.split(' ').indexOf(v) < 0; }); }
  g.forEach(function (b) { b.onclick = function () { put(gk, b.dataset.pg || 'all'); grp(b.dataset.pg); }; });
  if (g.length) grp(first());
  // day by day: today is marked, and the days you tick stay ticked on this phone
  var ds = [].slice.call(box.querySelectorAll('[data-d]')), dk = 'vv2-prep-d-' + box.dataset.id, tk = document.querySelector('.wkt');
  if (ds.length) {
    var now = new Date(TD * D1).toISOString().slice(0, 10), dn = get(dk).split(' ').filter(Boolean);
    var tell = function () { var t = ds.filter(function (d) { return dn.indexOf(d.dataset.d) >= 0; }).length; if (tk) tk.textContent = t ? tk.dataset.t.replace('{n}', t).replace('{t}', ds.length) : ''; };
    ds.forEach(function (d) { var c = d.querySelector('input'), k = d.dataset.d; c.checked = dn.indexOf(k) >= 0; d.classList.toggle('now', k === now); d.querySelector('.wkn').hidden = k !== now;
      c.onchange = function () { dn = dn.filter(function (x) { return x !== k; }); if (c.checked) dn.push(k); put(dk, dn.join(' ')); tell(); }; });
    tell();
  }
  draw();
})();
