# Vidyavana: turning on logins and the class database

The site works without this (progress is saved on each device). To switch on
parent accounts, cloud progress, the Acharya dashboard, batches and guru feedback:

1. Create a Firebase project at https://console.firebase.google.com (region for
   Firestore: asia-south1, Mumbai; start in production mode).
2. Add a Web app and copy its `firebaseConfig` values into `config.js`.
3. Put the Acharya email(s) in `config.js` -> `admins`, and the same email(s) in
   `firestore.rules` (replace `acharya_email@example.com`).
4. Firebase console -> Firestore Database -> Rules: paste the whole of
   `firestore.rules` and click Publish.
5. Authentication -> Sign-in method: enable Google, Email/Password (with Email link)
   and Phone. Phone OTP only sends SMS on the paid Blaze plan.
6. Authentication -> Settings -> Authorized domains: add `buildgoa.github.io`
   (and your own domain later).
7. Fill `orgName` and `contactEmail` in `config.js`, and have a lawyer review
   `privacy.html` before inviting students.
