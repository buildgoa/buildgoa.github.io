/* Vidyavana festival greeting image: one tap makes a 1080 x 1350 picture (good for WhatsApp status and Instagram),
   then opens the phone's share menu, or downloads it on a computer.
   Use: VVGreet.share({ slug, name, icon, date: 'Saturday, 4 September 2027' }, button)
   The person first picks a language this festival has (English, मराठी, कोंकणी, हिंदी, and for some festivals ગુજરાતી, தமிழ், తెలుగు, ಕನ್ನಡ; remembered). Names and wishes come from /content/festivals.json. */
(function () {
  var TXT = null;
  function text() { return TXT || (TXT = fetch('/content/festivals.json').then(function (r) { return r.json(); }).catch(function () { return {}; })); }
  function wrap(c, s, max) { var w = s.split(' '), lines = [], cur = ''; w.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (c.measureText(t).width > max && cur) { lines.push(cur); cur = x; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  // like wrap, but evens out the lines so a single word is never left alone on the last one
  function wrapEven(c, s, max) { var n = wrap(c, s, max).length; if (n < 2) return [s]; var lo = max * 0.5, hi = max; for (var k = 0; k < 14; k++) { var m = (lo + hi) / 2; if (wrap(c, s, m).length > n) lo = m; else hi = m; } return wrap(c, s, hi); }
  // a font for each script; Devanagari is on every page already, the others load only when picked
  var FONT = { gu: 'Noto Sans Gujarati', ta: 'Noto Sans Tamil', te: 'Noto Sans Telugu', kn: 'Noto Sans Kannada' };
  function font(l, sample) {
    var f = FONT[l]; if (!f) return Promise.resolve('"Tiro Devanagari Sanskrit"');
    var id = 'gf-' + l;
    if (!document.getElementById(id)) { var k = document.createElement('link'); k.id = id; k.rel = 'stylesheet'; k.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@500;700&display=swap'; document.head.appendChild(k); }
    var q = '"' + f + '"', t0 = Date.now();
    return new Promise(function (ok) { (function tryLoad() { Promise.all([document.fonts.load('700 60px ' + q, sample), document.fonts.load('500 50px ' + q, sample)]).then(function (x) { if ((x[0] && x[0].length && x[1] && x[1].length && document.fonts.check('500 50px ' + q, sample)) || Date.now() - t0 > 8000) ok(q); else setTimeout(tryLoad, 250); }, function () { ok(q); }); })(); });
  }
  async function draw(o) {
    var T = (await text())[o.slug] || {}, lg = o.lang && T.lang && T.lang[o.lang], LF = lg ? await font(o.lang, lg.n + ' ' + lg.w) : '', W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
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
    var nm = T.t || o.name, size;
    if (lg) {
      // Devanagari first and large, English smaller underneath
      c.fillStyle = '#f2d58b'; size = 92; c.font = '700 ' + size + 'px ' + LF + ', serif';
      while (c.measureText(lg.n).width > W - 220 && size > 56) { size -= 4; c.font = '700 ' + size + 'px ' + LF + ', serif'; }
      c.fillText(lg.n, W / 2, 575);
      c.fillStyle = '#ffffff'; c.font = '44px Marcellus, Georgia, serif'; c.fillText(nm, W / 2, 660);
      c.fillStyle = '#d6ae5c'; c.fillRect(W / 2 - 90, 712, 180, 3);
      c.fillStyle = '#ffffff'; size = FONT[o.lang] ? 50 : 54; c.font = (FONT[o.lang] ? '500 ' + size + 'px ' + LF : '600 54px Mukta, "Tiro Devanagari Sanskrit"') + ', sans-serif';
      var dl = wrapEven(c, lg.w, W - 220); while (dl.length > 3 && size > 38) { size -= 4; c.font = '500 ' + size + 'px ' + LF + ', sans-serif'; dl = wrapEven(c, lg.w, W - 220); } dl = dl.slice(0, 3); dl.forEach(function (l, i) { c.fillText(l, W / 2, 790 + i * 72); });
      c.fillStyle = '#e8dcc0'; c.font = 'italic 36px Mukta, system-ui, sans-serif';
      wrapEven(c, lg.e || T.wish || ('Wishing you a happy ' + nm + '!'), W - 260).slice(0, 2).forEach(function (l, i) { c.fillText(l, W / 2, 790 + dl.length * 72 + 18 + i * 46); });
    } else {
      c.fillStyle = '#f2d58b'; c.font = '64px "Tiro Devanagari Sanskrit", serif'; c.fillText(T.dv || '', W / 2, 568);
      c.fillStyle = '#ffffff'; size = 92; c.font = size + 'px Marcellus, Georgia, serif';
      while (c.measureText(nm).width > W - 220 && size > 56) { size -= 4; c.font = size + 'px Marcellus, Georgia, serif'; }
      c.fillText(nm, W / 2, 668);
      c.fillStyle = '#d6ae5c'; c.fillRect(W / 2 - 90, 732, 180, 3);
      c.fillStyle = '#f4ecd8'; c.font = '500 46px Mukta, system-ui, sans-serif';
      wrap(c, T.wish || ('Wishing you a happy ' + nm + '!'), W - 260).slice(0, 3).forEach(function (l, i) { c.fillText(l, W / 2, 815 + i * 62); });
    }
    if (o.date) { c.fillStyle = '#f2d58b'; c.font = '600 40px Mukta, system-ui, sans-serif'; c.fillText(o.date, W / 2, 1060); }
    // the Vidyavana name at the bottom
    c.fillStyle = '#d6ae5c'; c.font = '44px Marcellus, Georgia, serif'; c.fillText('Vidyavana Online Gurukul', W / 2, 1150);
    c.fillStyle = '#cfe0d6'; c.font = '34px Mukta, system-ui, sans-serif'; c.fillText('vidyavanagurukul.in', W / 2, 1205);
    return new Promise(function (res) { cv.toBlob(res, 'image/png'); });
  }
  var LANGS = [['en', 'English'], ['mr', 'मराठी'], ['kok', 'कोंकणी'], ['hi', 'हिंदी'], ['gu', 'ગુજરાતી'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['kn', 'ಕನ್ನಡ']];
  function pick(have) { // a small sheet: which language should the greeting be in?
    return new Promise(function (res) {
      var last = ''; try { last = localStorage.getItem('vv2-glang') || ''; } catch (e) {}
      var bg = document.createElement('div'); bg.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
      bg.innerHTML = '<div role="dialog" aria-label="Greeting language" style="background:#fffdf7;color:#1a2a22;width:min(480px,100%);border-radius:20px 20px 0 0;padding:18px 18px 22px;font:16px/1.4 system-ui,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.25)">' +
        '<b style="font-size:18px">Greeting in which language?</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">' +
        LANGS.filter(function (x) { return x[0] === 'en' || (have && have[x[0]]); }).map(function (x) { return '<button type="button" data-l="' + x[0] + '" style="min-height:52px;border-radius:14px;border:2px solid ' + (x[0] === last ? '#1d4a35' : '#d6ae5c') + ';background:' + (x[0] === last ? '#e6efe9' : '#fff') + ';font:600 18px \'Tiro Devanagari Sanskrit\',system-ui,sans-serif;color:#1a2a22;cursor:pointer">' + x[1] + '</button>'; }).join('') +
        '</div><button type="button" data-l="" style="margin-top:12px;width:100%;min-height:44px;border:0;background:none;color:#555;font:15px system-ui;cursor:pointer">Cancel</button></div>';
      bg.onclick = function (e) { var b = e.target.closest ? e.target.closest('[data-l]') : null; if (!b && e.target !== bg) return; var l = b ? b.dataset.l : ''; bg.remove(); if (l) { try { localStorage.setItem('vv2-glang', l); } catch (x) {} } res(l); };
      document.body.appendChild(bg); var f = bg.querySelector('[data-l="' + (last || 'en') + '"]'); if (f) f.focus();
    });
  }
  async function share(o, btn) {
    if (!o.lang) { var l = await pick(((await text())[o.slug] || {}).lang); if (!l) return; o = Object.assign({}, o, { lang: l === 'en' ? '' : l }); }
    var was = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Making your greeting…'; }
    try {
      var b = await draw(o), fname = (o.slug || 'festival') + (o.lang ? '-' + o.lang : '') + '-greeting-vidyavana.png', f = new File([b], fname, { type: 'image/png' });
      var TT = (await text())[o.slug] || {}, LL = o.lang && TT.lang && TT.lang[o.lang], msg = (LL ? LL.w + '\n' : '') + ((LL && LL.e) || TT.wish || ''), url = 'https://vidyavanagurukul.in/festivals/' + (o.slug || '') + '/';
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: msg + '\n' + url });
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
      try { window.vvStat && window.vvStat('greet'); } catch (e) {}
    } catch (e) { if (!e || e.name !== 'AbortError') { if (btn) { btn.textContent = 'Could not make it, tap to try again'; btn.disabled = false; return; } } }
    if (btn) { btn.disabled = false; btn.textContent = was; }
  }
  window.VVGreet = { draw: draw, share: share };
})();
