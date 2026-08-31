import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User } from "@shared/schema";
import connectPg from "connect-pg-simple";
import { sendPasswordResetEmail, sendWelcomeEmail, sendSupportEmail } from "./email";
import { setupReplitOidc } from "./replitAuth";

declare global {
  namespace Express {
    interface User {
      id: string;
      username?: string;
      email?: string | null;
      firstName?: string | null;
      lastName?: string | null;
      profileImageUrl?: string | null;
      userRole?: string | null;
    }
  }
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string) {
  if (!stored || !stored.includes(".")) {
    return false;
  }
  const [hashed, salt] = stored.split(".");
  if (!hashed || !salt) {
    return false;
  }
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  if (hashedBuf.length !== suppliedBuf.length) {
    return false;
  }
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export async function setupAuth(app: Express) {
  // Session configuration
  const PostgresSessionStore = connectPg(session);
  const sessionStore = new PostgresSessionStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: 7 * 24 * 60 * 60, // 1 week
    tableName: "sessions",
  });

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'lax',
      domain: process.env.COOKIE_DOMAIN || undefined,
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Passport Local Strategy
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false, { message: "Invalid username or password" });
        }
        return done(null, user);
      } catch (error) {
        console.error(`[AUTH] Login error:`, error);
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  const replitOidcReady = await setupReplitOidc(app);
  if (!replitOidcReady) {
    // Original Replit starter used GET /api/login for OpenID. Without REPL_ID,
    // send people to the username/password page (AuthPage).
    app.get("/api/login", (_req, res) => {
      res.redirect("/login");
    });
  }

  // Registration endpoint
  app.post("/api/register", async (req, res, next) => {
    try {
      const { username, email, password, firstName, lastName, phone, country, userRole, referralCode } = req.body;
      console.log("🔵 REGISTRATION DEBUG - Received userRole:", userRole);
      console.log("🔵 REGISTRATION DEBUG - Referral code:", referralCode);
      console.log("🔵 REGISTRATION DEBUG - Phone:", phone);
      console.log("🔵 REGISTRATION DEBUG - Country:", country);
      console.log("🔵 REGISTRATION DEBUG - Full request body:", JSON.stringify({ username, email, firstName, lastName, phone, country, userRole, referralCode }, null, 2));

      // Validate required fields
      if (!phone || !phone.trim()) {
        return res.status(400).json({ message: "Phone number is required" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Generate unique referral code for new user (based on username)
      const newUserReferralCode = username.toLowerCase().replace(/[^a-z0-9]/g, '');

      // Create new user
      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        id: `user_${randomBytes(8).toString("hex")}`,
        username,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone: phone.trim(),
        country: country || "US", // Default to US if not provided
        userRole: userRole || "client",
        referralCode: newUserReferralCode,
        referredBy: referralCode || null, // Store who referred them
      });

      // Assign free plan to new users
      try {
        await storage.updateUser(user.id, {
          subscriptionPlan: "free",
          subscriptionStatus: "active",
          approved: true, // Free users don't need approval
        });
        user.subscriptionPlan = "free";
        user.subscriptionStatus = "active";
        user.approved = true;
        console.log(`Assigned free plan to new user: ${user.username}`);
      } catch (subscriptionError) {
        console.error("Failed to assign free plan to new user:", subscriptionError);
      }

      // If user registered as lawyer, create a lawyer profile
      if (userRole === "lawyer") {
        try {
          await storage.createLawyer({
            id: user.id,
            email: user.email || "",
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            state: "", // They can update this later
            specializations: [], // They can update this later
            isVerified: false, // Admin needs to verify lawyers
          });
        } catch (lawyerError) {
          console.error("Failed to create lawyer profile:", lawyerError);
        }
      }

      // Create referral record if user was referred by someone
      if (referralCode) {
        console.log(`✅ Referral code provided: "${referralCode}" - Looking up referrer...`);
        try {
          const referrer = await storage.getUserByReferralCode(referralCode);
          if (referrer) {
            console.log(`✅ Found referrer: ${referrer.username} (ID: ${referrer.id})`);
            await storage.createReferral({
              referrerId: referrer.id,
              referredId: user.id,
              referralCode: referralCode,
              status: "active",
              totalEarnings: "0.00",
            });
            console.log(`✅ REFERRAL CREATED: ${referrer.username} referred ${user.username}`);
          } else {
            console.log(`❌ Referral code "${referralCode}" not found in database`);
          }
        } catch (referralError) {
          console.error("❌ Failed to create referral record:", referralError);
        }
      } else {
        console.log(`ℹ️  No referral code provided - user signed up directly`);
      }

      // Send welcome email
      try {
        if (user.email) {
          await sendWelcomeEmail(user.email, user.firstName || user.username);
        }
      } catch (emailError) {
        console.error("Failed to send welcome email:", emailError);
      }

      // Log in the user
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          userRole: user.userRole,
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login endpoint with WebAuthn and biometric check
  app.post("/api/login", (req, res, next) => {
    const { username, password } = req.body;
    
    // Use passport to verify credentials
    passport.authenticate("local", async (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      
      try {
        // Admin users bypass additional authentication requirements for faster login
        const isAdmin = user.username === 'admin' || user.email === 'felixames0808@gmail.com';
        
        if (isAdmin) {
          // Fast path for admin users - skip additional auth checks
          req.login(user, (err) => {
            if (err) return next(err);
            res.json({
              id: user.id,
              username: user.username,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              userRole: user.userRole,
            });
          });
          return;
        }

        // For regular users, check if they have any additional auth enabled
        // Use simple checks first before making database calls
        const has2FA = user.twoFactorEnabled || user.is2FAEnabled;
        const hasWebAuthn = user.webauthnEnabled;
        const hasBiometric = user.faceRecognitionEnabled;
        
        // If no additional auth methods, proceed with login immediately
        if (!has2FA && !hasWebAuthn && !hasBiometric) {
          req.login(user, (err) => {
            if (err) return next(err);
            res.json({
              id: user.id,
              username: user.username,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              userRole: user.userRole,
            });
          });
          return;
        }

        // Check available authentication methods for users with additional auth
        const authMethods = [];
        
        if (has2FA) {
          authMethods.push('2fa');
        }
        
        if (hasWebAuthn) {
          authMethods.push('passkey');
        }
        
        if (hasBiometric) {
          authMethods.push('face');
        }
        
        // If multiple methods available, let user choose
        if (authMethods.length > 1) {
          return res.status(200).json({ 
            requiresAuthChoice: true,
            availableMethods: authMethods,
            username: user.username,
            userId: user.id,
            message: "Multiple authentication methods available"
          });
        }
        
        // Single method available - redirect directly
        if (authMethods.includes('2fa')) {
          return res.status(200).json({ 
            requires2FA: true,
            username: user.username,
            userId: user.id,
            message: "Two-factor authentication required"
          });
        }
        
        if (authMethods.includes('passkey')) {
          return res.status(200).json({ 
            requiresWebAuthn: true,
            username: user.username,
            message: "Passkey authentication required for enhanced security"
          });
        }
        
        if (authMethods.includes('face')) {
          return res.status(200).json({ 
            requiresBiometricAuth: true,
            biometricMethods: ['face'],
            username: user.username,
            message: "Face authentication required"
          });
        }
      } catch (error) {
        console.error("Error checking 2FA:", error);
        next(error);
      }
    })(req, res, next);
  });

  // 2FA verification endpoint for login
  app.post("/api/verify-2fa-login", async (req, res) => {
    try {
      const { username, token } = req.body;
      
      if (!username || !token) {
        return res.status(400).json({ message: "Username and token are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(400).json({ message: "Invalid user" });
      }
      
      if (!user.twoFactorEnabled && !user.is2FAEnabled) {
        return res.status(400).json({ message: "Two-factor authentication not enabled" });
      }
      
      if (!user.twoFactorSecret) {
        return res.status(400).json({ message: "Two-factor authentication not properly configured" });
      }
      
      // Import speakeasy dynamically
      const speakeasy = await import("speakeasy");
      
      // Verify the token
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token: token,
        window: 2, // Allow for time drift
      });
      
      if (!verified) {
        return res.status(400).json({ message: "Invalid authentication code" });
      }
      
      // Log the user in after successful 2FA verification
      req.login(user, (err) => {
        if (err) {
          console.error("Login error after 2FA:", err);
          return res.status(500).json({ message: "Login failed after verification" });
        }
        res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          userRole: user.userRole,
        });
      });
    } catch (error) {
      console.error("2FA verification error:", error);
      res.status(500).json({ message: "Two-factor authentication verification failed" });
    }
  });

  // Handle authentication method selection
  app.post("/api/select-auth-method", async (req, res) => {
    try {
      const { username, method } = req.body;
      
      if (!username || !method) {
        return res.status(400).json({ message: "Username and method are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(400).json({ message: "Invalid user" });
      }
      
      // Admin users bypass additional authentication requirements
      const isAdmin = user.username === 'admin' || user.email === 'felixames0808@gmail.com';
      if (isAdmin) {
        return res.status(400).json({ message: "Admin users do not require additional authentication" });
      }
      
      // Validate that the user has the selected method enabled
      const validMethods = [];
      if (user.twoFactorEnabled || user.is2FAEnabled) validMethods.push('2fa');
      if (user.webauthnEnabled) {
        const credentials = await storage.getWebAuthnCredentials(user.id);
        if (credentials && credentials.length > 0) validMethods.push('passkey');
      }
      if (user.faceRecognitionEnabled) validMethods.push('face');
      
      if (!validMethods.includes(method)) {
        return res.status(400).json({ message: "Selected authentication method not available" });
      }
      
      // Return appropriate response based on selected method
      switch (method) {
        case '2fa':
          return res.status(200).json({ 
            requires2FA: true,
            username: user.username,
            userId: user.id,
            message: "Two-factor authentication required"
          });
        case 'passkey':
          return res.status(200).json({ 
            requiresWebAuthn: true,
            username: user.username,
            message: "Passkey authentication required for enhanced security"
          });
        case 'face':
          return res.status(200).json({ 
            requiresBiometricAuth: true,
            biometricMethods: ['face'],
            username: user.username,
            message: "Face authentication required"
          });
        default:
          return res.status(400).json({ message: "Invalid authentication method" });
      }
    } catch (error) {
      console.error("Auth method selection error:", error);
      res.status(500).json({ message: "Authentication method selection failed" });
    }
  });

  // Voice authentication login endpoint
  app.post("/api/voice-auth/login-verify", async (req, res) => {
    try {
      const { username, voiceData } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || !user.voicePrintEnabled) {
        return res.status(400).json({ message: "Voice authentication not enabled for this user" });
      }

      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');
      
      const result = await storage.verifyVoicePrint(user.id, voiceData, ipAddress, userAgent);
      
      if (result.isValid) {
        // Log the user in after successful voice verification
        req.login(user, (err) => {
          if (err) {
            return res.status(500).json({ message: "Login failed after voice verification" });
          }
          res.json({ 
            ...result, 
            user: {
              id: user.id,
              username: user.username,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
            }, 
            message: "Voice authentication successful" 
          });
        });
      } else {
        res.json(result);
      }
    } catch (error) {
      console.error("Error in voice authentication login:", error);
      res.status(500).json({ message: "Voice authentication failed" });
    }
  });

  // Complete biometric login endpoint
  app.post("/api/complete-biometric-login", async (req, res) => {
    try {
      const { username, completedMethods } = req.body;
      
      // Get user by username
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Verify all required methods were completed
      const requiredMethods = [];
      if (user.voicePrintEnabled) requiredMethods.push('voice');
      if (user.faceRecognitionEnabled) requiredMethods.push('face');
      
      const allMethodsCompleted = requiredMethods.every(method => 
        completedMethods.includes(method)
      );
      
      if (!allMethodsCompleted) {
        return res.status(401).json({ 
          message: "Not all required biometric methods completed" 
        });
      }
      
      // Log the user in
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        });
      });
    } catch (error) {
      console.error("Complete biometric login error:", error);
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.sendStatus(200);
      });
    });
  });

  // Handle GET logout (fallback for direct navigation)
  app.get("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.redirect('/');
      });
    });
  });

  // Get current user endpoint
  app.get("/api/auth/user", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const user = req.user as User;
    console.log("AUTH USER DEBUG - Returning user data:", {
      id: user.id,
      username: user.username,
      userRole: user.userRole,
      subscriptionPlan: user.subscriptionPlan,
      subscriptionStatus: user.subscriptionStatus
    });
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth,
      address: user.address,
      subscriptionPlan: user.subscriptionPlan || null,
      subscriptionStatus: user.subscriptionStatus || null,
      userRole: user.userRole,
    });
  });

  // DEBUG: Endpoint to fix user role
  app.post("/api/debug/fix-user-role", async (req, res) => {
    try {
      const { userId, newRole } = req.body;
      console.log("DEBUG - Fixing user role:", { userId, newRole });
      
      await storage.updateUser(userId, { userRole: newRole });
      const updatedUser = await storage.getUser(userId);
      
      res.json({ 
        success: true, 
        message: `User ${userId} role updated to ${newRole}`,
        user: updatedUser 
      });
    } catch (error) {
      console.error("Error fixing user role:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Password reset request
  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal whether the email exists for security
        return res.json({ message: "If an account with this email exists, a password reset link has been sent." });
      }

      // Generate reset token
      const resetToken = randomBytes(32).toString("hex");
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now
      
      // Save reset token to user  
      await storage.updateUser(user.id, {
        resetToken: resetToken as any,
        resetTokenExpiry: resetTokenExpiry as any,
      });

      // Send password reset email
      const emailSent = await sendPasswordResetEmail(user.email!, resetToken, user.firstName || user.username);
      
      if (emailSent) {
        res.json({ message: "If an account with this email exists, a password reset link has been sent." });
      } else {
        console.error("Failed to send password reset email");
        res.status(500).json({ message: "Failed to send password reset email" });
      }
    } catch (error) {
      console.error("Password reset request error:", error);
      res.status(500).json({ message: "Password reset request failed" });
    }
  });

  // Password reset confirmation
  app.post("/api/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      const user = await storage.getUserByResetToken(token);
      if (!user || !(user as any).resetTokenExpiry || new Date() > (user as any).resetTokenExpiry) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update password and clear reset token
      await storage.updateUser(user.id, {
        password: hashedPassword,
        resetToken: null as any,
        resetTokenExpiry: null as any,
      });

      res.json({ message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ message: "Password reset failed" });
    }
  });


}

// Middleware to protect routes
export const isAuthenticated = (req: any, res: any, next: any) => {
  console.log("AUTH MIDDLEWARE - isAuthenticated() result:", req.isAuthenticated());
  console.log("AUTH MIDDLEWARE - req.user:", req.user ? "exists" : "missing");
  console.log("AUTH MIDDLEWARE - req.sessionID:", req.sessionID);
  
  if (!req.isAuthenticated()) {
    console.log("AUTH MIDDLEWARE - Authentication failed, returning 401");
    return res.status(401).json({ message: "Unauthorized" });
  }
  console.log("AUTH MIDDLEWARE - Authentication successful");
  next();
};