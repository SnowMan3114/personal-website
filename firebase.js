// Firebase setup for the Sir Snow Portfolio website
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCgwj_gv7P7VcjegVRG9VmcHsLmBMZve5E",
  authDomain: "snow-quiz-app.firebaseapp.com",
  projectId: "snow-quiz-app",
  storageBucket: "snow-quiz-app.firebasestorage.app",
  messagingSenderId: "964728969052",
  appId: "1:964728969052:web:14b036a436fe92c6081399",
  measurementId: "G-6CD1Z7N6KY"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics is optional and starts only where supported.
isSupported().then((supported) => {
  if (supported) getAnalytics(app);
}).catch((error) => console.warn("Analytics unavailable:", error));
