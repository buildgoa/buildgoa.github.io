/* Vidyavana settings. Fill these in once; they are safe to publish.
   Firebase web settings are designed to be public: your data is protected by the
   Firestore security rules (firestore.rules), not by hiding these values. */
window.VV_CONFIG = {
  orgName: 'Vidyavana Online Gurukul',
  contactEmail: 'vidyavana.gurukul@gmail.com',
  legalName: '',                          // registered business name, e.g. the Pvt Ltd company that runs Vidyavana
  address: '',                            // registered office address
  grievance: { name: '', email: 'vidyavana.gurukul@gmail.com', phone: '' },  // grievance officer for privacy complaints                       // shown in the footer and privacy notice
  paywall: false,                         // false = everything free during launch. true = parts 2-4, live classes and batch videos need enrollment
  trialDays: 7,                           // free trial length when paywall is on (until online payment is added)
  admins: ['vidyavana.gurukul@gmail.com'],        // Google/email accounts that see the Acharya dashboard
  firebase: {                             // paste the firebaseConfig values from the Firebase console
    apiKey: 'AIzaSyBp6zANTQgT7q_xCGbzeuLk1c0tU9dhHsM',
    authDomain: 'vidyavana-26f8e.firebaseapp.com',
    projectId: 'vidyavana-26f8e',
    storageBucket: 'vidyavana-26f8e.firebasestorage.app',
    messagingSenderId: '343160309077',
    appId: '1:343160309077:web:e7af651ede922ec2049bdc'
  }
};
(function () {
  var k = window.VV_CONFIG.firebase.apiKey;
  if (k && !/PASTE/i.test(k)) {
    window.VV_CLOUD_READY = new Promise(function (r) {
      window.__vvCloudResolve = r;
      setTimeout(function () { r(null); }, 20000); // never leave the page waiting if Firebase can't load
    });
  }
})();
