/* Vidyavana Exams: header search, "recently opened", the exam home, the all-exams list and topic strength on exam pages.
   Everything it remembers stays on this phone: vv2-exam (your exam), vv2-recent (last pages opened), vv2-prac (practice progress, written by practice.js). */
(function () {
  'use strict';
  var LANG = document.documentElement.lang, LI = LANG === 'hi' ? 1 : LANG === 'mr' ? 2 : 0, PRAC = '/practice/' + (LI ? LANG + '/' : ''), EXB = '/exams/' + (LI ? LANG + '/' : ''), XL = window.XL || {};
  function _(s, n) { s = XL[s] || s; return n === undefined ? s : s.replace('{n}', n); } // words for Hindi and Marathi come from js/exam-hi.js and js/exam-mr.js, built from content/exam-lang.txt
  var T = { // English, Hindi, Marathi
    ph: ['Exam, topic, mock test or date', 'परीक्षा, विषय, मॉक टेस्ट या तारीख', 'परीक्षा, विषय, मॉक टेस्ट किंवा तारीख'], close: ['Close', 'बंद करें', 'बंद करा'], rec: ['You opened these last', 'आपने आख़िर में ये खोले थे', 'तुम्ही शेवटी हे उघडले होते'], goto_: ['Go to', 'यहाँ जाएँ', 'येथे जा'],
    none: ['Nothing found for “{}”. Try a shorter word, such as an exam name or a subject.', '“{}” के लिए कुछ नहीं मिला। छोटा शब्द लिखें, जैसे परीक्षा या विषय का नाम।', '“{}” साठी काही सापडले नाही. लहान शब्द लिहा, जसे परीक्षेचे किंवा विषयाचे नाव.'], ask: ['Ask Vina', 'वीणा से पूछें', 'वीणाला विचारा'],
    exam: ['Exam', 'परीक्षा', 'परीक्षा'], topic: ['Topic to practise', 'अभ्यास का विषय', 'सरावाचा विषय'], mock: ['Mock test', 'मॉक टेस्ट', 'मॉक टेस्ट'], notes: ['Notes and examples', 'नोट्स और उदाहरण', 'नोट्स आणि उदाहरणे'], page: ['Page', 'पृष्ठ', 'पान'] };
  function t(k) { return T[k][LI]; }
  function get(k, f) { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var IC = { go: '<path d="M9 5l7 7-7 7"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 1.8-2M4 12l1 1 1.8-2M4 18l1 1 1.8-2"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', book: '<path d="M12 6.4C9.8 4.9 6.8 4.6 3.5 5.2v13.2c3.3-.6 6.3-.3 8.5 1.2 2.2-1.5 5.2-1.8 8.5-1.2V5.2c-3.3-.6-6.3-.3-8.5 1.2zM12 6.4v13.2"/>', back: '<path d="M4 9h10a5.5 5.5 0 0 1 0 11H8M4 9l4-4M4 9l4 4"/>', cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', pen: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5-11 11z"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', news: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7 9h6M7 12h10M7 15h10"/>', play: '<path d="M8 5.5v13l10.5-6.5z"/>', tgt: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>', home: '<path d="M3.5 10.5 12 3.8l8.5 6.7M5.8 9v10.7h12.4V9"/>' };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || IC.go) + '</svg>'; }
  var GO = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true">' + IC.go + '</svg>';
  function two(n) { var m = /^(.*) \(([^()]+)\)$/.exec(n); return m ? [m[1], m[2]] : [n, '']; } // “GTET January 2027 (Goa Teacher Eligibility Test)”: the short name and the long one
  function row(href, icon, title, sub, end) { return '<li><a href="' + esc(href) + '">' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || GO) + '</a></li>'; }

  /* ---------- days, in Indian time ---------- */
  var ist = new Date(Date.now() + 5.5 * 36e5), NOW = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()), D1 = 864e5, MON = _('January February March April May June July August September October November December').split(' '), WD = _('Sunday Monday Tuesday Wednesday Thursday Friday Saturday').split(' ');
  function ms(s) { return Date.parse(s + 'T00:00:00Z'); }
  function left(s) { return Math.round((ms(s) - NOW) / D1); }
  function inDays(n) { return n === 0 ? _('today') : n === 1 ? _('tomorrow') : _('in {n} days', n); }
  function nice(s, wd) { var d = new Date(ms(s)); return (wd ? WD[d.getUTCDay()] + ', ' : '') + d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; }
  function next(x, kind) { // the first coming date: {k, t, d}
    var b = null; x.e.forEach(function (e) { if (kind && e[0] !== kind) return; var u = (e[2] || []).filter(function (d) { return ms(d) >= NOW; }); if (u.length && (!b || u[0] < b.d)) b = { k: e[0], t: e[1], d: u[0], more: e[2].length > 1 }; }); return b;
  }

  /* ---------- your exam ---------- */
  var P = get('vv2-prac', {}), mine = get('vv2-exam', null) || (P.plan && P.plan.x) || '';
  function choose(id, IX) {
    var x = IX.x.filter(function (z) { return z.i === id; })[0]; if (!x) return;
    put('vv2-exam', id); var p = get('vv2-prac', {}); if (x.p && (!p.plan || p.plan.x !== id)) { p.plan = { x: id, on: '', pa: '', m: p.plan ? p.plan.m : 40, log: p.plan ? p.plan.log : [] }; put('vv2-prac', p); } mine = id;
  }

  /* ---------- index: loaded once, when it is first needed ---------- */
  var IXP, IXD = {}; function index() { return IXP || (IXP = fetch('/data/exam-index.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return IXD = j; }).catch(function (e) { IXP = null; throw e; })); }

  /* ---------- recently opened ---------- */
  function remember() {
    var h = location.hash, app = $('#pr'), ttl, sub; if (/^#(vs=|daily|mist|smart)/.test(h) || document.body.dataset.norec) return;
    if (app) { var hd = $('#pr h2'); if (!/^#(topic|mock|plan|report|current)/.test(h) || !hd) return; ttl = hd.textContent; if (/^#plan/.test(h)) { var pn = $('#pr .pxn'); if (!pn) return; ttl = pn.textContent; } sub = /^#mock/.test(h) ? 'mock' : /^#topic/.test(h) ? 'topic' : 'page'; }
    else { var h1 = $('main h1'); if (!h1) return; ttl = h1.dataset.t || h1.textContent; sub = document.body.dataset.kind || 'page'; h = ''; }
    var u = location.pathname + h, l = get('vv2-recent', []).filter(function (z) { return z.u !== u; }); l.unshift({ u: u, t: ttl.trim().slice(0, 90), k: sub }); put('vv2-recent', l.slice(0, 8));
  }

  /* ---------- search ---------- */
  function norm(s) { return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); }
  function near(a, b) { // one letter wrong, missing, extra, or two swapped
    if (Math.abs(a.length - b.length) > 1) return false; var i = 0; while (i < a.length && a[i] === b[i]) i++; var x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  // words people add to an exam's name ("TG TET Paper 2 Social Telugu 2027"): left out only when the full words find nothing
  var FILL = ('paper papers exam exams examination test tests mock previous old question questions answer key syllabus date dates hall ticket admit card result notification free online practice study material notes model set shift january february march april may june july august september october november december first second level class classes subject '
    + 'social studies science maths mathematics english hindi marathi telugu tamil kannada malayalam bengali bangla urdu gujarati odia punjabi assamese konkani medium language पेपर परीक्षा मॉक टेस्ट प्रश्न सिलेबस हिंदी मराठी अंग्रेज़ी इंग्रजी गणित विज्ञान सामाजिक').split(' ').map(norm);
  function search(IX, q) {
    var w = norm(q).split(' ').filter(function (a) { return !/^(\d+|i{1,3}|iv)$/.test(a) && !FILL.some(function (z) { return z === a || (a.length > 4 && near(a, z)); }); }).join(' ');
    var r = find(IX, q); if (!w || w === norm(q)) return r;
    var l = find(IX, w), W = w.split(' '), top = l.filter(function (s) { return s[0] === 'exam' && W.every(function (a) { return s.h.indexOf(a) >= 0; }); }).slice(0, 3); // the exam itself first
    return top.concat((r.length ? r : l).filter(function (s) { return top.indexOf(s) < 0; })).slice(0, 14);
  }
  function find(IX, q) {
    var w = norm(q).split(' ').filter(Boolean); if (!w.length) return [];
    return IX.s.map(function (s) {
      if (!s.h) { s.h = norm(s.slice(1, 4).join(' ') + ' ' + s[5]).split(' '); s.t = norm(s[1 + LI] || s[1]); }
      var pt = 0; for (var i = 0; i < w.length; i++) { var a = w[i], b = 0; for (var j = 0; j < s.h.length; j++) { var z = s.h[j]; if (z === a) b = Math.max(b, 6); else if (z.indexOf(a) === 0) b = Math.max(b, 4); else if (a.length > 3 && z.indexOf(a) > 0) b = Math.max(b, 2); else if (a.length > 3 && near(a, z.length > a.length + 1 ? z.slice(0, a.length) : z)) b = Math.max(b, 1); } if (!b) return null; pt += b; }
      if (s.t.indexOf(w.join(' ')) === 0) pt += 6; if (s[0] === 'exam') pt += 1.5; return { s: s, p: pt / w.length };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p; }).slice(0, 14).map(function (z) { return z.s; });
  }

  /* ---------- "Request this exam": for an exam we do not have ----------
     One tap sends its name to our server; state, language and a note are optional. vv2-wish keeps on this phone what was asked, so nobody asks twice.
     "Tell me when it is ready" adds the word w-<key>-<language> to this phone's exam alerts (vv2-exams, the same list as js/exams.js). */
  /* ---------- notifications are off: no web page may turn them on, so show the exact taps for this phone, and finish by ourselves once they are on ---------- */
  var NW = {
    ask: ['Tap the button again and choose Allow.', 'बटन फिर दबाएँ और Allow (अनुमति दें) चुनें।', 'बटण पुन्हा दाबा आणि Allow (परवानगी द्या) निवडा.'],
    ttl: ['Turn on notifications in 3 taps', '3 टैप में सूचनाएँ चालू करें', '3 टॅपमध्ये सूचना सुरू करा'],
    site: [['Tap the small icon at the left of the web address, at the top.', 'Tap Permissions, then Notifications.', 'Turn the switch on.'], ['सबसे ऊपर, वेब पते के बाईं ओर बने छोटे निशान पर टैप करें।', 'Permissions (अनुमतियाँ), फिर Notifications (सूचनाएँ) पर टैप करें।', 'स्विच चालू करें।'], ['सर्वांत वर, वेब पत्त्याच्या डावीकडील लहान चिन्हावर टॅप करा.', 'Permissions (परवानग्या), मग Notifications (सूचना) वर टॅप करा.', 'स्विच सुरू करा.']],
    app: [['On your home screen, press and hold the Vidyavana icon.', 'Tap App info (or the “i” sign), then Notifications.', 'Turn the switch on.'], ['होम स्क्रीन पर विद्यावन के आइकन को दबाकर रखें।', 'App info (या “i” निशान), फिर Notifications (सूचनाएँ) पर टैप करें।', 'स्विच चालू करें।'], ['होम स्क्रीनवर विद्यावनचे आयकॉन दाबून ठेवा.', 'App info (किंवा “i” चिन्ह), मग Notifications (सूचना) वर टॅप करा.', 'स्विच सुरू करा.']],
    pc: [['Click the small icon at the left of the web address.', 'Find Notifications.', 'Turn the switch on.'], ['वेब पते के बाईं ओर बने छोटे निशान पर क्लिक करें।', 'Notifications (सूचनाएँ) ढूँढें।', 'स्विच चालू करें।'], ['वेब पत्त्याच्या डावीकडील लहान चिन्हावर क्लिक करा.', 'Notifications (सूचना) शोधा.', 'स्विच सुरू करा.']],
    end: ['Then come back to this page. We will finish it for you.', 'फिर इसी पेज पर लौट आएँ। बाक़ी हम कर देंगे।', 'मग याच पानावर परत या. उरलेले आम्ही करू.'],
    no: ['No such switch? Open your phone’s Settings, Apps, then your browser, and turn on Notifications there.', 'ऐसा स्विच नहीं दिखा? फ़ोन की Settings में Apps, फिर अपना ब्राउज़र खोलें और वहाँ Notifications चालू करें।', 'असा स्विच दिसत नाही? फोनच्या Settings मध्ये Apps, मग तुमचा ब्राउझर उघडा आणि तिथे Notifications सुरू करा.'] };
  var allowT = 0; window.VVAllow = function (el, retry) { // el: where the steps go; retry: called once when notifications are on
    var on = function () { return 'Notification' in window && Notification.permission === 'granted'; }, me = ++allowT, done = false, solo = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (Notification.permission === 'default') el.textContent = NW.ask[LI];
    else { var k = solo ? 'app' : window.matchMedia && matchMedia('(pointer: coarse)').matches ? 'site' : 'pc'; el.innerHTML = '<b>' + NW.ttl[LI] + '</b><ol class="xal">' + NW[k][LI].map(function (z) { return '<li>' + z + '</li>'; }).join('') + '</ol><span>' + NW.end[LI] + '</span>' + (k === 'pc' ? '' : '<br><small>' + NW.no[LI] + '</small>'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    var go = function () { if (done || me !== allowT || !on()) return; done = true; stop(); if (el.isConnected) retry(); }, stop = function () { document.removeEventListener('visibilitychange', go); removeEventListener('focus', go); };
    document.addEventListener('visibilitychange', go); addEventListener('focus', go);
    if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'notifications' }).then(function (p) { p.onchange = go; }).catch(function () {});
  };
  var SRV = 'https://vidya.vidyavana.workers.dev/', W3 = {
    no: ['We do not have “{}” yet', '“{}” अभी हमारे पास नहीं है', '“{}” अजून आमच्याकडे नाही'], none: ['None of these?', 'इनमें से कोई नहीं?', 'यांपैकी नाही?'], sub: ['Request it with one tap. We add the most requested exams first.', 'एक टैप में अनुरोध करें। जिनका अनुरोध सबसे ज़्यादा आता है, उन्हें हम पहले जोड़ते हैं।', 'एका टॅपमध्ये मागणी करा. ज्यांची मागणी सर्वांत जास्त, त्या परीक्षा आम्ही आधी जोडतो.'],
    btn: ['Request “{}”', '“{}” का अनुरोध करें', '“{}” ची मागणी करा'], more: ['Add details (optional)', 'और जानकारी दें (वैकल्पिक)', 'आणखी माहिती द्या (ऐच्छिक)'], st: ['State', 'राज्य', 'राज्य'], lg: ['Language you want to study in', 'किस भाषा में पढ़ना चाहते हैं', 'कोणत्या भाषेत अभ्यास करायचा आहे'], any: ['Not chosen', 'नहीं चुना', 'निवडले नाही'], nt: ['Anything else', 'कुछ और', 'आणखी काही'], nph: ['Post, class, subject or exam date', 'पद, कक्षा, विषय या परीक्षा की तारीख', 'पद, इयत्ता, विषय किंवा परीक्षेची तारीख'], priv: ['Please do not write your name or phone number.', 'कृपया अपना नाम या फ़ोन नंबर न लिखें।', 'कृपया तुमचे नाव किंवा फोन नंबर लिहू नका.'],
    wait: ['Sending…', 'भेज रहे हैं…', 'पाठवत आहे…'], ok: ['Request sent: {}', 'अनुरोध भेजा गया: {}', 'मागणी पाठवली: {}'], ok2: ['Thank you. We add the most requested exams first.', 'धन्यवाद। जिनका अनुरोध सबसे ज़्यादा आता है, उन्हें हम पहले जोड़ते हैं।', 'धन्यवाद. ज्यांची मागणी सर्वांत जास्त, त्या परीक्षा आम्ही आधी जोडतो.'],
    bell: ['Tell me when it is ready', 'तैयार होने पर मुझे बताएँ', 'तयार झाल्यावर मला कळवा'], on: ['Your phone will get an alert when it is ready.', 'तैयार होने पर आपके फ़ोन पर सूचना आएगी।', 'तयार झाल्यावर तुमच्या फोनवर सूचना येईल.'], off: ['Turn the alert off', 'सूचना बंद करें', 'सूचना बंद करा'], ios: ['On iPhone, alerts work after you add Vidyavana to your Home Screen.', 'iPhone पर सूचना तब आती है जब आप विद्यावन को होम स्क्रीन पर जोड़ लें।', 'iPhone वर सूचना मिळण्यासाठी विद्यावन होम स्क्रीनवर जोडा.'], here: ['Or just come back here. When it is added, we show it at the top of the exam pages.', 'या बस यहाँ लौट आएँ। जुड़ते ही हम उसे परीक्षा के पेजों पर सबसे ऊपर दिखाएँगे।', 'किंवा फक्त इथे परत या. ती जोडली की आम्ही ती परीक्षेच्या पानांवर सर्वांत वर दाखवू.'], here1: ['When you come back here, we show it at the top of the exam pages as soon as it is added.', 'जब आप यहाँ लौटेंगे, जुड़ते ही हम उसे परीक्षा के पेजों पर सबसे ऊपर दिखाएँगे।', 'तुम्ही इथे परत याल तेव्हा, ती जोडली की आम्ही ती परीक्षेच्या पानांवर सर्वांत वर दाखवू.'], new_: ['{} is here now. You asked for it.', '{} अब यहाँ है। आपने इसका अनुरोध किया था।', '{} आता इथे आहे. तुम्ही तिची मागणी केली होती.'],
    have: ['Good news, it is here now.', 'अच्छी ख़बर, यह परीक्षा अब यहाँ है।', 'आनंदाची बातमी, ही परीक्षा आता इथे आहे.'], open: ['Open it', 'खोलें', 'उघडा'], bad: ['Write only the exam’s name, such as NID or Coast Guard.', 'केवल परीक्षा का नाम लिखें, जैसे NID या Coast Guard।', 'फक्त परीक्षेचे नाव लिहा, जसे NID किंवा Coast Guard.'], many: ['That is enough requests for today. Please come back tomorrow.', 'आज के लिए इतने अनुरोध काफ़ी हैं। कृपया कल फिर आएँ।', 'आजसाठी इतक्या मागण्या पुरेशा आहेत. कृपया उद्या पुन्हा या.'], net: ['Could not send. Check your connection and tap again.', 'भेज नहीं पाए। अपना कनेक्शन देखें और फिर टैप करें।', 'पाठवता आले नाही. तुमचे कनेक्शन तपासा आणि पुन्हा टॅप करा.'],
    mean: ['Did you mean one of these?', 'क्या आप इनमें से कोई खोज रहे थे?', 'तुम्ही यांपैकी काही शोधत होता का?'], got: ['We already have these', 'ये हमारे पास पहले से हैं', 'या आमच्याकडे आधीच आहेत'], miss: ['Exam not here? Request it', 'परीक्षा यहाँ नहीं है? अनुरोध करें', 'परीक्षा इथे नाही? मागणी करा'], ttl: ['Which exam do you need?', 'आपको कौन-सी परीक्षा चाहिए?', 'तुम्हाला कोणती परीक्षा हवी आहे?'], tph: ['Name of the exam', 'परीक्षा का नाम', 'परीक्षेचे नाव'], help: ['Write the name of any exam in India. We will show you if we already have it.', 'भारत की किसी भी परीक्षा का नाम लिखें। अगर वह हमारे पास है, तो हम दिखा देंगे।', 'भारतातील कोणत्याही परीक्षेचे नाव लिहा. ती आमच्याकडे असेल तर आम्ही दाखवू.'] };
  function w3(k, q) { return W3[k][LI].replace('{}', function () { return esc(q); }); }
  function wkey(q) { return norm(q).replace(/(^| )(exams?|examinations?|tests?|entrance|20\d\d|परीक्षा|एग्ज़ाम|एग्जाम)(?= |$)/g, ' ').replace(/ /g, ''); }
  function wday() { return new Date(NOW).toISOString().slice(0, 10); }
  function exOnly(IX) { return { s: IX.s.filter(function (s) { return s[0] === 'exam'; }) }; }
  function exAdd(s) { return s[4].split('/')[2]; }
  function dice(a, b) { if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0; var m = {}, i, n = 0; for (i = 0; i < a.length - 1; i++) { var g = a.substr(i, 2); m[g] = (m[g] || 0) + 1; } for (i = 0; i < b.length - 1; i++) { var h = b.substr(i, 2); if (m[h] > 0) { m[h]--; n++; } } return 2 * n / (a.length + b.length - 2); }
  function alike(IX, q) { // exams with nearly the same name, for a spelling mistake
    var k = wkey(q); if (k.length < 3) return [];
    return exOnly(IX).s.map(function (s) { var id = exAdd(s), nm = wkey(two(s[1])[0]); return { s: s, p: Math.max(dice(k, nm), dice(k, id.replace(/-/g, ''))) }; }).filter(function (z) { return z.p >= .62; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 3).map(function (z) { return z.s; });
  }
  function exRows(l, pick) { return '<ul class="xr">' + l.map(function (s) { return pick ? '<li><button type="button" data-ex="' + exAdd(s) + '">' + ic('cal') + '<span><b>' + esc(s[1]) + '</b></span>' + GO + '</button></li>' : row(url(s[4]), 'cal', esc(s[1]), ''); }).join('') + '</ul>'; }
  function askIn(q, had) { // the inside of one request card
    var w = get('vv2-wish', {})[wkey(q)], push = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, hs = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone, ap = /iPhone|iPad|iPod/.test(navigator.userAgent) && !hs, h;
    if (w && w.have) return '<h2>' + w3('have') + '</h2><a class="btn gd" href="' + EXB + esc(w.have) + '/">' + w3('open') + '</a>';
    if (w) {
      h = '<h2 tabindex="-1">' + w3('ok', w.q) + '</h2><p>' + (w.bell ? w3('on') : w3('ok2')) + '</p>';
      if (ap) h += '<p class="note">' + w3('ios') + '</p>'; else if (push) h += '<button type="button" class="btn' + (w.bell ? ' ghost' : ' gd') + '" data-bell>' + w3(w.bell ? 'off' : 'bell') + '</button>';
      return h + '<div class="note xmsg" role="status"></div>' + (w.bell ? '' : '<p class="note">' + w3(push && !ap ? 'here' : 'here1') + '</p>');
    }
    var UT = { 'Puducherry': ['Puducherry', 'पुदुच्चेरी', 'पुदुच्चेरी'], 'Ladakh': ['Ladakh', 'लद्दाख़', 'लडाख'], 'Chandigarh': ['Chandigarh', 'चंडीगढ़', 'चंदीगड'], 'Andaman and Nicobar Islands': ['Andaman and Nicobar Islands', 'अंडमान और निकोबार', 'अंदमान आणि निकोबार'], 'Lakshadweep': ['Lakshadweep', 'लक्षद्वीप', 'लक्षद्वीप'], 'Dadra and Nagar Haveli and Daman and Diu': ['Dadra and Nagar Haveli and Daman and Diu', 'दादरा और नगर हवेली और दमन और दीव', 'दादरा आणि नगर हवेली आणि दमण आणि दीव'] }, dn = null;
    try { dn = new Intl.DisplayNames([LI ? LANG : 'en'], { type: 'language' }); } catch (e) {}
    var st = Object.keys(IXD.st || {}).concat(Object.keys(UT)).sort(), LN = { en: 'English', hi: 'Hindi', mr: 'Marathi', as: 'Assamese', bn: 'Bengali', gu: 'Gujarati', kn: 'Kannada', kok: 'Konkani', ml: 'Malayalam', mni: 'Manipuri', ne: 'Nepali', or: 'Odia', pa: 'Punjabi', ta: 'Tamil', te: 'Telugu', ur: 'Urdu' }, opt = function (v, n) { return '<option value="' + v + '">' + esc(n) + '</option>'; };
    return '<h2>' + (had ? w3('none') : w3('no', q)) + '</h2><p>' + w3('sub') + '</p><details><summary>' + w3('more') + '</summary><label>' + w3('st') + '<select data-w="st">' + opt('', W3.any[LI]) + st.map(function (n) { return opt(n, UT[n] ? UT[n][LI] : _(n)); }).join('') + '</select></label><label>' + w3('lg') + '<select data-w="l">' + opt('', W3.any[LI]) + Object.keys(LN).map(function (c) { return opt(c, dn ? dn.of(c) : LN[c]); }).join('') + '</select></label><label>' + w3('nt') + '<input data-w="note" maxlength="160" autocomplete="off" placeholder="' + w3('nph') + '"></label><p class="note">' + w3('priv') + '</p></details><button type="button" class="btn gd" data-wish>' + w3('btn', q) + '</button><p class="note xmsg" role="status"></p>';
  }
  function askBox(q, had) { return '<div class="xask" data-q="' + esc(q) + '">' + askIn(q, had) + '</div>'; }
  function okName(q) { return q.length <= 60 && wkey(q).length > 1 && /\p{L}\p{M}*\p{L}/u.test(wkey(q)) && !/@|https?:|www\./i.test(q) && !/\d{5}/.test(q.replace(/[\s-]/g, '')); }
  function notFound(IX, q, pick) { var l = alike(IX, q); return (l.length ? '<h2 class="xh2">' + w3('mean') + '</h2>' + exRows(l, pick) : '') + askBox(q, l.length); } // no result at all
  function missRow(q) { return '<p class="xmiss"><button type="button" data-askn="' + esc(q) + '">' + w3('miss') + '</button></p>'; } // results, but perhaps not the right one
  function b64k(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function post(p, o) { return fetch(SRV + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); }
  async function bell(word, on) { // the same steps as js/exams.js
    var l = get('vv2-exams', []).filter(function (z) { return z !== word; }), pr = get('vv2-push', {}); if (on) { l.push(word); if (l.length > 20) l.shift(); }
    if (!navigator.serviceWorker.controller) { try { await navigator.serviceWorker.register('/sw.js'); } catch (e) {} }
    if (on && Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') throw new Error('perm');
    var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (on && !sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64k((await (await fetch(SRV + 'push/key')).json()).key) });
    if (sub && !(await post('push/sub', { endpoint: sub.endpoint, vrat: !!pr.vrat, riddle: !!pr.riddle, fest: !!pr.fest, exams: l })).ok) throw new Error('save');
    put('vv2-exams', l);
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-wish],[data-bell],[data-askn]'); if (!b) return; if (b.dataset.askn !== undefined) { openAsk(b.dataset.askn); return; }
    var box = b.closest('.xask'), q = box.dataset.q, k = wkey(q), say = $('.xmsg', box), all = get('vv2-wish', {}), v = {};
    if (b.hasAttribute('data-bell')) {
      var on = !all[k].bell; b.disabled = true;
      try { await bell('w-' + all[k].k + '-' + (LI ? LANG[0] : 'e'), on); all[k].bell = on ? 1 : 0; put('vv2-wish', all); if (on) post('wish', { q: q, bell: 1 }).catch(function () {}); box.innerHTML = askIn(q); } catch (x) { b.disabled = false; if (x && x.message === 'perm') window.VVAllow(say, function () { if (b.isConnected) b.click(); }); else say.textContent = W3.net[LI]; } return;
    }
    if (!okName(q)) { say.textContent = W3.bad[LI]; return; }
    if (Object.keys(all).filter(function (z) { return all[z].at === wday(); }).length >= 5) { say.textContent = W3.many[LI]; return; }
    $$('[data-w]', box).forEach(function (i) { if (i.value.trim()) v[i.dataset.w] = i.value.trim(); }); b.disabled = true; say.textContent = W3.wait[LI];
    try { var r = await post('wish', Object.assign({ q: q }, v)), j = await r.json(); if (!r.ok) { b.disabled = false; say.textContent = W3[j.error === 'name' ? 'bad' : j.error === 'many' ? 'many' : 'net'][LI]; return; }
      all = get('vv2-wish', {}); all[k] = { q: q, k: j.k, at: wday() }; if (j.have) all[k].have = j.have; put('vv2-wish', all); box.innerHTML = askIn(q); var hh = $('h2', box); if (hh.tabIndex === -1) hh.focus({ preventScroll: true }); } catch (x) { b.disabled = false; say.textContent = W3.net[LI]; }
  });
  var adl; function openAsk(q0) {
    if (dlg && dlg.open) dlg.close();
    if (!adl) {
      adl = document.createElement('dialog'); adl.className = 'xd'; adl.setAttribute('aria-label', W3.ttl[LI]);
      adl.innerHTML = '<form><b class="xdt">' + w3('ttl') + '</b><button type="button" class="cl">' + t('close') + '</button></form><div class="res"><label class="xf">' + ic('pen') + '<input type="text" enterkeyhint="done" autocomplete="off" spellcheck="false" maxlength="60" placeholder="' + w3('tph') + '" aria-label="' + w3('tph') + '"></label><div class="xout" aria-live="polite"></div></div>'; document.body.appendChild(adl);
      var inp = $('input', adl), out = $('.xout', adl);
      adl._p = function () { var q = inp.value.trim(); if (wkey(q).length < 2) { out.innerHTML = '<p>' + w3('help') + '</p>'; return; } index().then(function (IX) { if (inp.value.trim() !== q) return; var l = search(exOnly(IX), q).slice(0, 4); if (!l.length) l = alike(IX, q); out.innerHTML = (l.length ? '<h2>' + w3('got') + '</h2>' + exRows(l) : '') + askBox(q, l.length); }).catch(function () { out.innerHTML = askBox(q); }); };
      inp.addEventListener('input', adl._p); $('form', adl).addEventListener('submit', function (e) { e.preventDefault(); }); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } }); $('.cl', adl).onclick = function () { adl.close(); }; adl.addEventListener('click', function (e) { if (e.target === adl) adl.close(); });
    }
    $('input', adl).value = (q0 || '').slice(0, 60); adl._p(); adl.showModal(); if (!q0) $('input', adl).focus();
  }

  var ICK = { exam: 'cal', topic: 'pen', mock: 'clock', notes: 'book', page: 'go' }, dlg;
  function url(u) { if (!LI) return u; if (/^\/exams\//.test(u)) return u.replace('/exams/', EXB); var m = /^\/practice\/([^#/]+)\//.exec(u); return m && LI === 2 && (IXD.nm || []).indexOf(m[1]) >= 0 ? u : u.replace('/practice/', PRAC); }
  function openSearch() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'xd'; dlg.setAttribute('aria-label', t('ph'));
      dlg.innerHTML = '<form><label class="xf">' + ic('find') + '<input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="' + t('ph') + '" aria-label="' + t('ph') + '"></label><button type="button" class="cl">' + t('close') + '</button></form><div class="res" aria-live="polite"></div>'; document.body.appendChild(dlg);
      var inp = $('input', dlg), res = $('.res', dlg), at = -1;
      var paint = function () {
        at = -1; var q = inp.value.trim();
        if (!q) { var l = get('vv2-recent', []); res.innerHTML = (l.length ? '<h2>' + t('rec') + '</h2><ul class="xr">' + l.map(function (z) { return row(z.u, ICK[z.k] || 'go', esc(z.t), t(T[z.k] ? z.k : 'page')); }).join('') + '</ul>' : '') + '<h2>' + t('goto_') + '</h2><ul class="xr" id="xgo"></ul>'; index().then(function (IX) { var g = $('#xgo', res); if (g) g.innerHTML = IX.s.filter(function (s) { return s[6]; }).map(function (s) { return row(url(s[4]), s[6], esc(s[1 + LI] || s[1])); }).join(''); }).catch(function () {}); return; }
        index().then(function (IX) { if (inp.value.trim() !== q) return; var l = search(IX, q); res.innerHTML = l.length ? '<ul class="xr">' + l.map(function (s) { return row(url(s[4]), ICK[s[0]], esc(s[1 + LI] || s[1]), t(s[0])); }).join('') + '</ul>' + (wkey(q).length > 1 ? missRow(q) : '') : (okName(q) ? notFound(IX, q) : '<p class="none">' + esc(t('none')).replace('{}', function () { return esc(q); }) + '</p>') + '<p class="xmiss"><a href="/vina-ai/">' + t('ask') + '</a></p>'; }).catch(function () { res.innerHTML = '<p class="none">' + _('Search needs internet the first time. Check your connection and try again.') + '</p>'; });
      };
      inp.addEventListener('input', paint); $('.cl', dlg).onclick = function () { dlg.close(); }; dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); var a = e.target.closest && e.target.closest('a'); if (a && a.pathname === location.pathname) dlg.close(); });
      dlg.addEventListener('keydown', function (e) { var A = $$('.xr a', res); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!A.length) return; at = (at + (e.key === 'ArrowDown' ? 1 : -1) + A.length) % A.length; A.forEach(function (a, i) { a.setAttribute('aria-selected', i === at); }); A[at].scrollIntoView({ block: 'nearest' }); } });
      $('form', dlg).addEventListener('submit', function (e) { e.preventDefault(); var A = $$('.xr a', res), a = A[Math.max(0, at)]; if (a && inp.value.trim()) a.click(); });
      dlg._p = paint;
    }
    $('input', dlg).value = ''; dlg._p(); dlg.showModal(); $('input', dlg).focus();
  }
  $$('[data-search]').forEach(function (b) { b.onclick = openSearch; });
  var FH = function () { var m = /^#find(?:=(.*))?$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname); openSearch(); if (m[1]) { var i = $('input', dlg); try { i.value = decodeURIComponent(m[1]); } catch (e) {} i.dispatchEvent(new Event('input')); } }; var AH = function () { if (location.hash !== '#request') return; history.replaceState(null, '', location.pathname); openAsk(''); }; FH(); AH(); addEventListener('hashchange', AH); addEventListener('hashchange', FH); // the home page sends a typed exam name here
  document.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !(dlg && dlg.open)) { e.preventDefault(); openSearch(); } });

  /* ---------- an exam this phone asked for is here now: say so on top of the exam pages, with or without notifications ---------- */
  (function () {
    var W = get('vv2-wish', {}), K = Object.keys(W).filter(function (k) { return !W[k].seen; }), m = $('main'); if (!K.length || !m) return;
    fetch('/data/exams.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (X) {
      var by = {}; X.forEach(function (x) { [x.id, x.n, two(x.n)[0]].concat(x.a || []).forEach(function (n) { by[wkey(n)] = x; }); });
      K.forEach(function (k) { var x = by[k] || X.filter(function (z) { return z.id === W[k].have; })[0]; if (!x) return; var d = document.createElement('div'); d.className = 'xask xnew'; d.innerHTML = '<h2>' + w3('new_', two(x.n)[0]) + '</h2><a class="btn gd" href="' + EXB + esc(x.id) + '/">' + w3('open') + '</a> <button type="button" class="btn ghost">' + t('close') + '</button>';
        var fin = function () { var w = get('vv2-wish', {}); if (w[k]) { w[k].seen = 1; w[k].have = x.id; put('vv2-wish', w); } }; $('a', d).onclick = fin; $('button', d).onclick = function () { fin(); d.remove(); }; m.insertBefore(d, m.firstChild); });
    }).catch(function () {});
  })();

  /* ---------- which button of the bar is on ---------- */
  function bar() { var on = document.body.dataset.tab || '', me = $('[data-make]'); if (me && me.dataset.make === mine) on = 'my'; if (on === 'practice' && location.hash === '#report') on = 'report'; if (on === 'practice' && /^#plan/.test(location.hash)) on = 'my'; if (on === 'practice' && location.hash === '#save') on = 'acct'; var sv = !!(get('vv2-sv', {}) || {}).u; $$('[data-bar=acct]').forEach(function (a) { a.classList.toggle('in', sv); if (sv) a.setAttribute('aria-label', a.textContent + ', ' + _('signed in')); else a.removeAttribute('aria-label'); }); $$('[data-bar]').forEach(function (a) { if (a.dataset.bar === on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  bar(); addEventListener('vv-acct', bar); addEventListener('hashchange', function () { bar(); setTimeout(remember, 500); }); setTimeout(remember, 1500);

  /* ---------- the hall ticket ---------- */
  function ticket(x) {
    var pl = P.plan && P.plan.x === x.i ? P.plan : {}, pa = x.pp && (x.pp.indexOf(pl.pa) >= 0 ? pl.pa : x.pp[0]), ex = next(x, 'exam'), nx = next(x), day = x.pd && ms(x.pd[pa]) >= NOW ? x.pd[pa] : pl.on && ms(pl.on) >= NOW ? pl.on : ex && ex.d, n = day ? left(day) : null;
    var PN = { '1': _('Paper 1'), '2m': _('Paper 2') + '<br>' + _('Maths, Science'), '2s': _('Paper 2') + '<br>' + _('Social Studies'), jm: _('Mathematics'), jp: _('Physics'), jc: _('Chemistry') }, own = x.pp && x.pp.indexOf(pl.pa) >= 0, nm = two(x.n), h = '<div class="tk"><p class="tkn">' + esc(nm[0]) + '</p>' + (nm[1] ? '<p class="tkf">' + esc(_(nm[1])) + '</p>' : '') + (x.pp && x.pp.length > 1 ? '<p class="tkq" id="tkq">' + (own ? _('Your paper') : _('Which paper is yours?')) + '</p><div class="tkc" role="group" aria-labelledby="tkq">' + x.pp.map(function (z) { return '<button type="button" data-paper="' + z + '" aria-pressed="' + (own && z === pa) + '">' + PN[z] + '</button>'; }).join('') + '</div>' : x.s ? '<p class="tkp">' + esc(_(x.s)) + '</p>' : '') + '<button type="button" class="chg" data-chg>' + _('Change') + '</button>';
    h += '<div class="big">' + (n === null ? '<b class="wd">' + _('Date not<br>announced yet') + '</b>' : n === 0 ? '<b class="wd">' + _('Your exam<br>is today') + '</b><span>' + _('Good luck. Read each question twice.') + '</span>' : '<b>' + n + '</b><span>' + (n === 1 ? _('day left') : _('days left')) + '<small>' + nice(day, 1) + '</small></span>') + '</div>';
    if (nx && nx.k !== 'exam') h += '<p class="xnext">' + esc(_(nx.t)) + ': <b>' + nice(nx.d) + '</b> <span class="xin">' + inDays(left(nx.d)) + '</span></p>';
    return h + '</div>';
  }
  function strip(x) { // OMR strip: seven days back, then every day to the exam
    var pl = P.plan && P.plan.x === x.i ? P.plan : {}, pa = x.pp && (x.pp.indexOf(pl.pa) >= 0 ? pl.pa : x.pp[0]), ex = next(x, 'exam'), day = x.pd && ms(x.pd[pa]) >= NOW ? x.pd[pa] : pl.on && ms(pl.on) >= NOW ? pl.on : ex && ex.d, n = day ? left(day) : null, h = '';
    if (n) { // OMR strip: seven days back, then every day to the exam
      var tdy = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / D1), log = pl.log || [], back = log.some(function (z) { return z < tdy; }) ? 7 : 0, show = Math.min(n, 48), l = ''; for (var i = -back; i <= show; i++) { var done = log.indexOf(tdy + i) >= 0, last = i === n, dd = new Date(NOW + i * D1).getUTCDate(); l += '<li class="' + (last ? 'e' : i < 0 ? 'p' : i === 0 ? 't' : '') + (done ? ' f' : '') + '">' + (done ? '' : dd) + '</li>'; }
      h = '<div class="tk tkd"><ol class="omr" aria-hidden="true">' + l + '</ol><p class="cap">' + (n > show ? _('Each circle is a day. {n} more days follow.', n - show) : _('Each circle is a day, up to your exam.')) + ' ' + (x.p ? _('Finish today’s list to <b>fill today’s circle</b>.') : '') + '</p></div>';
    }
    return h;
  }
  function mocks(l) { // the mock tests of one exam, first thing on the page; the last score, or an unfinished test, is shown on the row
    return '<section class="mkb"><h2>' + _('Mock tests') + '</h2><ul>' + l.map(function (m) { return '<li><a href="' + PRAC + '#mock=' + m[0] + '" data-mk="' + m[0] + '"><span><b>' + esc(_(m[1])) + '</b><small>' + esc(_(m[2])) + '</small></span><em>' + _('Start') + '</em></a>' + ntl(m[0], m[3]) + '</li>'; }).join('') + '</ul></section>';
  }
  function ntl(k, n) { if (!(n > 1)) return ''; var h = ''; for (var i = 1; i <= n; i++) h += '<a href="' + PRAC + '#mock=' + k + '.' + i + '" data-nt="' + k + '.' + i + '" aria-label="' + esc(_('Test {n}', i)) + '">' + i + '</a>'; return '<p class="ntl"><i>' + _('Tests') + '</i>' + h + '</p>'; } // Test 1, 2, 3 ... under the name of the mock
  function marks(r) { var p = get('vv2-prac', {}); $$('[data-mk]', r).forEach(function (a) { var k = a.dataset.mk, z = (p.mocks || []).filter(function (m) { return m.k === k && !m.pr; }).slice(-1)[0]; if (p.open && p.open.k === k) { a.href = PRAC + '#resume'; $('em', a).textContent = _('Continue'); $('small', a).textContent = _('{n} minutes left', Math.floor(p.open.left / 60)); } else if (z) { $('em', a).textContent = _('Try again'); $('small', a).textContent = _('Last time: {n}', String(z.s).replace('-', '−') + ' / ' + z.max); } }); // numbered tests: done ones get a tick and the best marks, the button starts the first one left
    var T = p.nt || {}; $$('.ntl', r).forEach(function (w) { var l = $$('[data-nt]', w), m = $('[data-mk]', w.parentNode), go = null; l.forEach(function (a) { var z = T[a.dataset.nt]; if (z) { a.classList.add('ok'); a.innerHTML = a.textContent + '<small>' + Math.round(z[0] / z[1] * 100) + '%</small>'; } else if (!go) go = a; }); if (go && m && m.getAttribute('href').indexOf('#resume') < 0) { m.href = go.href; go.classList.add('nx'); $('em', m).textContent = _('Start'); } }); }
  marks(document);
  function dates(l) { return '<ul class="xr">' + l.map(function (z) { var d = new Date(ms(z.n.d)), n = left(z.n.d); return '<li><a href="' + EXB + z.x.i + '/"><span class="dt">' + d.getUTCDate() + '<small>' + (LI ? MON[d.getUTCMonth()] : MON[d.getUTCMonth()].slice(0, 3)) + '</small></span><span><b>' + esc(two(z.x.n)[0]) + '</b><small>' + (two(z.x.n)[1] ? esc(_(two(z.x.n)[1])) + '<br>' : '') + esc(_(z.n.t)) + (z.x.v ? '' : ', ' + _('please confirm')) + '</small></span><span class="lf' + (n < 8 ? ' soon' : '') + '">' + (n === 0 ? _('today') : n === 1 ? _('tomorrow') : _('{n} days', n)) + '</span></a></li>'; }).join('') + '</ul>'; }
  function soon(IX, k, m) { return IX.x.map(function (x) { return { x: x, n: next(x, k) }; }).filter(function (z) { return z.n; }).sort(function (a, b) { return a.n.d < b.n.d ? -1 : 1; }).slice(0, m); }

  /* ---------- exam home ---------- */
  var home = $('#xhome');
  function paintHome(IX) {
    P = get('vv2-prac', {}); var x = IX.x.filter(function (z) { return z.i === mine; })[0]; document.documentElement.classList.toggle('has-exam', !!x);
    $('#xsoon').innerHTML = dates(soon(IX, 'apply', 5)); if (!x) return;
    var tdy = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / D1), y = P.plan && P.plan.x === x.i && P.plan.day, h = '', due = Object.keys(P.mis || {}).filter(function (i) { return P.mis[i].due <= tdy; }).length;
    h += '<div>' + ticket(x) + '</div><div>';
    if ((x.k || []).length) { var mi = x.pp && P.plan && P.plan.x === x.i ? x.pp.indexOf(P.plan.pa) : -1; h += mocks(mi > 0 ? [x.k[mi]].concat(x.k.filter(function (m, i) { return i !== mi; })) : x.k); } // the student's own paper comes first, the others stay in sight
    if (P.open && !(x.k || []).some(function (m) { return m[0] === P.open.k; })) h += '<h2>' + _('Pick up where you stopped') + '</h2><ul class="xr">' + row(PRAC + '#resume', 'play', _('Mock test in progress'), _('{n} minutes left', Math.floor(P.open.left / 60))) + '</ul>';
    if (x.p) {
      h += '<h2>' + _('Today') + '</h2><ul class="xr">'; var ok = y && y.d === tdy && y.l.length ? y.l.filter(function (z) { return z.ok; }).length : -1;
      h += ok < 0 ? row(PRAC + '#plan=' + x.i, 'list', _('Today’s list'), _('A short list made for today, from your weak topics')) : row(PRAC + '#plan=' + x.i, 'list', ok === y.l.length ? _('Today’s list is done') : _('Today’s list'), y.l.map(function (z) { return esc(z.k === 'mock' ? _('Full mock test') : z.k === 'mist' ? _('My mistakes') : _(IX.t[z.k] || z.k)); }).join(', '), '<span class="pg">' + ok + '/' + y.l.length + '</span>');
      if (due) h += row(PRAC + '#mist', 'back', _('My mistakes'), _('{n} ready to try again', due));
      h += '</ul>';
    } else h += '<h2>' + _('Today') + '</h2><p>' + _('We do not have practice in this exam’s own subjects yet. Its dates and pattern are here, and these help with most exams.') + '</p><ul class="xr">' + row(PRAC + '#daily', 'list', _('Today’s 10'), _('Ten mixed questions, about 8 minutes')) + '</ul>';
    h += strip(x) + '<h2>' + _('For this exam') + '</h2><ul class="xr">' + row(EXB + x.i + '/#practise', 'book', x.p ? _('Topics and notes') : _('Practice'), '') + row(EXB + x.i + '/#dates', 'cal', _('Dates, pattern and reminders'), '') + row(PRAC + '#report', 'chart', _('My report'), _('Strong and weak topics, mock scores')) + '</ul></div>';
    home.innerHTML = h; marks(home); $$('[data-paper]', home).forEach(function (b) { b.onclick = function () { var p = get('vv2-prac', {}), v = b.dataset.paper; if (!p.plan || p.plan.x !== x.i) p.plan = { x: x.i, on: '', pa: '', m: 40, log: [] }; p.plan.pa = v; p.plan.day = null; put('vv2-prac', p); paintHome(IX); var z = $('[data-paper="' + v + '"]', home); if (z) z.focus({ preventScroll: true }); }; }); $('[data-chg]', home).onclick = function () { document.documentElement.classList.remove('has-exam'); scrollTo(0, 0); var i = $('#xpick'); if (i) i.focus({ preventScroll: true }); };
  }
  function pickList(IX, q) { var w = norm(q), l = search({ s: IX.s.filter(function (s) { return s[0] === 'exam'; }) }, q); return l.length ? '<ul class="xr">' + l.map(function (s) { return '<li><button type="button" data-ex="' + s[4].split('/')[2] + '">' + ic('cal') + '<span><b>' + esc(s[1]) + '</b></span>' + GO + '</button></li>'; }).join('') + '</ul>' + missRow(q) : w ? notFound(IX, q, 1) : ''; }
  if (home) index().then(function (IX) {
    paintHome(IX); addEventListener('pageshow', function (e) { if (e.persisted) paintHome(IX); });
    var inp = $('#xpick'), out = $('#xpickres'); inp.addEventListener('input', function () { out.innerHTML = pickList(IX, inp.value); $('.fams').hidden = !!inp.value.trim(); });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-ex]'); if (!b) return; e.preventDefault(); choose(b.dataset.ex, IX); if (SW) setTimeout(auto, 1500); inp.value = ''; out.innerHTML = ''; $('.fams').hidden = false; paintHome(IX); scrollTo(0, 0); });
  }).catch(function () { document.documentElement.classList.remove('has-exam'); });

  /* ---------- all exams, by month ---------- */
  var all = $('#xall');
  if (all) index().then(function (IX) {
    // first, the exams of the visitor's own state: the state they chose, or a guess that they can correct (vv2-st, shared with js/home.js; the guess comes from /place)
    var sb = $('#xst'), SC = IX.st || {}, same = { TS: 'TG', OR: 'OD', CT: 'CG', UT: 'UK', UA: 'UK' }, sel = document.createElement('select'), day = new Date(NOW).toISOString().slice(0, 10), Q0 = get('vv2-st', null);
    sel.innerHTML = '<option value="">' + _('Choose') + '</option>' + Object.keys(SC).sort().map(function (n) { return '<option value="' + SC[n] + '">' + esc(_(n)) + '</option>'; }).join('') + '<option value="-">' + _('Another state') + '</option>'; sel.id = 'xsel';
    sb.innerHTML = '<div class="sth"><h2></h2><label>' + _('Your state') + ' </label></div><div class="stl"></div>'; $('label', sb).appendChild(sel);
    function mineSt(c) {
      c = same[c] || c || ''; var n = Object.keys(SC).filter(function (k) { return SC[k] === c; })[0], l = IX.x.filter(function (x) { return n && x.s === n; }).map(function (x) { return { x: x, n: next(x) }; }), A = l.filter(function (z) { return z.n; }).sort(function (a, b) { return a.n.d < b.n.d ? -1 : 1; }), B = l.filter(function (z) { return !z.n; });
      sel.value = n ? c : c ? '-' : ''; $('h2', sb).textContent = n ? _('Exams in {n}', _(n)) : ''; $('h2', sb).hidden = !n; $('.stl', sb).innerHTML = (A.length ? dates(A) : '') + (B.length ? plain(B) : '');
    }
    function keepSt(o) { Q0 = o; put('vv2-st', o); mineSt(o.s); }
    function plain(l) { return '<ul class="xr">' + l.map(function (z) { var e = z.x.e.filter(function (e) { return e[3]; })[0]; return row(EXB + z.x.i + '/', 'cal', esc(two(z.x.n)[0]), (two(z.x.n)[1] ? esc(_(two(z.x.n)[1])) + '<br>' : '') + (e ? _('Expected in {n}', MON[+e[3].slice(5, 7) - 1] + ' ' + e[3].slice(0, 4)) : _('Date not announced yet'))); }).join('') + '</ul>'; }
    sel.onchange = function () { keepSt({ s: sel.value, me: 1 }); }; mineSt(Q0 && Q0.s);
    if (!Q0 || !Q0.me && Q0.d !== day) fetch('/place', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : 0; }).then(function (o) { if (o && !(Q0 && Q0.me)) keepSt({ s: o.s, d: day }); }).catch(function () {});
    var cat = '', OV = _('Over for this cycle'), q = $('#xq'), draw = function () {
      var ids = q.value.trim() ? search({ s: IX.s.filter(function (s) { return s[0] === 'exam'; }) }, q.value).map(function (s) { return s[4].split('/')[2]; }) : null, l = IX.x.filter(function (x) { return (!cat || x.c === cat) && (!ids || ids.indexOf(x.i) >= 0); }), G = {}, O = [];
      l.map(function (x) { return { x: x, n: next(x) }; }).sort(function (a, b) { return (a.n ? a.n.d : '9') < (b.n ? b.n.d : '9') ? -1 : 1; }).forEach(function (z) { var over = !z.n && z.x.e.length && z.x.e.every(function (e) { return e[2] && e[2].length; }), g = z.n ? (left(z.n.d) < 8 ? _('In the next 7 days') : MON[+z.n.d.slice(5, 7) - 1] + ' ' + z.n.d.slice(0, 4)) : over ? OV : _('Date not announced yet'); if (!G[g]) { G[g] = []; O.push(g); } G[g].push(z); });
      O.sort(function (a, b) { return (a === OV) - (b === OV); });
      sb.hidden = !!(cat || q.value.trim());
      all.innerHTML = O.map(function (g) { return '<h2>' + g + '</h2>' + (G[g][0].n ? dates(G[g]) : '<ul class="xr">' + G[g].map(function (z) { var e = z.x.e.filter(function (e) { return e[3]; })[0]; return row(EXB + z.x.i + '/', 'cal', esc(two(z.x.n)[0]), (two(z.x.n)[1] ? esc(_(two(z.x.n)[1])) + '<br>' : '') + (e ? _('Expected in {n}', MON[+e[3].slice(5, 7) - 1] + ' ' + e[3].slice(0, 4)) : esc(_(z.x.s || IX.c[z.x.c])))); }).join('') + '</ul>'); }).join('') || '<p>' + _('No exam matches. Try another word.') + '</p>'; if (q.value.trim() && ids) { if (!ids.length) all.innerHTML = notFound(IX, q.value.trim()); else all.innerHTML += missRow(q.value.trim()); }
    };
    q.addEventListener('input', draw); $$('.xchips button').forEach(function (b) { b.onclick = function () { cat = b.dataset.c; $$('.xchips button').forEach(function (z) { z.setAttribute('aria-pressed', z === b); }); draw(); }; }); draw();
  }).catch(function () {});

  /* ---------- one exam’s page ---------- */
  var mk = $('[data-make]');
  if (mk) {
    var id = mk.dataset.make, pm = function () { if (mine === id) { mk.textContent = mk.dataset.plan ? _('Open today’s list') : _('Your exam'); mk.href = mk.dataset.plan ? PRAC + '#plan=' + id : EXB; } };
    pm(); bar(); mk.addEventListener('click', function (e) { if (mine === id) return; e.preventDefault(); index().then(function (IX) { choose(id, IX); location.href = EXB; }).catch(function () { put('vv2-exam', id); location.href = EXB; }); });
    $$('[data-lv]').forEach(function (a) { var z = (P.top || {})[a.dataset.lv], r = z && z.r || '', c = r.split('1').length - 1; if (r.length < 6) return; var p = c / r.length; $('i', a).className = p >= .8 ? 'strong' : p >= .6 ? 'fair' : 'weak'; });
    var tabs = $$('.xsec a'); if ('IntersectionObserver' in window && tabs.length) { // the tab of the part on screen; at the top of the page always the first one
      var tab = function (h) { if (window.scrollY < 80) h = tabs[0].hash; if (!tabs.some(function (a) { return a.hash === h; })) return; tabs.forEach(function (a) { if (a.hash !== h) a.removeAttribute('aria-current'); else if (!a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); a.parentNode.scrollLeft = a.offsetLeft - 60; } }); };
      var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) tab('#' + e.target.id); }); }, { rootMargin: '-25% 0px -65%' }); $$('main section[id]').forEach(function (s) { io.observe(s); });
      window.addEventListener('scroll', function () { if (window.scrollY < 80) tab(''); }, { passive: true }); tab(''); }
  }

  /* ---------- languages: the choice is remembered, and the place on the page is kept ---------- */
  $$('.plangs a').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem('vv2-prac-lang', a.lang); } catch (e) {} if (/^#(topic|mock|plan|report|current|dates|pattern|practise|mocks)/.test(location.hash) && !a.hash) a.href += location.hash; }); });

  /* ---------- no internet ---------- */
  function net() { var o = $('.xoff'), off = navigator.onLine === false; if (off && !o) { o = document.createElement('div'); o.className = 'xoff'; o.setAttribute('role', 'status'); o.textContent = _('No internet. Practice and the pages kept on this phone still work.'); $('.xh').appendChild(o); } else if (!off && o) o.remove(); }
  addEventListener('online', net); addEventListener('offline', net); net();

  /* ---------- keep the exam pack on the phone (sw.js does the downloading) ---------- */
  var K = 'vv2-kept', SW = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'), LG = LI ? LANG : 'en';
  function keep(all, say) { return navigator.serviceWorker.ready.then(function (r) { return new Promise(function (ok) { var c = new MessageChannel(); c.port1.onmessage = function (e) { if (!e.data.end) { if (say) say(e.data.p); return; } if (e.data.ok) { var k = get(K, {}); k[LG] = { at: Date.now(), all: !!e.data.all, x: mine }; put(K, k); } ok(e.data); }; r.active.postMessage({ t: 'keep', l: LG, all: !!all, x: mine ? EXB + mine + '/' : '' }, [c.port2]); }); }); }
  function kept() { return get(K, {})[LG] || null; }
  function auto() { var cn = navigator.connection || {}, k = kept(); if (navigator.onLine === false || cn.saveData || /2g/.test(cn.effectiveType || '') || (k && k.x === mine && Date.now() - k.at < 3 * 36e5)) return; keep(false).then(phone); }
  if (SW) setTimeout(auto, 3500);

  /* ---------- "On your phone": install and offline ---------- */
  var ask = null, app = $('#xapp'), solo = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone, ios = /iPhone|iPad|iPod/.test(navigator.userAgent), hand = window.matchMedia && matchMedia('(pointer: coarse)').matches, done = false;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; phone(); }); addEventListener('appinstalled', function () { ask = null; done = true; phone(); });
  function li(icon, a, b, end, k) { var t = k ? 'button type="button" data-ph="' + k + '"' : 'div'; return '<li><' + t + '>' + icon + '<span><b>' + a + '</b><small>' + b + '</small></span>' + (end || '') + '</' + (k ? 'button' : 'div') + '></li>'; }
  function phone() {
    if (!app || !SW || !(hand || ask || done)) return; var k = kept(), h = '', dn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>', ph = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>', ok = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.6 2.6 4.8-5.3"/></svg>';
    if (done) h += li(ok, _('Installed. Look for Vidyavana Exams on your home screen.'), ''); else if (!solo) h += li(ph, _('Put Vidyavana Exams on your phone'), ask ? _X[0] : ios ? _X[1] : _X[2], ask ? '<span class="go2">' + _('Install') + '</span>' : '', ask ? 'in' : '');
    h += li(k ? ok : dn, _('Works without internet'), k ? _('Practice, mock tests and your report are kept on this phone.') : _('Getting ready. Stay online for a moment.'));
    h += k && k.all ? li(ok, _('All notes and exam pages are on this phone too.'), '') : li(dn, _('Keep all notes and exam pages too'), _('About {n} MB, once.', document.body.dataset.mb || 1), '', 'all');
    app.innerHTML = '<h2>' + _('On your phone') + '</h2><ul class="xr">' + h + '</ul>'; app.hidden = false;
  }
  var _X = [_('It opens from your home screen, like an app.'), _('Tap Share, then “Add to Home Screen”.'), _('In your browser menu (⋮), tap “Add to Home screen”.')];
  if (app) { setTimeout(phone, 1200); app.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'), s; if (!b || b.disabled) return; if (b.dataset.ph === 'in') { var a = ask; ask = null; a.prompt(); a.userChoice.then(function (c) { if (c.outcome !== 'accepted') { ask = a; } phone(); }).catch(phone); return; }
    b.disabled = true; s = $('small', b); s.textContent = _('Keeping… {n}%', 0); keep(true, function (p) { s.textContent = _('Keeping… {n}%', p); }).then(function (r) { if (r.ok) phone(); else { b.disabled = false; s.textContent = _('Could not finish. Check your connection and tap again.'); } }); }); }
})();
