import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import type { Express, Request } from "express";
import memoize from "memoizee";
import { storage } from "./storage";
import { getAppBaseUrl } from "./app-url";

/**
 * Original Replit starter auth: OpenID Connect against https://replit.com/oidc.
 * The product later added username/password in standalone-auth.ts (AuthPage).
 * This module only registers OIDC strategies/routes onto that same Passport session.
 * It does not install a second session store.
 */
export function isReplitAuthConfigured(): boolean {
  return Boolean(process.env.REPL_ID);
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!,
    );
  },
  { maxAge: 3600 * 1000 },
);

async function findOrCreateOidcUser(claims: Record<string, any>) {
  const sub = String(claims["sub"] || "");
  const email = (claims["email"] as string | undefined) || null;

  if (sub) {
    const byId = await storage.getUser(sub);
    if (byId) {
      return byId;
    }
  }

  if (email) {
    const byEmail = await storage.getUserByEmail(email);
    if (byEmail) {
      return byEmail;
    }
  }

  const baseUsername =
    (email ? email.split("@")[0] : null) ||
    (sub ? `replit_${sub.slice(0, 8)}` : `replit_${Date.now()}`);
  let username = baseUsername.replace(/[^a-zA-Z0-9._-]/g, "") || `replituser`;
  let suffix = 0;
  while (await storage.getUserByUsername(username)) {
    suffix += 1;
    username = `${baseUsername}${suffix}`;
  }

  const user = await storage.createUser({
    id: sub || `replit_${Date.now()}`,
    username,
    email,
    password: "!",
    firstName: claims["first_name"] || null,
    lastName: claims["last_name"] || null,
    profileImageUrl: claims["profile_image_url"] || null,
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
    console.error("Failed to assign free plan to Replit OIDC user:", err);
  }

  return user;
}

export async function setupReplitOidc(app: Express): Promise<boolean> {
  if (!process.env.REPL_ID) {
    console.warn(
      "REPL_ID is not set; Replit OpenID login is off. Username/password still works.",
    );
    return false;
  }

  let config: Awaited<ReturnType<typeof getOidcConfig>>;
  try {
    config = await getOidcConfig();
  } catch (err) {
    console.warn("Replit OpenID discovery failed; username/password still works.", err);
    return false;
  }

  const baseUrl = getAppBaseUrl();
  const callbackURL = `${baseUrl}/api/callback`;
  const hosts = new Set<string>([
    ...(process.env.REPLIT_DOMAINS || "")
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean),
    new URL(baseUrl).hostname,
    "localhost",
    "127.0.0.1",
  ]);

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified,
  ) => {
    try {
      const claims = tokens.claims() as Record<string, any>;
      const user = await findOrCreateOidcUser(claims);
      verified(null, user as Express.User);
    } catch (error) {
      verified(error as Error);
    }
  };

  for (const host of hosts) {
    passport.use(
      new Strategy(
        {
          name: `replitauth:${host}`,
          config,
          scope: "openid email profile offline_access",
          callbackURL,
        },
        verify,
      ),
    );
  }

  const pickStrategy = (req: Request) => {
    const named = `replitauth:${req.hostname}`;
    return hosts.has(req.hostname) ? named : `replitauth:${[...hosts][0]}`;
  };

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(pickStrategy(req), {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(pickStrategy(req), {
      successReturnToOrRedirect: "/",
      failureRedirect: "/login",
    })(req, res, next);
  });

  console.log(`Replit OpenID login enabled. Callback: ${callbackURL}`);
  return true;
}
