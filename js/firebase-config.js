/* ==========================================================================
   Daily Dose — Firebase settings for student accounts (js/firebase-config.js)

   While this is null, the Study Space works exactly as before: profiles
   stay on each device and no account buttons are shown.

   To turn accounts on, paste the web app config from
   Firebase console → Project settings → General → Your apps → SDK setup
   and configuration → "Config", e.g.

   window.DD_FIREBASE_CONFIG = {
     apiKey: "AIza...",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project",
     appId: "1:123:web:abc"
   };

   These values are public by design (every visitor's browser needs them).
   Students' data is protected by the rules in firebase/firestore.rules,
   which must be published in the Firebase console.
   ========================================================================== */
window.DD_FIREBASE_CONFIG = null;
