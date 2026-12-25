// Firebase setup for the Sir Snow Portfolio website
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";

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

// Analytics is only started in browsers where Firebase reports support.
if (await isSupported()) {
  getAnalytics(app);
}
