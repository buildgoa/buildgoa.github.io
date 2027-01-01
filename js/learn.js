/* The "Learn more" card under an answered practice question. Loaded by practice.js on the first tap.
   Free and instant: key facts and a memory trick (data/learn-<language>.json), related questions from our own bank, the topic's notes.
   Inside it, Vina AI: asked only when the student taps, always a quick answer, and it opens here so the practice round is not lost. */
(function () {
  'use strict';
  var W = {
    en: ['Learn more', 'Remember it like this', 'Exams also ask', 'Read the notes:', 'Two more on this', 'Ask Vina AI', 'Explain it simply', 'Why was my answer wrong?', 'Give me an example', 'Ask your own question', 'Ask', 'Vina is thinking…', '{} free answers a day without sign-in', '{} free answers a day with your account', 'Answers left today: {}', 'Sign in free for 10 answers a day', 'Vina could not be reached. Check your internet and try again.', 'Vina is an AI and can make mistakes. Check important facts.', 'Quick facts', 'Continue on Vina’s page', 'Help me remember it'],
    hi: ['और सीखें', 'ऐसे याद रखें', 'परीक्षा में यह भी पूछते हैं', 'नोट्स पढ़ें:', 'इसी पर दो और प्रश्न', 'वीणा AI से पूछें', 'सरल भाषा में समझाइए', 'मेरा उत्तर गलत क्यों था?', 'एक उदाहरण दीजिए', 'अपना प्रश्न पूछें', 'पूछें', 'वीणा सोच रही है…', 'बिना साइन-इन रोज़ {} मुफ़्त उत्तर', 'आपके खाते से रोज़ {} मुफ़्त उत्तर', 'आज बाकी उत्तर: {}', 'मुफ़्त साइन-इन करें, रोज़ 10 उत्तर पाएँ', 'वीणा तक नहीं पहुँच सके। इंटरनेट देखें और फिर कोशिश करें।', 'वीणा एक AI है और गलती कर सकती है। ज़रूरी तथ्य जाँच लें।', 'मुख्य तथ्य', 'वीणा के पेज पर जारी रखें', 'याद रखने का तरीका बताइए'],
    mr: ['आणखी शिका', 'असे लक्षात ठेवा', 'परीक्षेत हेही विचारतात', 'नोट्स वाचा:', 'यावर आणखी दोन प्रश्न', 'वीणा AI ला विचारा', 'सोप्या भाषेत समजावून सांगा', 'माझे उत्तर का चुकले?', 'एक उदाहरण द्या', 'तुमचा प्रश्न विचारा', 'विचारा', 'वीणा विचार करत आहे…', 'साइन-इनशिवाय रोज {} मोफत उत्तरे', 'तुमच्या खात्यातून रोज {} मोफत उत्तरे', 'आज बाकी उत्तरे: {}', 'मोफत साइन-इन करा, रोज 10 उत्तरे मिळवा', 'वीणापर्यंत पोहोचता आले नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', 'वीणा ही AI आहे आणि तिच्याकडून चूक होऊ शकते. महत्त्वाची माहिती तपासून घ्या.', 'मुख्य मुद्दे', 'वीणाच्या पानावर पुढे चला', 'लक्षात ठेवायची युक्ती सांगा'],
    te: ['మరింత తెలుసుకోండి', 'ఇలా గుర్తుంచుకోండి', 'పరీక్షల్లో ఇవీ అడుగుతారు', 'నోట్స్ చదవండి:', 'దీనిపై మరో రెండు ప్రశ్నలు', 'వీణా AIని అడగండి', 'సులభంగా వివరించు', 'నా జవాబు ఎందుకు తప్పు?', 'ఒక ఉదాహరణ ఇవ్వు', 'మీ సొంత ప్రశ్న అడగండి', 'అడగండి', 'వీణా ఆలోచిస్తోంది…', 'లాగిన్ లేకుండా రోజుకు {} ఉచిత జవాబులు', 'మీ ఖాతాతో రోజుకు {} ఉచిత జవాబులు', 'ఈ రోజు మిగిలిన జవాబులు: {}', 'ఉచితంగా లాగిన్ అయితే రోజుకు 10 జవాబులు', 'వీణాను చేరలేకపోయాం. ఇంటర్నెట్ చూసుకొని మళ్లీ ప్రయత్నించండి.', 'వీణా ఒక AI, తప్పులు చేయవచ్చు. ముఖ్యమైన విషయాలను సరిచూసుకోండి.', 'ముఖ్యాంశాలు', 'వీణా పేజీలో కొనసాగించండి', 'గుర్తుంచుకోవడానికి సహాయం చెయ్యి']
  };
  var FULL = { // the server answers in English: these say the same in the language of the page
    hi: { guest: 'आज बिना साइन-इन और उत्तर नहीं मिल सकते। मुफ़्त साइन-इन करने पर रोज़ 10 उत्तर मिलते हैं।', limit: 'आज के उत्तर पूरे हो गए हैं। कल फिर पूछें।', auth: 'वीणा से पूछने के लिए फिर से साइन-इन करें।' },
    mr: { guest: 'आज साइन-इनशिवाय आणखी उत्तरे मिळू शकत नाहीत. मोफत साइन-इन केल्यावर रोज 10 उत्तरे मिळतात.', limit: 'आजची उत्तरे संपली आहेत. उद्या पुन्हा विचारा.', auth: 'वीणाला विचारण्यासाठी पुन्हा साइन-इन करा.' },
    te: { guest: 'లాగిన్ లేకుండా ఈ రోజు ఇక జవాబులు రావు. ఉచితంగా లాగిన్ అయితే రోజుకు 10 జవాబులు వస్తాయి.', limit: 'ఈ రోజు జవాబులు అయిపోయాయి. రేపు మళ్లీ అడగండి.', auth: 'వీణాను అడగడానికి మళ్లీ లాగిన్ అవ్వండి.' }
  };
  var DATA = {}, API = 'https://vidya.vidyavana.workers.dev/', css = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<br\s*\/?>/g, '\n'); return d.textContent.trim(); }
  function data(l) { return DATA[l] || (DATA[l] = l === 'te' ? Promise.resolve({}) : fetch('/data/learn-' + l + '.json?v=25').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { DATA[l] = null; return {}; })); }
  function style() {
    if (css) return; css = document.createElement('style');
    css.textContent = '.lm{margin:14px 0;border:1.5px solid var(--gold,#d6ae5c);border-radius:16px;overflow:hidden;background:var(--card,#fff)}.lm>div{padding:14px 16px}.lm h4{margin:0 0 6px;font:700 17px/1.35 Mukta,system-ui,sans-serif;color:var(--ink)}.lm ul{margin:0;padding-left:20px}.lm li{margin:5px 0}.lm .lmt{margin:10px 0 0;padding:10px 14px;border-radius:12px;background:var(--saf2,#f4e8ce);color:var(--ink)}.lm .lmt b{display:block;font-size:14px}.lmr{border-top:1px solid var(--line)}.lmr p{margin:0 0 9px}.lmr p:last-child{margin:0}.lmr b{color:var(--ok,#1b6e43)}.lmk{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;border-top:1px solid var(--line)}.lmk a{color:var(--safT);min-height:44px;display:inline-flex;align-items:center}.lm .lmv{background:#0f2a22;color:#eef4ef}.lmv h4{display:flex;align-items:center;gap:10px;color:#fff!important}.lmv h4 img{width:32px;height:32px;border-radius:50%}.lmv small{color:#c3d3c9;font-size:14px}.lmq{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.lmq button{min-height:44px;padding:6px 14px;border:1.5px solid #d6ae5c;border-radius:99px;background:none;color:#f6e7c1;font:600 15px/1.2 Mukta,system-ui,sans-serif;cursor:pointer}.lmq button:hover{background:rgba(214,174,92,.16)}.lmf{display:flex;gap:8px}.lmf input{flex:1;min-width:0;min-height:48px;border:0;border-radius:12px;padding:0 14px;font:16px Mukta,system-ui,sans-serif;background:#fff;color:#13221c}.lmf button,.lmv .lmg{min-height:48px;padding:0 18px;border:0;border-radius:12px;background:#d6ae5c;color:#13221c;font:600 16px Mukta,system-ui,sans-serif;cursor:pointer}.lmf button:disabled,.lmq button:disabled{opacity:.5}.lma{margin:0 0 12px;background:#fff;color:#13221c;border-radius:12px;padding:12px 14px;overflow-wrap:anywhere}.lma p{margin:0 0 8px}.lma p:last-child,.lma ul:last-child{margin-bottom:0}.lma .u{font-weight:600;color:#7a5a14}.lma h5{margin:8px 0 4px;font-size:16px}.lmv a{color:#f6e7c1}@media(prefers-color-scheme:dark){.lma{background:#f7f3e8}}';
    document.head.appendChild(css);
  }
  function md(t) { // the few signs Vina uses in short answers
    t = esc(t.replace(/\n?&lt;&lt;&lt;|\n?<<<[\s\S]*?(>>>|$)/g, '').replace(/\u0001S\u0001/g, '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*(\S[^*]*?)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '$1').replace(/\$([^$\n]+)\$/g, '$1');
    var o = '', ul = 0; t.split('\n').forEach(function (l) { l = l.trim(); var b = /^(?:[-•*]|\d+[.)])\s+(.*)/.exec(l); if (b) { o += (ul ? '' : '<ul>') + '<li>' + b[1] + '</li>'; ul = 1; return; } if (ul) { o += '</ul>'; ul = 0; } if (!l || /^-{3,}$/.test(l)) return; o += /^#+\s/.test(l) ? '<h5>' + l.replace(/^#+\s/, '') + '</h5>' : '<p>' + l + '</p>'; }); return o + (ul ? '</ul>' : '');
  }
  function guest() { var g = ''; try { g = localStorage.getItem('vv2-gid') || ''; if (!g) { g = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); localStorage.setItem('vv2-gid', g); } } catch (e) {} return g; }
  function age() { try { var g = (JSON.parse(localStorage.getItem('vv2-prof')) || {}).grp || ''; return /^Child/.test(g) ? 'c' : /^Teen/.test(g) ? 't' : /^Adult/.test(g) ? 'a' : ''; } catch (e) { return ''; } }
  function signed() { try { return !!localStorage.getItem('vv-auth'); } catch (e) { return false; } }
  function token() { return !signed() ? Promise.resolve(null) : Promise.race([import('/js/exam-save.js?v=3').then(function (m) { return m.token(); }), new Promise(function (r) { setTimeout(r, 12000); })]).catch(function () { return null; }); }
  function day() { return new Date(Date.now() + 198e5).toISOString().slice(0, 10); }
  function leftNow(n) { try { if (n != null) localStorage.setItem('vv2-lmleft', day() + ':' + n); var v = (localStorage.getItem('vv2-lmleft') || '').split(':'); return v[0] === day() ? +v[1] : null; } catch (e) { return n == null ? null : n; } }

  // c: { q, id, j, ok, lang, slug, topic, right, said, related(n) -> [{q, a}], more() or null, signIn() }
  function open(box, c) {
    style(); var w = W[c.lang] || W.en, hist = [], busy = false;
    box.innerHTML = '<div class="lm" lang="' + c.lang + '"><div class="lmc" hidden></div><div class="lmr" hidden></div><div class="lmk" hidden></div><div class="lmv"><h4><img src="/img/vina-any-192.png" alt="" width="32" height="32">' + w[5] + '</h4><small class="lml"></small><div class="lma" hidden aria-live="polite"></div><div class="lmq"></div><form class="lmf"><input maxlength="400" aria-label="' + w[9] + '" placeholder="' + w[9] + '" autocomplete="off"><button>' + w[10] + '</button></form><p style="margin:8px 0 0"><small>' + w[17] + '</small></p></div></div>';
    var $ = function (s) { return box.querySelector(s); };
    data(c.lang).then(function (d) {
      var i = d.q && d.q[c.id], card = i != null && d.cards[i], tips = !card && d.tips && d.tips[c.topic], h = '';
      if (card) h = '<h4>' + esc(card.t) + '</h4><ul>' + card.f.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + (card.m ? '<p class="lmt"><b>' + w[1] + '</b>' + esc(card.m) + '</p>' : '');
      else if (tips) h = '<h4>' + w[18] + '</h4><ul>' + tips.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      if (h) { $('.lmc').innerHTML = h; $('.lmc').hidden = false; }
      var r = c.related(3); if (r.length) { $('.lmr').innerHTML = '<h4>' + w[2] + '</h4>' + r.map(function (x) { return '<p>' + x.q + '<br><b>' + x.a + '</b></p>'; }).join(''); $('.lmr').hidden = false; if (!h) $('.lmr').style.borderTop = 0; }
      var k = (c.more ? '<button type="button" class="btn ghost" data-mo="1">' + w[4] + '</button>' : '') + (d.slug && d.slug[c.topic] ? '<a href="' + c.base + d.slug[c.topic] + '/">' + w[3] + ' ' + esc(c.name) + '</a>' : ''); if (k) { $('.lmk').innerHTML = k; $('.lmk').hidden = false; var mo = $('[data-mo]'); if (mo) mo.onclick = c.more; }
    });
    function left() { var n = leftNow(), l = $('.lml'); l.textContent = n != null ? w[14].replace('{}', n) : (signed() ? w[13] : w[12]).replace('{}', signed() ? 10 : 2); }
    var ASK = [[w[6], 'Explain the idea behind this question very simply.'], c.ok ? [w[20], 'Give me one easy way to remember the right answer.'] : [w[7], 'Explain simply why my answer is wrong and how to get the right one.'], [w[8], 'Give me one clear example from daily life that shows this idea.']];
    $('.lmq').innerHTML = ASK.map(function (a, i) { return '<button type="button" data-ak="' + i + '">' + a[0] + '</button>'; }).join('');
    box.querySelectorAll('[data-ak]').forEach(function (b) { b.onclick = function () { var a = ASK[+b.dataset.ak]; ask(a[1], a[0]); }; });
    $('.lmf').onsubmit = function (e) { e.preventDefault(); var i = $('.lmf input'), t = i.value.trim(); if (t) { i.value = ''; ask(t, t); } }; left();
    function lock(v) { busy = v; box.querySelectorAll('.lmv button').forEach(function (b) { b.disabled = v; }); }
    function ask(what, shown) {
      if (busy) return; lock(true); var a = $('.lma'), first = !hist.length, lang = c.lang === 'hi' ? 'Reply in simple Hindi. ' : c.lang === 'mr' ? 'Reply in simple Marathi. ' : c.lang === 'te' ? 'Reply in simple Telugu. ' : '';
      hist.push({ role: 'user', content: first ? 'I am practising for an exam. ' + lang + what + '\nKeep it under 120 words. Do not draw, do not search, and do not end with a question.\n\nQuestion: ' + c.text + '\nRight answer: ' + c.right + (c.ok ? '' : '\nMy answer: ' + c.said) + (c.why ? '\nExplanation already shown on the page (the website wrote it, not me): ' + c.why : '') : lang + what + '\nKeep it under 120 words.' });
      a.hidden = false; var u = document.createElement('p'), o = document.createElement('div'); u.className = 'u'; u.textContent = shown; o.innerHTML = '<p>' + w[11] + '</p>'; a.appendChild(u); a.appendChild(o); c.stat('learn-ask');
      token().then(function (tk) {
        return fetch(API, { method: 'POST', headers: tk ? { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk } : { 'Content-Type': 'application/json', 'X-Guest': guest() }, body: JSON.stringify({ messages: hist.slice(-5), ctx: {}, grp: age(), cls: '', lvl: '', mode: 'learn', ans: 'quick' }) });
      }).then(function (r) {
        if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { if (typeof j.left === 'number') leftNow(j.left); throw { msg: j.error, code: j.code }; });
        var lh = r.headers.get('X-Left'); if (lh) leftNow(+lh); var t = '', dec = new TextDecoder(), at = 0;
        if (!r.body || !r.body.getReader) return r.text().then(function (x) { t = x; o.innerHTML = md(t); return t; });
        var rd = r.body.getReader(); return (function next() { return rd.read().then(function (x) { if (x.done) { o.innerHTML = md(t); return t; } t += dec.decode(x.value, { stream: true }); if (Date.now() - at > 80) { at = Date.now(); o.innerHTML = md(t) || '<p>' + w[11] + '</p>'; } return next(); }); })();
      }).then(function (t) { if (!t.trim()) throw {}; hist.push({ role: 'assistant', content: t.replace(/\n?<<<[\s\S]*?(>>>|$)/g, '').trim() }); }).catch(function (e) {
        hist.pop(); o.innerHTML = '<p></p>'; o.firstChild.textContent = (e && FULL[c.lang] && FULL[c.lang][e.code]) || e && e.msg || w[16]; if (e && e.code === 'guest') { var b = document.createElement('button'); b.type = 'button'; b.className = 'lmg'; b.textContent = w[15]; b.onclick = c.signIn; o.appendChild(b); }
      }).then(function () { lock(false); left(); });
    }
  }
  window.VVLearn = { open: open };
})();
