/* Vidyavana cloud layer: Firebase login (Google, email link, phone OTP), parent consent,
   learners, and a small storage adapter the main app uses for progress, results,
   batches and guru feedback. Loaded only when config.js holds a Firebase config. */
const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
const CFG = window.VV_CONFIG || {};
const done = v => { try { window.__vvCloudResolve && window.__vvCloudResolve(v); } catch (e) {} };
const configured = !!(CFG.firebase && CFG.firebase.apiKey && !/PASTE/i.test(CFG.firebase.apiKey));
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const LOCAL_KEYS = ['vv2-prog', 'vv2-state', 'vv2-local', 'vv2-prof'];
const clearLocal = () => LOCAL_KEYS.forEach(LS.del);
const GRPS = ['Children (8–12)', 'Teens (13–17)', 'Adults (18+)'];
const STDS = ['', 'Nursery / KG', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12', 'College', 'Not in school'];
const BOARDS = ['', 'CBSE', 'ICSE / ISC', 'Goa Board', 'Maharashtra State Board', 'Karnataka State Board', 'Other state board', 'IB / IGCSE', 'Other'];
const clsFields = (c, p) => `<div class="acls"><div><label for="${p}s">Class <span class="note">(optional)</span></label><select id="${p}s">${STDS.map(x => `<option value="${esc(x)}"${x === (c.std || '') ? ' selected' : ''}>${x ? esc(x) : 'Choose…'}</option>`).join('')}</select></div>
      <div><label for="${p}b">Board <span class="note">(optional)</span></label><select id="${p}b">${BOARDS.map(x => `<option value="${esc(x)}"${x === (c.board || '') ? ' selected' : ''}>${x ? esc(x) : 'Choose…'}</option>`).join('')}</select></div></div>
      <p class="note" style="margin:6px 0 0">Vina uses this to match answers and question papers to the syllabus.</p>`;
const clsVal = p => ({ std: STDS.includes($(p + 's').value) ? $(p + 's').value : '', board: BOARDS.includes($(p + 'b').value) ? $(p + 'b').value : '' });
const clsLabel = c => [c.std, c.board].filter(x => x && x !== 'Not in school').join(' · ');
const CONSENT_VERSION = '1';

if (!configured) done(null);
else boot().catch(err => { console.error('Vidyavana cloud failed to start', err); done(null); });

async function boot() {
  const [{ initializeApp }, A, F, AC] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js'), CFG.appCheckKey ? import(B + 'firebase-app-check.js').catch(() => null) : null]);
  const app = initializeApp(CFG.firebase);
  // App Check: proves requests come from the real Vidyavana website (invisible to users; no puzzles)
  if (AC && CFG.appCheckKey) { try { AC.initializeAppCheck(app, { provider: new AC.ReCaptchaEnterpriseProvider(CFG.appCheckKey), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn('App Check not started', e); } }
  const auth = A.getAuth(app), fs = F.getFirestore(app);
  try { auth.languageCode = 'en'; } catch (e) {}
  const admins = (CFG.admins || []).map(e => String(e).toLowerCase());
  let user = null, parent = null, guru = null, resolved = false;
  const isAdmin = () => !!(user && user.email && user.emailVerified !== false && admins.includes(user.email.toLowerCase()));

  /* ---------- UI shell ---------- */
  const btn = $('acctBtn'), sheet = $('acct'), body = $('acctIn'), guest = $('guestNote');
  if (btn) btn.hidden = false;
  const open = html => { body.innerHTML = html; sheet.hidden = false; document.body.style.overflow = 'hidden'; const f = body.querySelector('input,button'); if (f) f.focus(); };
  const close = () => { sheet.hidden = true; document.body.style.overflow = ''; };
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  const msg = (t, bad) => { const m = $('aMsg'); if (m) { m.textContent = t; m.className = 'amsg' + (bad ? ' bad' : ''); } };
  const head = (t, sub) => `<div class="ahead"><h3>${t}</h3><button class="ghost ax-close" id="aX" aria-label="Close">✕</button></div>${sub ? `<p class="note" style="margin-top:0">${sub}</p>` : ''}`;
  const wireX = () => { const x = $('aX'); if (x) x.onclick = close; };

  /* ---------- sign in ---------- */
  // WhatsApp, Instagram and Facebook open links in their own built-in browser, where Google blocks sign-in
  function inApp() { const u = navigator.userAgent || ''; return /WhatsApp/i.test(u) ? 'WhatsApp' : /Instagram/i.test(u) ? 'Instagram' : /FBAN|FBAV|FB_IAB/i.test(u) ? 'Facebook' : /; wv\)/.test(u) ? 'an app' : ''; }
  function signInView() {
    const forVina = window.VV_SIGNIN_FOR === 'vina';
    open(head(forVina ? 'Sign in free to keep asking Vina' : 'Sign in to Vidyavana', forVina ? 'Free with Google or an email link: 10 answers a day, 5 best answers a month, saved chats and Teacher mode. Parents can also save each child’s progress.' : 'Parents sign in to save each child’s progress and join batches. Adults learning for themselves can sign in too.') + `
      ${inApp() ? `<div class="ainapp" style="background:#fbf1cf;border:1px solid #d6ae5c;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:14px;line-height:1.5"><b>Opened inside ${inApp()}?</b> Google sign-in does not work in this built-in browser. ${/Android/i.test(navigator.userAgent) ? '<button type="button" class="abtn2" id="aCh">Open in Chrome</button>' : 'Tap the ••• or share button and choose <b>Open in Safari</b> (or Chrome).'} Or sign in below with your <b>mobile number</b>, which works here too.</div>` : ''}
      <button class="abtn" id="aG"><span class="gmark">G</span> Continue with Google</button>
      <div class="aor"><span>or</span></div>
      <form id="aEf"><label for="aE">Email</label><input id="aE" type="email" autocomplete="email" required placeholder="you@example.com"><button class="ghost abtn2">Email me a sign-in link</button></form>
      ${(window.VV_CONFIG || {}).phoneOtp ? `<div class="aor"><span>or</span></div>
      <form id="aPf"><label for="aP">Mobile number</label><div class="phone"><span>+91</span><input id="aP" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="98XXXXXXXX" maxlength="10" required></div><button class="ghost abtn2" id="aPb">Send OTP</button></form>
      <div id="aOtp" hidden><label for="aC">Enter the 6-digit OTP</label><input id="aC" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><button class="abtn2" id="aCb">Verify and sign in</button></div>` : ''}
      <div id="recap"></div><p id="aMsg" class="amsg" role="status"></p>
      <p class="note">By continuing you agree to our <a href="terms.html" target="_blank" rel="noopener">terms of use</a> and <a href="privacy.html" target="_blank" rel="noopener">privacy notice</a>.</p>`);
    wireX();
    if ($('aCh')) $('aCh').onclick = () => { location.href = 'intent://' + location.host + location.pathname + location.search + location.hash + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(location.href) + ';end'; };
    $('aG').onclick = async () => { msg('Opening Google…'); const p = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, p); } catch (e) { if (/popup|cancelled-popup|operation-not-supported/.test(e.code || '')) { try { LS.set('vv-auth', 1); await A.signInWithRedirect(auth, p); } catch (e2) { msg(nice(e2), 1); } } else msg(nice(e), 1); } };
    $('aEf').onsubmit = async e => { e.preventDefault(); const em = $('aE').value.trim(); msg('Sending link…');
      try { await A.sendSignInLinkToEmail(auth, em, { url: location.origin + location.pathname, handleCodeInApp: true }); LS.set('vv-email', em); msg(`Link sent to ${em}. Open it on this phone to sign in. Check spam if you don’t see it.`); } catch (er) { msg(nice(er), 1); } };
    if (!(window.VV_CONFIG || {}).phoneOtp) return; // mobile OTP is hidden until SMS sign-in is switched on (config.js, phoneOtp)
    let conf = null, verifier = null;
    $('aPf').onsubmit = async e => { e.preventDefault(); const n = $('aP').value.replace(/\D/g, ''); if (n.length !== 10) { msg('Enter your 10-digit mobile number.', 1); return; }
      msg('Sending OTP…'); $('aPb').disabled = true;
      try { verifier = verifier || new A.RecaptchaVerifier(auth, 'recap', { size: 'invisible' }); conf = await A.signInWithPhoneNumber(auth, '+91' + n, verifier); $('aOtp').hidden = false; $('aC').focus(); msg('OTP sent by SMS.'); }
      catch (er) { msg(nice(er), 1); try { verifier && verifier.clear(); } catch (x) {} verifier = null; }
      $('aPb').disabled = false; };
    $('aCb').onclick = async () => { const c = $('aC').value.trim(); if (!conf || c.length < 6) { msg('Enter the 6-digit OTP.', 1); return; } msg('Checking…'); try { await conf.confirm(c); } catch (er) { msg(nice(er), 1); } };
  }
  function nice(e) {
    const c = (e && e.code) || '';
    if (/billing-not-enabled|operation-not-allowed|quota-exceeded/.test(c) && /phone|billing|quota/.test(c + (e.message || ''))) return 'Mobile OTP isn’t switched on yet. Please use Google or email for now.';
    if (/operation-not-allowed/.test(c)) return 'This sign-in method isn’t switched on yet. Please try another.';
    if (/invalid-phone/.test(c)) return 'That mobile number doesn’t look right.';
    if (/invalid-verification-code|code-expired/.test(c)) return 'That OTP is wrong or has expired. Try again.';
    if (/too-many-requests/.test(c)) return 'Too many tries. Please wait a few minutes.';
    if (/unauthorized-domain/.test(c)) return 'This website isn’t authorised in Firebase yet (add it under Authorized domains).';
    if (/network/.test(c)) return 'No internet connection. Please try again.';
    if (/popup-closed|cancelled/.test(c)) return 'Sign-in was cancelled.';
    if (/invalid-email/.test(c)) return 'That email address doesn’t look right.';
    return 'Something went wrong. Please try again.';
  }

  /* ---------- consent ---------- */
  function consentView() {
    const nm = (user.displayName || '').trim();
    open(head('Parent or guardian consent', 'Before any child’s learning data is saved, we need your consent.') + `
      <div class="anotice"><b>What we save:</b> each learner’s first name, age group, path-finder results, lesson and quiz progress, practice logs, and the guru’s feedback.
      <br><b>Why:</b> only to run the course, place learners in a kula and batch, and let their guru guide them. No advertising, and we never sell data.
      <br><b>Who sees it:</b> you, and the Acharya and gurus of Vidyavana.
      <br><b>Your rights:</b> you can see, correct or delete it at any time. Deleting your account erases all your learners’ data. Read the full <a href="privacy.html" target="_blank" rel="noopener">privacy notice</a>.</div>
      <form id="aCf"><label for="aN">Your full name</label><input id="aN" required maxlength="60" value="${esc(nm)}" autocomplete="name">
      <label class="chk"><input type="checkbox" id="aK1" required> I am 18 or older and the parent or lawful guardian of the children I add.</label>
      <label class="chk"><input type="checkbox" id="aK2" required> I consent to Vidyavana saving and using my children’s learning data as described above.</label>
      <button class="abtn2" style="margin-top:12px">I agree, continue</button></form><p id="aMsg" class="amsg" role="status"></p>
      <p class="note"><button class="linkbtn" id="aOut">Sign out instead</button></p>`);
    wireX(); $('aOut').onclick = () => out();
    $('aCf').onsubmit = async e => { e.preventDefault(); msg('Saving…');
      const p = { name: $('aN').value.trim(), email: user.email || '', phone: user.phoneNumber || '', consent: { at: Date.now(), version: CONSENT_VERSION, adult: true, guardian: true }, consentHistory: ((parent && parent.consentHistory) || []).concat([{ at: Date.now(), version: CONSENT_VERSION, action: 'given' }]), children: (parent && parent.children) || [], created: (parent && parent.created) || Date.now() };
      try { await F.setDoc(F.doc(fs, 'parents', user.uid), p); parent = p; learnersView(); } catch (er) { msg('Could not save. Please check your connection.', 1); } };
  }

  /* ---------- learners ---------- */
  const kids = () => (parent && Array.isArray(parent.children)) ? parent.children : [];
  const active = () => { const a = LS.get('vv-active'); return kids().find(c => c.id === (a && a.uid === user.uid ? a.id : '')) || null; };
  function learnersView(first) {
    const list = kids(), cur = active();
    open(head(list.length ? 'Who is learning today?' : 'Add your first learner', list.length ? '' : 'Add each child who will use Vidyavana. Adults learning for themselves can add their own name.') + `
      ${list.length ? `<div class="kids">${list.map(c => `<div class="kidrow"><button class="kid${cur && cur.id === c.id ? ' on' : ''}" data-k="${esc(c.id)}"><b>${esc(c.name)}</b><span>${esc(clsLabel(c) || c.grp)}</span></button><button class="ghost kedit" data-e="${esc(c.id)}" aria-label="Edit ${esc(c.name)}">Edit</button></div>`).join('')}</div>` : ''}
      <details ${list.length ? '' : 'open'} class="addk"><summary>＋ Add a learner</summary>
      <form id="aAf"><label for="aKn">First name</label><input id="aKn" required maxlength="30">
      <label for="aKg">Age group</label><select id="aKg">${GRPS.map(g => `<option>${g}</option>`).join('')}</select>
      <button class="abtn2" style="margin-top:12px">Add learner</button></form></details>
      ${list.length ? `<button class="abtn2 aact" id="aAct">📊 What we asked Vina</button>` : ''}
      <p id="aMsg" class="amsg" role="status"></p>
      <div class="afoot"><span class="note">${esc(user.email || user.phoneNumber || '')}${isAdmin() ? ' · Acharya' : guru ? ' · Guru' : ''}</span><span><button class="linkbtn" id="aData">Your data and rights</button> · <button class="linkbtn" id="aOut">Sign out</button></span></div>`);
    wireX(); $('aOut').onclick = () => out(); $('aData').onclick = rightsView; if ($('aAct')) $('aAct').onclick = () => activityView();
    body.querySelectorAll('[data-e]').forEach(b => b.onclick = () => editKid(b.dataset.e));
    body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k));
    $('aAf').onsubmit = async e => { e.preventDefault(); const n = $('aKn').value.trim(); if (!n) return;
      const c = { id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, grp: $('aKg').value };
      const next = Object.assign({}, parent, { children: kids().concat([c]) }); msg('Saving…');
      try { await F.setDoc(F.doc(fs, 'parents', user.uid), next); parent = next; const a0 = LS.get('vv-active'); pick(c.id, !(a0 && a0.uid === user.uid)); } catch (er) { msg('Could not save. Please check your connection.', 1); } };
  }
  // Parent view: what each learner in the family asked Vina (from their saved chats, which belong to this account only)
  let actCache = null;
  async function activityView(who) {
    open(head('What we asked Vina', 'Each learner’s chats with Vina, newest first. Use it to see what your child is learning and where they need help.') + '<div id="aActB"><p class="note">Loading…</p></div><div class="afoot"><button class="linkbtn" id="aBack">← Back</button></div>');
    wireX(); $('aBack').onclick = () => who ? activityView() : learnersView();
    const box = $('aActB');
    try { if (!actCache) { const q = await F.getDocs(F.query(F.collection(fs, 'vmChats'), F.where('parent', '==', user.uid))); actCache = q.docs.map(d => Object.assign({ key: d.id }, d.data())).filter(d => Array.isArray(d.msgs)).sort((a, b) => (b.at || 0) - (a.at || 0)); } }
    catch (e) { box.innerHTML = '<p class="note">Could not load the chats. Check your internet and try again.</p>'; return; }
    const MN = { learn: 'Student', teach: 'Teacher', ask: 'General' }, wk = Date.now() - 7 * 864e5;
    const when = t => new Date(t || 0).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const qs = d => d.msgs.filter(m => m.role === 'user').length;
    if (who) {
      const d = actCache.find(x => x.key === who); if (!d) return activityView();
      const plain = t => esc(String(t || '').replace(/<<<SVG[\s\S]*?SVG>>>/g, '[a diagram]').replace(/<<<DOC\s*|\s*DOC>>>/g, '').replace(/\\[()\[\]]/g, '').replace(/\*\*/g, '')).replace(/\n/g, '<br>');
      box.innerHTML = `<p class="note">${esc(MN[d.mode] || '')} mode · ${esc(when(d.at))}</p><div class="actlog">${d.msgs.map(m => `<div class="actm ${m.role === 'user' ? 'u' : 'a'}"><b>${m.role === 'user' ? 'Asked' : 'Vina'}</b><p>${m.ph ? '📷 (a photo) ' : ''}${plain(m.content)}</p></div>`).join('')}</div>`;
      return;
    }
    if (!actCache.length) { box.innerHTML = '<p class="note">No chats with Vina yet. When anyone in the family asks Vina something, it appears here.</p>'; return; }
    box.innerHTML = kids().map(c => {
      const mine = actCache.filter(d => d.who === user.uid + '_' + c.id), week = mine.filter(d => (d.at || 0) > wk);
      return `<section class="actk"><h3>${esc(c.name)} <span class="note">${esc(clsLabel(c))}</span></h3>
        <p class="actn">${week.length ? `<b>${week.reduce((n, d) => n + qs(d), 0)}</b> questions in <b>${week.length}</b> chat${week.length === 1 ? '' : 's'} this week` : 'No chats this week'}</p>
        ${mine.length ? `<ul class="actl">${mine.slice(0, 8).map(d => `<li><button class="linkbtn" data-c="${esc(d.key)}">${esc(d.title || 'Chat')}</button><small>${esc(MN[d.mode] || '')} · ${esc(when(d.at))}</small></li>`).join('')}</ul>` : ''}</section>`;
    }).join('') + '<p class="note">Only this family account can see these chats. Not even the Vidyavana team can read them. Children using this account can see this page too.</p>';
    box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => activityView(b.dataset.c));
  }
  function editKid(id) {
    const c = kids().find(k => k.id === id); if (!c) return learnersView();
    open(head('Edit learner') + `<form id="aKe"><label for="aKen">First name</label><input id="aKen" required maxlength="30" value="${esc(c.name)}">
      <label for="aKeg">Age group</label><select id="aKeg">${GRPS.map(g => `<option${g === c.grp ? ' selected' : ''}>${g}</option>`).join('')}</select>
      ${clsFields(c, 'aKec')}
      <button class="abtn2" style="margin-top:12px">Save changes</button></form>
      <p id="aMsg" class="amsg" role="status"></p>
      <div class="afoot"><button class="linkbtn" id="aBack">← Back</button><button class="linkbtn danger" id="aRm">Remove ${esc(c.name)} and all their data</button></div>`);
    wireX(); $('aBack').onclick = () => learnersView();
    $('aKe').onsubmit = async e => { e.preventDefault(); const n = $('aKen').value.trim(); if (!n) return; msg('Saving…');
      const next = Object.assign({}, parent, { children: kids().map(k => k.id === id ? Object.assign({}, k, { name: n, grp: $('aKeg').value }, clsVal('aKec')) : k) });
      try { await F.setDoc(F.doc(fs, 'parents', user.uid), next); parent = next; const a = LS.get('vv-active');
        if (a && a.uid === user.uid && a.id === id) { clearLocal(); LS.set('vv-active', a); location.reload(); return; }
        learnersView(); } catch (er) { msg('Could not save. Please check your connection.', 1); } };
    $('aRm').onclick = () => {
      open(head(`Remove ${esc(c.name)}?`, `This permanently erases ${esc(c.name)}’s results, progress and guru feedback. It cannot be undone.`) + `<button class="abtn2 dangerbg" id="aRy">Yes, remove</button> <button class="ghost" id="aRn">Cancel</button><p id="aMsg" class="amsg" role="status"></p>`);
      wireX(); $('aRn').onclick = () => editKid(id);
      $('aRy').onclick = async () => { msg('Removing…'); const k = user.uid + '_' + id;
        try { for (const col of ['shishyas', 'progress', 'notes']) { try { await F.deleteDoc(F.doc(fs, col, k)); } catch (e) {} }
          const next = Object.assign({}, parent, { children: kids().filter(x => x.id !== id) }); await F.setDoc(F.doc(fs, 'parents', user.uid), next); parent = next;
          const a = LS.get('vv-active'); if (a && a.uid === user.uid && a.id === id) { clearLocal(); LS.del('vv-active'); location.reload(); return; }
          learnersView(); } catch (er) { msg('Could not remove. Please try again.', 1); } };
    };
  }
  function rightsView() {
    const C = window.VV_CONFIG || {}, g = C.grievance || {};
    const since = parent && parent.consent ? new Date(parent.consent.at).toLocaleDateString() : '';
    open(head('Your data and rights', 'Under India’s data protection law you can see, correct and erase your family’s data, and withdraw consent at any time.') + `
      <div class="rights">
      <div><b>See your data</b><p>Download everything we hold about you and your learners as a file.</p><button class="ghost" id="aDl">Download my data</button></div>
      <div><b>Correct it</b><p>Change a learner’s name or age group with <i>Edit</i> on the learners list.</p></div>
      <div><b>Erase it</b><p>Remove one learner from their <i>Edit</i> page, or delete your whole account below.</p></div>
      <div><b>Withdraw consent</b><p>${since ? `You gave consent on ${esc(since)}. ` : ''}Withdrawing consent deletes your account and all learners’ data.</p><button class="ghost dangerline" id="aDel">Withdraw consent and delete account</button></div>
      <div><b>Questions or complaints</b><p>${g.name ? `Grievance officer: ${esc(g.name)}` : 'Contact us'}${g.email || C.contactEmail ? ` · ${esc(g.email || C.contactEmail)}` : ''}${g.phone ? ` · ${esc(g.phone)}` : ''}. You can also complain to the Data Protection Board of India.</p></div>
      </div><p id="aMsg" class="amsg" role="status"></p>
      <div class="afoot"><button class="linkbtn" id="aBack">← Back</button><a class="linkbtn" href="privacy.html" target="_blank" rel="noopener">Privacy notice</a></div>`);
    wireX(); $('aBack').onclick = () => learnersView(); $('aDel').onclick = delView;
    $('aDl').onclick = async () => { msg('Preparing your file…');
      try { const out = { exported: new Date().toISOString(), account: { uid: user.uid, email: user.email || '', phone: user.phoneNumber || '' }, parent, learners: [] };
        for (const c of kids()) { const k = user.uid + '_' + c.id, one = { learner: c };
          for (const col of ['shishyas', 'progress', 'notes']) { try { const s = await F.getDoc(F.doc(fs, col, k)); one[col === 'shishyas' ? 'pathFinderResult' : col === 'notes' ? 'guruFeedback' : 'progress'] = s.exists() ? s.data() : null; } catch (e) {} }
          out.learners.push(one); }
        try { const s = await F.getDoc(F.doc(fs, 'examSave', user.uid)); if (s.exists()) out.examProgress = JSON.parse(s.data().d); } catch (e) {}
        const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'vidyavana-my-data.json'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg('Downloaded vidyavana-my-data.json.'); }
      catch (er) { msg('Could not prepare the file. Please try again.', 1); } };
  }
  function pick(id, keepGuest) {
    const a = LS.get('vv-active'), same = a && a.uid === user.uid && a.id === id;
    if (same && resolved) { close(); return; }
    if (!keepGuest) clearLocal(); // a brand-new first learner keeps what was done as a guest on this device
    LS.set('vv-active', { uid: user.uid, id }); close(); location.reload();
  }
  async function out() { clearLocal(); LS.del('vv-active'); LS.del('vv-auth'); try { await A.signOut(auth); } catch (e) {} location.reload(); }
  function delView() {
    open(head('Delete account and data?', 'This permanently erases your account, every learner’s progress, results, guru feedback and saved Vina chats. It cannot be undone.') + `
      <button class="abtn2 dangerbg" id="aDy">Yes, delete everything</button> <button class="ghost" id="aDn">Cancel</button><p id="aMsg" class="amsg" role="status"></p>`);
    wireX(); $('aDn').onclick = () => learnersView();
    $('aDy').onclick = async () => { msg('Deleting…');
      try { for (const c of kids()) { const k = user.uid + '_' + c.id; for (const col of ['shishyas', 'progress', 'notes']) { try { await F.deleteDoc(F.doc(fs, col, k)); } catch (e) {} } }
        try { const s = await F.getDocs(F.query(F.collection(fs, 'vmChats'), F.where('parent', '==', user.uid))); for (const d of s.docs) { try { await F.deleteDoc(d.ref); } catch (e) {} } } catch (e) {}
        try { await F.deleteDoc(F.doc(fs, 'examSave', user.uid)); } catch (e) {} ['vv2-sv', 'vv2-sv-b'].forEach(LS.del);
        await F.deleteDoc(F.doc(fs, 'parents', user.uid));
        try { await A.deleteUser(user); } catch (e) { if (/requires-recent-login/.test(e.code || '')) { msg('Your data is deleted. To remove the login itself, sign in again and repeat this step.', 1); await out(); return; } throw e; }
        clearLocal(); LS.del('vv-active'); location.reload(); }
      catch (er) { msg('Could not delete everything. Please try again.', 1); } };
  }

  /* ---------- storage adapter for the main app ---------- */
  function adapter(key) {
    const clean = v => JSON.parse(JSON.stringify(v));
    const snap = s => s.docs.map(d => ({ id: d.id, data: () => d.data() }));
    const coll = name => ({
      doc: id => ({
        get: async () => { const s = await F.getDoc(F.doc(fs, name, id)); return s.exists() ? s.data() : null; },
        set: async v => { v = clean(v); if (name === 'shishyas' || name === 'progress') { v.parent = user.uid; v.batch = v.kula && v.level ? v.kula + '-' + v.level : ''; } if (name === 'notes') v.parent = String(id).split('_')[0]; return F.setDoc(F.doc(fs, name, id), v); },
        del: async () => F.deleteDoc(F.doc(fs, name, id)),
        upd: async v => F.updateDoc(F.doc(fs, name, id), clean(v)),
        inc: async (field, n) => F.setDoc(F.doc(fs, name, id), { [field]: F.increment(n) }, { merge: true })
      }),
      onSnapshot: (cb, err) => F.onSnapshot(F.collection(fs, name), s => cb(snap(s)), err),
      where: (f, op, val) => ({ onSnapshot: (cb, err) => F.onSnapshot(F.query(F.collection(fs, name), F.where(f, op, val)), s => cb(snap(s)), err) })
    });
    return { db: { collection: coll }, user: { id: async () => key, canEdit: async () => isAdmin() }, admin: isAdmin(), guru: guru ? { name: guru.name || '', email: user.email.toLowerCase(), batches: Array.isArray(guru.batches) ? guru.batches : [], subjects: Array.isArray(guru.subjects) ? guru.subjects : [] } : null, email: (user.email || '').toLowerCase(), cloud: true, learner: active(), parent };
  }

  /* ---------- auth flow ---------- */
  if (A.isSignInWithEmailLink(auth, location.href)) {
    const em = LS.get('vv-email');
    const finish = async addr => { await A.signInWithEmailLink(auth, addr, location.href); LS.del('vv-email'); try { history.replaceState(null, '', location.pathname); } catch (e) {} };
    if (em) { try { await finish(em); } catch (e) { console.warn(e); } }
    else {
      open(head('Confirm your email') + `<form id="aEc"><label for="aE2">Email you used to sign in</label><input id="aE2" type="email" required><button class="abtn2" style="margin-top:12px">Sign in</button></form><p id="aMsg" class="amsg" role="status"></p>`);
      wireX();
      $('aEc').onsubmit = async e => { e.preventDefault(); try { await finish($('aE2').value.trim()); close(); } catch (er) { msg(nice(er), 1); } };
    }
  }
  try { await A.getRedirectResult(auth); } catch (e) {}

  const settle = v => { if (!resolved) { resolved = true; done(v); } else if (v) location.reload(); };
  let authKnown; const authReady = new Promise(r => { authKnown = r; });
  A.onAuthStateChanged(auth, async u => {
    user = u;
    if (!u) { LS.del('vv-auth'); setBtn(); authKnown(); settle(null); if (guest) guest.hidden = false; return; }
    LS.set('vv-auth', 1);
    if (guest) guest.hidden = true;
    try { const s = await F.getDoc(F.doc(fs, 'parents', u.uid)); parent = s.exists() ? s.data() : null; } catch (e) { parent = null; }
    guru = null;
    if (u.email && u.emailVerified !== false) { try { const g = await F.getDoc(F.doc(fs, 'gurus', u.email.toLowerCase())); if (g.exists() && g.data().active !== false) guru = g.data(); } catch (e) {} }
    setBtn(); authKnown();
    const consented = parent && parent.consent && parent.consent.version === CONSENT_VERSION;
    if (!consented && !isAdmin() && !guru) { settle(null); if (!parent && LS.get('vv2-sv')) return; consentView(); return; } // signed in only to save exam progress: no pop-up here
    const cur = active();
    if (!cur) {
      if ((isAdmin() || guru) && !kids().length) { settle(adapter(u.uid + (isAdmin() ? '_acharya' : '_guru'))); return; }
      settle(null); learnersView(); return;
    }
    settle(adapter(u.uid + '_' + cur.id));
  });
  function setBtn() {
    if (!btn) return;
    const cur = user && active();
    btn.textContent = !user ? 'Sign in' : cur ? cur.name : isAdmin() ? 'Acharya' : guru ? 'Guru' : 'Account';
    btn.style.visibility = '';
    // on phones the signed-in button becomes a round badge with initials (full name stays in the label)
    if (user) { const label = btn.textContent, w = String(cur ? cur.name : '').trim().split(/\s+/).filter(Boolean);
      btn.dataset.ini = w.length ? w.slice(0, 2).map(x => Array.from(x)[0]).join('').toUpperCase() : isAdmin() ? 'A' : guru ? 'G' : '';
      btn.setAttribute('aria-label', label + ' – account'); btn.title = label;
    } else { delete btn.dataset.ini; btn.removeAttribute('aria-label'); btn.removeAttribute('title'); }
    btn.onclick = () => { if (!user) signInView(); else if (!(parent && parent.consent) && !isAdmin() && !guru) consentView(); else learnersView(); };
  }
  window.VV_ACCOUNT = { open: async () => { await authReady; btn && btn.click(); },
    setClass: async (v) => { await authReady; const a = user && active(); if (!a || !v) return; const std = STDS.includes(v.std) ? v.std : a.std || '', board = BOARDS.includes(v.board) ? v.board : a.board || '';
      if (std === (a.std || '') && board === (a.board || '')) return; const next = Object.assign({}, parent, { children: kids().map(k => k.id === a.id ? Object.assign({}, k, { std, board }) : k) });
      await F.setDoc(F.doc(fs, 'parents', user.uid), next); parent = next; },
    editLearner: async () => { await authReady; const a = user && active(); if (a) editKid(a.id); else btn && btn.click(); },
    token: async () => { await authReady; return user ? user.getIdToken() : null; },
    google: async () => { await authReady; if (user) { btn && btn.click(); return; } const p = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, p); } catch (e) { if (/popup|cancelled-popup|operation-not-supported/.test(e.code || '')) { try { LS.set('vv-auth', 1); await A.signInWithRedirect(auth, p); return; } catch (e2) {} } signInView(); msg(nice(e), 1); } } };
  window.dispatchEvent(new Event('vv-account-ready'));
}
