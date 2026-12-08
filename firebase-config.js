// ============================================================
// FILE KHUSUS FIREBASE — isi dengan config dari Firebase Console:
// Project settings > General > Your apps > Web app > SDK setup
// ============================================================
const firebaseConfig = {
    apiKey: "AIzaSyA9_mnnsQD5KA51Tgcza5uVC7S0hY4c9ho",
  authDomain: "melvix-app.firebaseapp.com",
  projectId: "melvix-app",
  storageBucket: "melvix-app.firebasestorage.app",
  messagingSenderId: "934782458507",
  appId: "1:934782458507:web:976766e801eaab47d1928e",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();   // login (email/password + Google), sesi tersimpan otomatis
const db = firebase.firestore(); // data user, chat, pesan
