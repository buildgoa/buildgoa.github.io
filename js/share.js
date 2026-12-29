/* Share sheet for the whole site: VVShare({ text, url, title, words }). words: the text matters more than the page, so sites that show only the page are left out. Opens the apps people really use, a copy button, and the phone's own list for the rest (Instagram, Messenger and so on).
   Any element with data-vvs opens it for the page it is on; data-su and data-st can give another address and text. Nothing is loaded from the social sites. */
(function () {
  if (window.VVShare) return;
  var L = { en: ['Share', 'Copy link', 'Copy text', 'Copied', 'More apps', 'Email', 'Close', 'The link could not be copied. Press and hold it to copy.'], hi: ['शेयर करें', 'लिंक कॉपी करें', 'टेक्स्ट कॉपी करें', 'कॉपी हो गया', 'दूसरे ऐप', 'ईमेल', 'बंद करें', 'लिंक कॉपी नहीं हुआ। उसे दबाकर रखें और कॉपी करें।'], mr: ['शेअर करा', 'लिंक कॉपी करा', 'मजकूर कॉपी करा', 'कॉपी झाले', 'इतर ॲप', 'ईमेल', 'बंद करा', 'लिंक कॉपी झाली नाही. ती दाबून धरा आणि कॉपी करा.'] };
  var S = function (d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }, T = function (t) { return '<b aria-hidden="true">' + t + '</b>'; };
  // key, name, colour, sign, address; "og" = the site shows the page's own card and drops what comes after #, so it is offered only for plain page links
  var A = [
    ['whatsapp', 'WhatsApp', '#1d8a4e', S('<path d="M4 20l1.3-4A8 8 0 1 1 8.300 18.900z"/><path d="M9 9.500c.3 2.600 2.200 4.600 5 5.200l1.200-1.500-1.900-1-1 .8c-.9-.4-1.500-1-1.900-1.900l.8-1-.9-1.900z" fill="currentColor" stroke="none"/>'), function (t, u) { return 'https://wa.me/?text=' + t + (u ? '%0A' + u : ''); }],
    ['telegram', 'Telegram', '#1c7fb5', S('<path d="M21 4L3 11l5.500 2L18 7l-7 7.500 6 5z"/>'), function (t, u) { return 'https://t.me/share/url?url=' + (u || t) + (u ? '&text=' + t : ''); }],
    ['facebook', 'Facebook', '#2b5fb8', T('f'), function (t, u) { return 'https://www.facebook.com/sharer/sharer.php?u=' + u; }, 'og'],
    ['x', 'X', '#111', T('X'), function (t, u) { return 'https://x.com/intent/post?text=' + t + (u ? '&url=' + u : ''); }, 'short'],
    ['linkedin', 'LinkedIn', '#1b62a5', T('in'), function (t, u) { return 'https://www.linkedin.com/sharing/share-offsite/?url=' + u; }, 'og'],
    ['email', '', '#7a5a14', S('<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M4 7.500l8 6 8-6"/>'), function (t, u, s) { return 'mailto:?subject=' + s + '&body=' + t + (u ? '%0A%0A' + u : ''); }]
  ], css = 0, box = null, back = null;
  function style() {
    if (css) return; css = document.createElement('style');
    css.textContent = '.vvs{position:fixed;inset:0;z-index:2147483000;background:rgba(8,20,16,.55);display:flex;align-items:flex-end;justify-content:center}.vvs *{box-sizing:border-box}.vvs-in{width:min(460px,100%);max-height:92vh;overflow:auto;background:#fffdf7;color:#13221c;border-radius:20px 20px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));font:500 15px/1.35 Mukta,system-ui,sans-serif;text-align:left}.vvs-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 4px}.vvs-h h2{margin:0;font:600 19px/1.3 Mukta,system-ui,sans-serif;color:#13221c;letter-spacing:0}.vvs-x{width:44px;height:44px;border:0;border-radius:50%;background:none;color:#44564d;cursor:pointer;display:grid;place-items:center;padding:0;margin:-6px -8px -6px 0}.vvs-g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:8px 0 14px}.vvs-g a,.vvs-g button{display:flex;flex-direction:column;align-items:center;gap:7px;padding:10px 2px;border:0;border-radius:14px;background:none;color:#13221c;text-decoration:none;font:500 13.5px/1.25 Mukta,system-ui,sans-serif;cursor:pointer;text-align:center;min-height:0}.vvs-g a:hover,.vvs-g button:hover{background:#efeadb}.vvs i{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:#fff;font-style:normal}.vvs i b{font:700 23px/1 system-ui,sans-serif;color:#fff}.vvs-l{display:flex;gap:8px;align-items:center;border:1px solid #d9d0b8;border-radius:12px;padding:5px 5px 5px 12px;background:#fff}.vvs-l span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;color:#44564d;user-select:all;-webkit-user-select:all}.vvs-l button{flex:none;min-height:42px;padding:0 16px;border:0;border-radius:9px;background:#0f2a22;color:#f6e7c1;font:600 14.5px/1 Mukta,system-ui,sans-serif;cursor:pointer}.vvs-m{margin:8px 0 0;font-size:14px;color:#8a2c1b}.vvs-m:empty{display:none}.vvs :focus-visible{outline:3px solid #b07d1c;outline-offset:2px}@media(min-width:600px){.vvs{align-items:center}.vvs-in{border-radius:20px;padding:18px 20px 20px}}.vvs-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:50px;border:0;background:#0f2a22;color:#fff;border-radius:14px;padding:8px 20px;font:inherit;font-weight:600;cursor:pointer}.vvs-b svg{width:20px;height:20px;flex:none}.vvs-b:hover{background:#1b4337}';
    document.head.appendChild(css);
  }
  function close() { if (!box) return; box.remove(); box = null; document.removeEventListener('keydown', key, true); if (back && back.isConnected) back.focus({ preventScroll: true }); }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') { var f = [].slice.call(box.querySelectorAll('a,button')), a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  }
  function count(k) { try { window.vvStat && window.vvStat(k); } catch (e) {} }
  function VVShare(o) {
    o = o || {}; close(); style(); back = document.activeElement;
    var lang = (document.documentElement.lang || 'en').slice(0, 2), W = L[lang] || L.en, text = String(o.text || o.title || document.title.split(' | ')[0]).trim(), url = o.url === undefined ? location.origin + location.pathname + '?utm_source=share' : o.url || '', plain = url && url.indexOf('#') < 0, enc = encodeURIComponent;
    var L1 = A.filter(function (a) { return !a[5] || (a[5] === 'og' ? plain && !o.words : text.length + (url ? 24 : 0) <= 280); }).map(function (a) { return '<a href="' + a[4](enc(text), url && enc(url), enc(o.title || text.split('\n')[0].slice(0, 90))).replace(/&/g, '&amp;') + '"' + (a[0] === 'email' ? '' : ' target="_blank" rel="noopener"') + ' data-k="' + a[0] + '"><i style="background:' + a[2] + '">' + a[3] + '</i><span>' + (a[1] || W[5]) + '</span></a>'; }).join('');
    var more = navigator.share ? '<button type="button" data-k="more"><i style="background:#5b6a62">' + S('<circle cx="5.500" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="18.500" cy="12" r="1.300" fill="currentColor"/>') + '</i><span>' + W[4] + '</span></button>' : '';
    box = document.createElement('div'); box.className = 'vvs'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', W[0]);
    box.innerHTML = '<div class="vvs-in"><div class="vvs-h"><h2>' + W[0] + '</h2><button type="button" class="vvs-x" aria-label="' + W[6] + '">' + S('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div><div class="vvs-g">' + L1 + more + '</div><div class="vvs-l"><span></span><button type="button" data-k="copy">' + (url ? W[1] : W[2]) + '</button></div><p class="vvs-m" role="status"></p></div>';
    box.querySelector('.vvs-l span').textContent = url ? url.replace(/^https?:\/\//, '').replace(/\?utm_source=share/, '') : text.slice(0, 90);
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('.vvs-x')) return close(); var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k; count('share');
      if (k === 'more') { var d = { text: text }; if (url) d.url = url; if (o.title) d.title = o.title; navigator.share(d).then(close, function () {}); return; }
      if (k === 'copy') { var bad = function () { box && (box.querySelector('.vvs-m').textContent = W[7]); }; if (!navigator.clipboard) return bad(); navigator.clipboard.writeText(url || text).then(function () { b.textContent = W[3] + ' ✓'; setTimeout(close, 1100); }, bad); return; }
      setTimeout(close, 300);
    };
    document.addEventListener('keydown', key, true); document.body.appendChild(box); box.querySelector('.vvs-g a').focus({ preventScroll: true });
  }
  window.VVShare = VVShare;
  // buttons written into the pages: shown only when this file is here, so nobody meets a button that does nothing
  var P = document.querySelectorAll('[data-vvs][hidden]'); if (P.length) { style(); P.forEach(function (b) { b.hidden = false; }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-vvs]'); if (!b) return; e.preventDefault();
    VVShare({ text: b.dataset.st, url: b.dataset.su ? location.origin + b.dataset.su : undefined });
  });
})();
