// ─────────────────────────────────────────────────────────────
// FakeBet — Firebase Configuration
//
// Replace the placeholder values below with your own Firebase
// project config. See README.md for full setup instructions.
//
// You need to:
//   1. Create a Firebase project at https://console.firebase.google.com
//   2. Enable Google sign-in (Authentication → Sign-in method → Google)
//   3. Enable Cloud Firestore (Firestore Database → Create database → Start in production mode)
//   4. Paste your Firestore security rules from README.md
//   5. Register a Web App and copy its config object here
//   6. Add your GitHub Pages domain (e.g. yourname.github.io) to
//      Authentication → Settings → Authorized domains
// ─────────────────────────────────────────────────────────────

const firebaseConfig = {
  apiKey:            "YOUR_API_KEY_HERE",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
};

// Detect placeholder config so we can show a friendly setup banner.
const FIREBASE_CONFIGURED =
  firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_");

if (FIREBASE_CONFIGURED) {
  firebase.initializeApp(firebaseConfig);
  window.fbAuth = firebase.auth();
  window.fbDb = firebase.firestore();
  window.fbProvider = new firebase.auth.GoogleAuthProvider();
} else {
  console.warn("[FakeBet] Firebase not yet configured — edit js/firebase-config.js");
}

window.FIREBASE_CONFIGURED = FIREBASE_CONFIGURED;
