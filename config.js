/* Vidyavana settings. Fill these in once; they are safe to publish.
   Firebase web settings are designed to be public: your data is protected by the
   Firestore security rules (firestore.rules), not by hiding these values. */
window.VV_CONFIG = {
  orgName: 'Vidyavana Online Gurukul',
  contactEmail: 'contact@vidyavanagurukul.in',
  legalName: 'Brahmi Global Services',                          // registered business name, e.g. the Pvt Ltd company that runs Vidyavana
  address: 'T-2, Prajakta Apartments, Sirvodem, Margao, Goa 403601',                            // registered office address
  grievance: { name: 'Shri Sidhesh R. Kholkar', email: 'contact@vidyavanagurukul.in', phone: '+91 97301 12959' },  // grievance officer for privacy complaints                       // shown in the footer and privacy notice
  paywall: false,                         // false = everything free during launch. true = parts 2-4, live classes and batch videos need enrollment
  trialDays: 7,                           // free trial length when paywall is on (until online payment is added)
  admins: ['vidyavana.gurukul@gmail.com'],        // Google/email accounts that see the Acharya dashboard
  appCheckKey: '6LfDEk0uAAAAAHhbCCRa-e5gGbICTxqOfiBeWZsQ',   // public reCAPTCHA (Fraud Defense) site key for Firebase App Check; safe to publish
  phoneOtp: false,                        // mobile OTP sign-in: hidden, because SMS is not switched on in Firebase. true shows it again
  push: true,                             // phone reminders (key days, riddle). Turn on (true) once the Worker with the /push routes and its cron triggers is deployed
  plus: false,                            // Vina Plus upgrade screen. Turn on (true) only after Razorpay KYC is approved and the Worker has its keys and prices (see worker/SETUP-PLUS.md)
  ai: { name: 'Vina', url: 'https://vidya.vidyavana.workers.dev/' },  // Vina AI: the Cloudflare Worker address goes here once it is set up (empty = hidden)
  firebase: {                             // paste the firebaseConfig values from the Firebase console
    apiKey: 'AIzaSyBp6zANTQgT7q_xCGbzeuLk1c0tU9dhHsM',
    authDomain: 'vidyavana-26f8e.firebaseapp.com',
    projectId: 'vidyavana-26f8e',
    storageBucket: 'vidyavana-26f8e.firebasestorage.app',
    messagingSenderId: '343160309077',
    appId: '1:343160309077:web:e7af651ede922ec2049bdc'
  }
};
/* Firebase (sign-in and cloud saving) loads only when it is needed, never before the page appears:
   - a returning signed-in family: quietly, once the page has finished loading;
   - someone tapping Sign in, Enroll or a sign-in wall: at that moment;
   - an email sign-in link being opened: straight away. A first-time guest never downloads it. */
(function () {
  var k = window.VV_CONFIG.firebase.apiKey;
  if (!k || /PASTE/i.test(k) || !document.getElementById('acctBtn')) return; // only on the app page
  var resolve, loading = false;
  window.VV_CLOUD_READY = new Promise(function (r) { resolve = r; window.__vvCloudResolve = r; });
  function load() {
    if (loading) return; loading = true;
    var s = document.createElement('script'); s.type = 'module'; s.src = 'fb.js?v=20';
    s.onerror = function () { resolve(null); };
    document.head.appendChild(s);
    setTimeout(function () { resolve(null); }, 20000); // never leave the page waiting if Firebase can't load
  }
  window.VV_LOAD_CLOUD = load;
  var ready = new Promise(function (r) { window.addEventListener('vv-account-ready', r, { once: true }); });
  var stub = { stub: true,
    open: function () { load(); ready.then(function () { window.VV_ACCOUNT.open(); }); },
    google: function () { load(); ready.then(function () { window.VV_ACCOUNT.google(); }); } };
  window.VV_ACCOUNT = stub;
  var known = false; try { known = !!(localStorage.getItem('vv-auth') || localStorage.getItem('vv-active')); } catch (e) {}
  var q = location.search, emailLink = /[?&]oobCode=/.test(q) && /[?&]mode=signIn/.test(q);
  var btn = document.getElementById('acctBtn');
  if (btn) { btn.hidden = false; btn.textContent = known ? 'Account' : 'Sign in'; if (known) { btn.dataset.ini = ''; btn.setAttribute('aria-label', 'Account'); } btn.onclick = function () { stub.open(); }; }
  function later() {
    var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(load, { timeout: 2000 }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  function guest() { resolve(null); var g = document.getElementById('guestNote'); if (g) g.hidden = false; } // everything works locally, no Firebase download
  if (emailLink) load();
  else if (known) later();
  else if (window.indexedDB && indexedDB.databases) {
    // someone who signed in before has Firebase's own saved sign-in on this device
    indexedDB.databases().then(function (l) { if (l.some(function (d) { return d.name === 'firebaseLocalStorageDb'; })) { if (btn) { btn.style.visibility = 'hidden'; setTimeout(function () { btn.style.visibility = ''; }, 5000); } later(); } else guest(); }, guest);
  } else guest();
})();
