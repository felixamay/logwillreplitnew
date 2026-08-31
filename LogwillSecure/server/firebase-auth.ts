import type { Express } from "express";
import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { storage } from "./storage";
import { User } from "@shared/schema";

function usingEmulator(): boolean {
  return Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
}

export function isFirebaseAuthConfigured(): boolean {
  if (usingEmulator()) {
    return true;
  }
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

function getFirebaseApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || "demo-logwill";

  if (usingEmulator()) {
    return initializeApp({ projectId });
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    }),
    projectId,
  });
}

function publicUser(user: User) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    userRole: user.userRole,
  };
}

async function findOrCreateFirebaseUser(decoded: {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}): Promise<User> {
  const firebaseId = `firebase:${decoded.uid}`;
  const existingById = await storage.getUser(firebaseId);
  if (existingById) {
    return existingById;
  }

  if (decoded.email) {
    const existingByEmail = await storage.getUserByEmail(decoded.email);
    if (existingByEmail) {
      return existingByEmail;
    }
  }

  const nameParts = (decoded.name || "").trim().split(/\s+/);
  const emailPrefix = decoded.email?.split("@")[0] || `user${decoded.uid.slice(0, 8)}`;
  let username = emailPrefix.replace(/[^a-zA-Z0-9._-]/g, "") || `fbuser`;
  let suffix = 0;
  while (await storage.getUserByUsername(username)) {
    suffix += 1;
    username = `${emailPrefix}${suffix}`;
  }

  const user = await storage.createUser({
    id: firebaseId,
    username,
    email: decoded.email || null,
    password: "!",
    firstName: nameParts[0] || null,
    lastName: nameParts.slice(1).join(" ") || null,
    profileImageUrl: decoded.picture || null,
  });

  try {
    await storage.updateUser(user.id, {
      subscriptionPlan: "free",
      subscriptionStatus: "active",
      approved: true,
    });
    user.subscriptionPlan = "free";
    user.subscriptionStatus = "active";
    user.approved = true;
  } catch (err) {
    console.error("Failed to assign free plan to Firebase user:", err);
  }

  return user;
}

export function setupFirebaseAuth(app: Express) {
  app.get("/api/firebase-status", (_req, res) => {
    res.json({
      projectId: process.env.FIREBASE_PROJECT_ID || "logwill",
      authConfigured: isFirebaseAuthConfigured(),
      usingEmulator: usingEmulator(),
      hosting: {
        site: "logwill",
        url: "https://logwill.web.app",
        firebaseAppUrl: "https://logwill.firebaseapp.com",
        customDomains: ["logwill.com", "www.logwill.com"],
        webAppId: "1:740629194424:web:a59d11cc510956ae66f64d",
      },
    });
  });

  if (!isFirebaseAuthConfigured()) {
    console.warn(
      "Firebase Auth is not configured. Set FIREBASE_PROJECT_ID plus a service account, or FIREBASE_AUTH_EMULATOR_HOST for local.",
    );
    return;
  }

  getFirebaseApp();
  console.log(
    usingEmulator()
      ? `Firebase Auth emulator: ${process.env.FIREBASE_AUTH_EMULATOR_HOST}`
      : `Firebase Auth enabled for project ${process.env.FIREBASE_PROJECT_ID}`,
  );

  app.post("/api/auth/firebase", async (req, res, next) => {
    try {
      const idToken = req.body?.idToken;
      if (!idToken || typeof idToken !== "string") {
        return res.status(400).json({ message: "idToken is required" });
      }

      const decoded = await getAuth().verifyIdToken(idToken);
      const user = await findOrCreateFirebaseUser({
        uid: decoded.uid,
        email: decoded.email,
        name: decoded.name,
        picture: decoded.picture,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.json(publicUser(user));
      });
    } catch (error) {
      console.error("Firebase login failed:", error);
      res.status(401).json({ message: "Firebase authentication failed" });
    }
  });
}
