import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  connectAuthEmulator,
  type Auth,
  type UserCredential,
} from "firebase/auth";

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
const useEmulator = import.meta.env.VITE_FIREBASE_USE_EMULATOR === "true";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let emulatorConnected = false;

export function isFirebaseClientConfigured(): boolean {
  return Boolean(projectId && apiKey);
}

function getFirebaseAuth(): Auth {
  if (!isFirebaseClientConfigured()) {
    throw new Error("Firebase is not configured");
  }

  if (!app) {
    app =
      getApps()[0] ||
      initializeApp({
        apiKey: apiKey!,
        authDomain: authDomain || "localhost",
        projectId: projectId!,
      });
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
