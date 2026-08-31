/** Public Firebase web SDK config for project `logwill`. Safe to commit (not a secret). */
export const LOGWILL_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCoeCrtVIvnLf5nJN9Z1z0g03OKxxctohA",
  authDomain: "logwill.firebaseapp.com",
  projectId: "logwill",
  storageBucket: "logwill.firebasestorage.app",
  messagingSenderId: "740629194424",
  appId: "1:740629194424:web:a59d11cc510956ae66f64d",
  measurementId: "G-C14EFWJTVQ",
} as const;

export const LOGWILL_HOSTING = {
  projectId: "logwill",
  siteId: "logwill",
  webAppId: "1:740629194424:web:a59d11cc510956ae66f64d",
  hostingUrl: "https://logwill.web.app",
  firebaseAppUrl: "https://logwill.firebaseapp.com",
  customDomains: ["logwill.com", "www.logwill.com"],
} as const;
