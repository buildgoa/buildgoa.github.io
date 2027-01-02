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
  var g = [].slice.call(document.querySelectorAll('[data-pg]'));
  function grp(v) { g.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pg === v)); }); [].forEach.call(document.querySelectorAll('[data-g]'), function (e) { e.hidden = !!v && !!e.dataset.g && e.dataset.g !== v; }); }
  g.forEach(function (b) { b.onclick = function () { put('vv2-prep-g', b.dataset.pg); grp(b.dataset.pg); }; });
  if (g.length) grp(get('vv2-prep-g'));
  draw();
})();
