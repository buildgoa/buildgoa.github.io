/* Vidyavana festival greeting image: one tap makes a 1080 x 1350 picture (good for WhatsApp status and Instagram),
   then opens the phone's share menu, or downloads it on a computer.
   Use: VVGreet.share({ slug, name, icon, date: 'Saturday, 4 September 2027' }, button)
   The Devanagari name and wish line come from /content/festivals.json. */
(function () {
  var TXT = null;
  function text() { return TXT || (TXT = fetch('/content/festivals.json').then(function (r) { return r.json(); }).catch(function () { return {}; })); }
  function wrap(c, s, max) { var w = s.split(' '), lines = [], cur = ''; w.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (c.measureText(t).width > max && cur) { lines.push(cur); cur = x; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  async function draw(o) {
    var T = (await text())[o.slug] || {}, W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    try { await Promise.all(['56px Marcellus', '64px "Tiro Devanagari Sanskrit"', '600 40px Mukta'].map(function (f) { return document.fonts.load(f); })); } catch (e) {}
    // deep forest green with a soft glow, gold double frame
    var g = c.createRadialGradient(W / 2, H * 0.36, 60, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, '#1d4a35'); g.addColorStop(1, '#0a1f18');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d6ae5c'; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 2; c.strokeRect(58, 58, W - 116, H - 116);
    // little lamps in the corners
    c.font = '54px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]].forEach(function (p) { c.fillText('🪔', p[0], p[1]); });
    // a gold rangoli with ॐ in the middle (the same for every festival, so it always looks respectful)
    var cx = W / 2, cy = 320; c.save(); c.translate(cx, cy);
    for (var k = 0; k < 16; k++) { c.save(); c.rotate(k * Math.PI / 8); c.beginPath(); c.ellipse(0, -112, 26, 62, 0, 0, Math.PI * 2); c.fillStyle = k % 2 ? 'rgba(214,174,92,.55)' : 'rgba(242,213,139,.85)'; c.fill(); c.restore(); }
    for (k = 0; k < 32; k++) { c.save(); c.rotate(k * Math.PI / 16); c.beginPath(); c.arc(0, -182, 7, 0, Math.PI * 2); c.fillStyle = '#e07b2e'; c.fill(); c.restore(); }
    c.beginPath(); c.arc(0, 0, 78, 0, Math.PI * 2); c.fillStyle = '#0f2a22'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#d6ae5c'; c.stroke();
    c.fillStyle = '#f2d58b'; c.font = '112px "Tiro Devanagari Sanskrit", serif'; c.fillText('ॐ', 0, 10); c.restore();
    c.fillStyle = '#f2d58b'; c.font = '64px "Tiro Devanagari Sanskrit", serif'; c.fillText(T.dv || '', W / 2, 568);
    c.fillStyle = '#ffffff'; var nm = T.t || o.name, size = 92; c.font = size + 'px Marcellus, Georgia, serif';
    while (c.measureText(nm).width > W - 220 && size > 56) { size -= 4; c.font = size + 'px Marcellus, Georgia, serif'; }
    c.fillText(nm, W / 2, 668);
    c.fillStyle = '#d6ae5c'; c.fillRect(W / 2 - 90, 732, 180, 3);
    c.fillStyle = '#f4ecd8'; c.font = '500 46px Mukta, system-ui, sans-serif';
    wrap(c, T.wish || ('Wishing you a happy ' + nm + '!'), W - 260).slice(0, 3).forEach(function (l, i) { c.fillText(l, W / 2, 815 + i * 62); });
    if (o.date) { c.fillStyle = '#f2d58b'; c.font = '600 40px Mukta, system-ui, sans-serif'; c.fillText(o.date, W / 2, 1010); }
    // the Vidyavana name at the bottom
    c.fillStyle = '#d6ae5c'; c.font = '44px Marcellus, Georgia, serif'; c.fillText('Vidyavana Online Gurukul', W / 2, 1150);
    c.fillStyle = '#cfe0d6'; c.font = '34px Mukta, system-ui, sans-serif'; c.fillText('vidyavanagurukul.in', W / 2, 1205);
    return new Promise(function (res) { cv.toBlob(res, 'image/png'); });
  }
  async function share(o, btn) {
    var was = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Making your greeting…'; }
    try {
      var b = await draw(o), fname = (o.slug || 'festival') + '-greeting-vidyavana.png', f = new File([b], fname, { type: 'image/png' });
      var msg = ((await text())[o.slug] || {}).wish || '', url = 'https://vidyavanagurukul.in/festivals/' + (o.slug || '') + '/';
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: msg + '\n' + url });
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
      try { window.vvStat && window.vvStat('greet'); } catch (e) {}
    } catch (e) { if (!e || e.name !== 'AbortError') { if (btn) { btn.textContent = 'Could not make it, tap to try again'; btn.disabled = false; return; } } }
    if (btn) { btn.disabled = false; btn.textContent = was; }
  }
  window.VVGreet = { draw: draw, share: share };
})();
