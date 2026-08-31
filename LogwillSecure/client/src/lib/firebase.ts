import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  connectAuthEmulator,
  type Auth,
  type UserCredential,
} from "firebase/auth";
import { LOGWILL_FIREBASE_CONFIG } from "./firebase-config";

const useEmulator = import.meta.env.VITE_FIREBASE_USE_EMULATOR === "true";

function clientConfig() {
  return {
    apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) || LOGWILL_FIREBASE_CONFIG.apiKey,
    authDomain:
      (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) || LOGWILL_FIREBASE_CONFIG.authDomain,
    projectId:
      (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) || LOGWILL_FIREBASE_CONFIG.projectId,
    storageBucket: LOGWILL_FIREBASE_CONFIG.storageBucket,
    messagingSenderId: LOGWILL_FIREBASE_CONFIG.messagingSenderId,
    appId: LOGWILL_FIREBASE_CONFIG.appId,
    measurementId: LOGWILL_FIREBASE_CONFIG.measurementId,
  };
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let emulatorConnected = false;

export function isFirebaseClientConfigured(): boolean {
  const config = clientConfig();
  return Boolean(config.apiKey && config.projectId && config.appId);
}

function getFirebaseAuth(): Auth {
  if (!isFirebaseClientConfigured()) {
    throw new Error("Firebase is not configured");
  }

  const config = clientConfig();

  if (!app) {
    app = getApps()[0] || initializeApp(config);
  }

  if (!auth) {
    auth = getAuth(app);
    if (useEmulator && !emulatorConnected) {
      try {
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      } catch {
        // Already connected during HMR
      }
      emulatorConnected = true;
    }
  }

  return auth;
}

export async function signInWithGoogle(): Promise<UserCredential> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(getFirebaseAuth(), provider);
}

export async function getFirebaseIdToken(credential: UserCredential): Promise<string> {
  return credential.user.getIdToken();
}
