import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { db } from "./db";
import { sql, and, eq, inArray } from "drizzle-orm";
import { users } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./standalone-auth";
import { webauthnService } from "./webauthn";
import { sendSupportEmail, sendEmail } from "./email";
import { sendMail, sendTestMail } from "./lib/mailer";
import { createResetToken, hashToken, isTokenExpired, generatePasswordResetEmail } from "./lib/password-reset";
import { checkRateLimit } from "./lib/rate-limiter";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { 
  insertBeneficiarySchema,
  insertPropertySchema,
  insertEmergencyContactSchema,
  insertWillInstructionsSchema,
  updateUserProfileSchema,
  insertDigitalAccountSchema,
  insertLastKnownLocationSchema,
  insertVideoWillSchema,
  insertConditionalBequestSchema,
  insertMedicalInformationSchema,
  insertBankAccountSchema,
  insertCryptoWalletSchema,
  insertInvestmentHoldingSchema,
  lawyers,
  clientLawyerAssignments,
  subscriptions,
  subscriptionLimits,
  usageTracking,
  paymentMethods,
  beneficiaries,
  properties,
  documents,
  willInstructions,
  referrals,
  commissions,
  payouts,
  securityQuestions,
  type User
} from "@shared/schema";
import { 
  enableMaintenanceMode, 
  disableMaintenanceMode, 
  addAllowedIP, 
  removeAllowedIP, 
  getMaintenanceStatus 
} from "./maintenance";
import multer from "multer";
import path from "path";
import fs from "fs";
import Stripe from "stripe";

// Stripe is required for checkout; local/Cursor can boot without a key.
if (!process.env.STRIPE_SECRET_KEY) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
  }
  console.warn(
    "STRIPE_SECRET_KEY is not set — billing routes will fail until it is configured",
  );
}
const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_test_placeholder_not_configured",
);
const stripeApi = stripe as any;

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 1000 * 1024 * 1024, // 1000MB (1GB) limit for videos
  },
  fileFilter: (req, file, cb) => {
    // Allow images, documents, and videos
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|webm|mp4|mov|avi|mkv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    // Check MIME types for both documents and videos
    const allowedMimeTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
      'application/pdf', 
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'video/webm', 'video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'
    ];
    const mimetypeAllowed = allowedMimeTypes.some(type => file.mimetype.includes(type));
    
    if (mimetypeAllowed || extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, documents, and videos are allowed'));
    }
  }
});

// Middleware to check if user has an active subscription
async function requireActiveSubscription(req: any, res: any, next: any) {
  try {
    const userId = req.user.id;
    
    // Check for active subscription in subscriptions table (Stripe)
    const subscriptionResults = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          inArray(subscriptions.status, ['active', 'trialing'])
        )
      );

    // Also check users table for manual subscriptions (admin, etc)
    const [userRecord] = await db
      .select({
        subscriptionPlan: users.subscriptionPlan,
        subscriptionStatus: users.subscriptionStatus
      })
      .from(users)
      .where(eq(users.id, userId))
      .execute();

    const hasUserTableSubscription = userRecord?.subscriptionPlan !== null && 
                                      userRecord?.subscriptionStatus === 'active';

    // User has subscription if EITHER table shows active subscription
    const hasSubscription = subscriptionResults.length > 0 || hasUserTableSubscription;

    if (!hasSubscription) {
      return res.status(402).json({ 
        message: "Active subscription required",
        code: "SUBSCRIPTION_REQUIRED"
      });
    }

    // Attach subscription to request for later use
    req.subscription = subscriptionResults[0] || {
      planName: userRecord?.subscriptionPlan,
      status: userRecord?.subscriptionStatus
    };
    next();
  } catch (error) {
    console.error("Error checking subscription:", error);
    res.status(500).json({ message: "Error verifying subscription" });
  }
}

// Helper function to check if user has exceeded plan limits
async function checkPlanLimit(userId: string, planName: string, resourceType: 'wills' | 'beneficiaries' | 'properties' | 'documents'): Promise<{ allowed: boolean; message?: string }> {
  try {
    // Get plan limits
    const [planLimits] = await db
      .select()
      .from(subscriptionLimits)
      .where(eq(subscriptionLimits.planName, planName))
      .execute();

    if (!planLimits) {
      return { allowed: false, message: "Plan not found" };
    }

    // Get current count based on resource type
    let currentCount = 0;
    let maxLimit = 0;
    let resourceName = '';

    switch (resourceType) {
      case 'beneficiaries':
        [{ count: currentCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(beneficiaries)
          .where(eq(beneficiaries.userId, userId))
          .execute();
        maxLimit = planLimits.maxBeneficiaries || 0;
        resourceName = 'beneficiaries';
        break;
      
      case 'properties':
        [{ count: currentCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(properties)
          .where(eq(properties.userId, userId))
          .execute();
        maxLimit = planLimits.maxProperties || 0;
        resourceName = 'properties';
        break;
      
      case 'documents':
        [{ count: currentCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(documents)
          .where(eq(documents.userId, userId))
          .execute();
        maxLimit = planLimits.maxDocuments || 0;
        resourceName = 'documents';
        break;
      
      case 'wills':
        [{ count: currentCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(willInstructions)
          .where(eq(willInstructions.userId, userId))
          .execute();
        maxLimit = planLimits.maxWills || 0;
        resourceName = 'wills';
        break;
    }

    // -1 means unlimited
    if (maxLimit === -1) {
      return { allowed: true };
    }

    // Check if user has exceeded the limit
    if (currentCount >= maxLimit) {
      return { 
        allowed: false, 
        message: `Your ${planName} plan allows up to ${maxLimit} ${resourceName}. Please upgrade to add more.` 
      };
    }

    return { allowed: true };
  } catch (error) {
    console.error("Error checking plan limit:", error);
    return { allowed: false, message: "Error checking plan limits" };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Public routes (no authentication required) - must be before setupAuth
  // Test email configuration endpoint
  // Health check endpoint for deployment monitoring
  app.get(["/api/health", "/api/status"], (req, res) => {
    const healthCheck = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      port: process.env.PORT || '5000',
      pid: process.pid,
      memory: process.memoryUsage(),
      dependencies: {
        database: process.env.DATABASE_URL ? 'configured' : 'not configured',
        auth: 'active',
        uploads: fs.existsSync(uploadDir) ? 'ready' : 'not ready'
      }
    };

    res.status(200).json(healthCheck);
  });

  app.get("/api/test-email-config", (req, res) => {
    res.json({
      hasGmailUser: !!process.env.GMAIL_USER,
      hasGmailPassword: !!process.env.GMAIL_APP_PASSWORD,
      gmailUser: process.env.GMAIL_USER ? process.env.GMAIL_USER.substring(0, 3) + '***' : 'Not set'
    });
  });

  // ONE-TIME ADMIN CREATION ENDPOINT
  // This endpoint creates the admin account for production
  // It can only be used once - when no admin users exist
  app.post("/api/setup-admin", async (req, res) => {
    try {
      // Check if any admin users already exist
      const [existingAdmin] = await db
        .select()
        .from(users)
        .where(eq(users.userRole, 'admin'))
        .limit(1);

      if (existingAdmin) {
        return res.status(403).json({ 
          message: "Admin account already exists. This endpoint can only be used once." 
        });
      }

      const { username, email, password, firstName, lastName } = req.body;

      if (!username || !email || !password) {
        return res.status(400).json({ 
          message: "Username, email, and password are required" 
        });
      }

      // Check if username or email already exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const [existingEmail] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Import hashPassword from standalone-auth
      const { hashPassword } = await import('./standalone-auth');
      const hashedPassword = await hashPassword(password);

      // Create admin user
      const [adminUser] = await db
        .insert(users)
        .values({
          id: crypto.randomBytes(8).toString("hex"),
          username,
          email,
          password: hashedPassword,
          firstName: firstName || 'Admin',
          lastName: lastName || 'User',
          userRole: 'admin',
          subscriptionPlan: 'family',
          subscriptionStatus: 'active',
          approved: true,
          referralCode: username.toLowerCase().replace(/[^a-z0-9]/g, ''),
        })
        .returning();

      console.log(`✅ Admin user created successfully: ${username}`);

      res.json({
        success: true,
        message: "Admin account created successfully. You can now login.",
        username: adminUser.username,
        email: adminUser.email
      });
    } catch (error) {
      console.error("Error creating admin user:", error);
      res.status(500).json({ message: "Failed to create admin user" });
    }
  });

  app.post("/api/contact-support", async (req, res) => {
    try {
      console.log("Contact support request received:", req.body);
      const { name, email, subject, message } = req.body;

      if (!name || !email || !subject || !message) {
        return res.status(400).json({ message: "All fields are required" });
      }

      console.log("Attempting to send support email...");
      const emailSent = await sendSupportEmail(email, name, subject, message);
      
      if (emailSent) {
        res.json({ message: "Your support request has been sent successfully. We'll get back to you soon!" });
      } else {
        console.log("Email functionality disabled - logging request instead");
        console.log(`Support Email - From: ${name} (${email}), Subject: ${subject}, Message: ${message}`);
        res.json({ message: "Your support request has been received. We'll get back to you soon!" });
      }
    } catch (error) {
      console.error("Support contact error:", error);
      res.status(500).json({ message: "Support contact failed" });
    }
  });

  // Password Reset Routes (before auth middleware)
  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Normalize email
      const normalizedEmail = email.toLowerCase().trim();
      
      // Rate limiting
      if (!checkRateLimit(clientIP, normalizedEmail)) {
        console.log(`Rate limit exceeded for IP ${clientIP}, email ${normalizedEmail}`);
        // Still return 200 to avoid leaking information
        return res.json({ 
          ok: true, 
          message: "If that email exists in our system, we've sent a password reset link." 
        });
      }

      const user = await storage.getUserByEmail(normalizedEmail);
      
      if (!user) {
        // Don't reveal whether the email exists for security
        return res.json({ 
          ok: true, 
          message: "If that email exists in our system, we've sent a password reset link." 
        });
      }

      // Generate secure reset token
      const { token, hash, expiresAt } = createResetToken();
      
      // Save token hash to database
      await storage.updateUser(user.id, {
        passwordResetTokenHash: hash,
        passwordResetTokenExpiresAt: expiresAt,
      });

      // Build reset URL
      const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
      const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;

      // Generate email content
      const { html, text } = generatePasswordResetEmail(resetUrl, user.firstName || user.username);

      try {
        // Send password reset email
        const result = await sendMail({
          to: normalizedEmail,
          subject: "Reset your Logwill password",
          html,
          text,
        });

        console.log(`Password reset email sent successfully via ${result.provider}:`, result.id);
        
        res.json({ 
          ok: true, 
          message: "If that email exists in our system, we've sent a password reset link." 
        });
      } catch (emailError) {
        console.error('MailerError', emailError);
        
        // Log detailed error but don't expose to user
        const debugId = `debug_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.error(`Email delivery failed [${debugId}]:`, {
          error: emailError instanceof Error ? emailError.message : String(emailError),
          email: normalizedEmail,
          timestamp: new Date().toISOString(),
        });
        
        // Still return success message for security, but include debug header for ops
        res.set('X-Debug-Id', debugId);
        res.json({ 
          ok: true, 
          message: "If that email exists in our system, we've sent a password reset link." 
        });
      }
    } catch (error) {
      console.error("Password reset request error:", error);
      res.status(500).json({ message: "Password reset request failed" });
    }
  });

  app.post("/api/reset-password", async (req, res) => {
    try {
      const { email, token, newPassword } = req.body;

      if (!email || !token || !newPassword) {
        return res.status(400).json({ message: "Email, token, and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      // Normalize email
      const normalizedEmail = email.toLowerCase().trim();
      
      // Look up user
      const user = await storage.getUserByEmail(normalizedEmail);
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      // Check if user has a reset token
      if (!user.passwordResetTokenHash || !user.passwordResetTokenExpiresAt) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      // Check if token is expired
      if (isTokenExpired(user.passwordResetTokenExpiresAt)) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      // Hash the provided token and compare to stored hash
      const providedTokenHash = hashToken(token);
      if (providedTokenHash !== user.passwordResetTokenHash) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      // Import the password functions from standalone-auth
      const standaloneAuth = await import('./standalone-auth');
      const { hashPassword } = standaloneAuth;
      
      // Hash new password using the same method as registration
      const hashedPassword = await hashPassword(newPassword);

      // Update user password and clear reset token
      await storage.updateUser(user.id, {
        password: hashedPassword,
        passwordResetTokenHash: null,
        passwordResetTokenExpiresAt: null,
        // Also clear legacy reset token fields if they exist
        resetToken: null,
        resetTokenExpiry: null,
      });

      console.log(`Password reset successful for user ${user.id}`);
      
      res.json({ ok: true, message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ message: "Password reset failed" });
    }
  });

  // Development-only test endpoint
  if (process.env.NODE_ENV === "development") {
    app.get("/api/_mail-test", async (req, res) => {
      try {
        const result = await sendTestMail();
        res.json({ 
          ok: true, 
          provider: result.provider,
          messageId: result.id,
          message: "Test email sent successfully" 
        });
      } catch (error) {
        console.error("Mail test error:", error);
        res.status(500).json({ 
          ok: false, 
          error: error instanceof Error ? error.message : String(error) 
        });
      }
    });
  }

  // Auth middleware (Passport local + optional Replit OpenID)
  await setupAuth(app);

  // Serve uploaded files statically
  app.use('/uploads', express.static(uploadDir));
  
  // Serve SEO files (sitemap.xml, robots.txt)
  app.use(express.static(path.join(process.cwd(), 'public')));

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // MFA and Security Routes
  app.get('/api/auth/mfa-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      // Admin users bypass biometric requirements in all environments
      const isAdmin = user?.username === 'admin' || user?.email === 'felixames0808@gmail.com';
      
      res.json({
        isTwoFactorEnabled: user?.is2FAEnabled || user?.twoFactorEnabled || false,
        isVoiceBiometricEnabled: user?.voicePrintEnabled || isAdmin,
        isFaceRecognitionEnabled: user?.faceRecognitionEnabled || isAdmin,
        isFingerprintEnabled: user?.webauthnEnabled || isAdmin,
        isAdmin,
      });
    } catch (error) {
      console.error("Error fetching MFA settings:", error);
      res.status(500).json({ message: "Failed to fetch MFA settings" });
    }
  });

  app.post('/api/auth/enable-2fa', isAuthenticated, async (req: any, res) => {
    try {
      const speakeasy = await import("speakeasy");
      const qrcode = await import("qrcode");
      const userId = req.user.id;
      
      // Generate a temporary secret
      const secret = speakeasy.generateSecret({
        name: `Logwill:${req.user.username}`,
        issuer: 'Logwill',
        length: 32
      });

      // Store the temp secret
      await storage.updateUser(userId, {
        twoFactorSecretTemp: secret.base32
      });

      // Generate QR code data URL
      const qrcodeDataUrl = await qrcode.toDataURL(secret.otpauth_url!);

      res.json({
        secret: secret.base32,
        otpauthUrl: secret.otpauth_url,
        qrcodeDataUrl
      });
    } catch (error) {
      console.error("Error enabling 2FA:", error);
      res.status(500).json({ message: "Failed to enable 2FA" });
    }
  });

  app.post('/api/auth/verify-2fa', isAuthenticated, async (req: any, res) => {
    try {
      const speakeasy = await import("speakeasy");
      const { token } = req.body;
      const userId = req.user.id;
      
      if (!token || token.length !== 6) {
        return res.status(400).json({ message: "Invalid token format" });
      }

      const user = await storage.getUser(userId);
      if (!user?.twoFactorSecretTemp) {
        return res.status(400).json({ message: "No pending 2FA setup found" });
      }

      // Verify the token
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecretTemp,
        encoding: 'base32',
        token,
        window: 2 // Allow 1 step before and after current time
      });

      if (verified) {
        // Promote temp secret to active and enable 2FA
        await storage.updateUser(userId, {
          twoFactorSecret: user.twoFactorSecretTemp,
          twoFactorSecretTemp: null,
          is2FAEnabled: true,
          twoFactorEnabled: true,
          twoFASetAt: new Date()
        });

        res.json({ valid: true, message: "2FA enabled successfully" });
      } else {
        res.json({ valid: false, message: "Invalid verification code" });
      }
    } catch (error) {
      console.error("Error verifying 2FA:", error);
      res.status(500).json({ message: "Failed to verify 2FA" });
    }
  });

  app.post('/api/auth/enable-biometric', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { biometricType, biometricData } = req.body;
      
      if (!biometricType || !biometricData) {
        return res.status(400).json({ message: "Biometric type and data are required" });
      }

      await storage.enableBiometric(userId, biometricType, biometricData);
      res.json({ success: true });
    } catch (error) {
      console.error("Error enabling biometric:", error);
      res.status(500).json({ message: "Failed to enable biometric authentication" });
    }
  });

  app.get('/api/auth/security-alerts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const alerts = await storage.getSecurityAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching security alerts:", error);
      res.status(500).json({ message: "Failed to fetch security alerts" });
    }
  });

  // User profile routes
  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const profileData = updateUserProfileSchema.parse(req.body);
      const updatedUser = await storage.updateUserProfile(userId, profileData);
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      res.status(400).json({ message: error.message || "Failed to update profile" });
    }
  });

  // Change password route
  app.post('/api/change-password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters long" });
      }

      // Get current user to verify password
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Import the password functions from standalone-auth
      const standaloneAuth = await import('./standalone-auth');
      const { comparePasswords, hashPassword } = standaloneAuth;
      
      // Verify current password using the same method as login
      const isCurrentPasswordValid = await comparePasswords(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Check if new password is different from current
      const isSamePassword = await comparePasswords(newPassword, user.password);
      if (isSamePassword) {
        return res.status(400).json({ message: "New password must be different from current password" });
      }

      // Hash new password using the same method as registration
      const hashedNewPassword = await hashPassword(newPassword);

      // Update password
      await storage.updateUser(userId, {
        password: hashedNewPassword,
        // Clear any reset tokens when password is manually changed
        passwordResetTokenHash: null,
        passwordResetTokenExpiresAt: null,
        resetToken: null,
        resetTokenExpiry: null,
      });

      console.log(`Password changed successfully for user ${userId}`);
      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // Beneficiaries routes - require subscription
  app.get('/api/beneficiaries', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const beneficiaries = await storage.getBeneficiaries(userId);
      res.json(beneficiaries);
    } catch (error) {
      console.error("Error fetching beneficiaries:", error);
      res.status(500).json({ message: "Failed to fetch beneficiaries" });
    }
  });

  app.post('/api/beneficiaries', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const planName = req.subscription.planName || req.user.subscriptionPlan;
      
      console.log(`Creating beneficiary for user ${userId}, plan: ${planName}`);
      
      if (!planName) {
        return res.status(400).json({ message: "No subscription plan found" });
      }
      
      // Check if user has exceeded plan limits
      const limitCheck = await checkPlanLimit(userId, planName, 'beneficiaries');
      if (!limitCheck.allowed) {
        console.error(`Plan limit check failed for user ${userId}:`, limitCheck.message);
        return res.status(403).json({ message: limitCheck.message });
      }
      
      const beneficiaryData = insertBeneficiarySchema.parse(req.body);
      const beneficiary = await storage.createBeneficiary(userId, beneficiaryData);
      res.status(201).json(beneficiary);
    } catch (error: any) {
      console.error("Error creating beneficiary:", error);
      res.status(400).json({ message: error.message || "Failed to create beneficiary" });
    }
  });

  app.put('/api/beneficiaries/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const beneficiaryData = insertBeneficiarySchema.partial().parse(req.body);
      const beneficiary = await storage.updateBeneficiary(id, beneficiaryData);
      res.json(beneficiary);
    } catch (error: any) {
      console.error("Error updating beneficiary:", error);
      res.status(400).json({ message: error.message || "Failed to update beneficiary" });
    }
  });

  app.delete('/api/beneficiaries/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBeneficiary(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting beneficiary:", error);
      res.status(500).json({ message: "Failed to delete beneficiary" });
    }
  });

  // Properties routes - require subscription
  app.get('/api/properties', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const properties = await storage.getProperties(userId);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });

  app.post('/api/properties', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const planName = req.subscription.planName || req.user.subscriptionPlan;
      
      if (!planName) {
        return res.status(400).json({ message: "No subscription plan found" });
      }
      
      // Check if user has exceeded plan limits
      const limitCheck = await checkPlanLimit(userId, planName, 'properties');
      if (!limitCheck.allowed) {
        return res.status(403).json({ message: limitCheck.message });
      }
      
      const propertyData = insertPropertySchema.parse(req.body);
      const property = await storage.createProperty(userId, propertyData);
      res.status(201).json(property);
    } catch (error: any) {
      console.error("Error creating property:", error);
      res.status(400).json({ message: error.message || "Failed to create property" });
    }
  });

  app.put('/api/properties/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const propertyData = insertPropertySchema.partial().parse(req.body);
      const property = await storage.updateProperty(id, propertyData);
      res.json(property);
    } catch (error: any) {
      console.error("Error updating property:", error);
      res.status(400).json({ message: error.message || "Failed to update property" });
    }
  });

  app.delete('/api/properties/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProperty(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting property:", error);
      res.status(500).json({ message: "Failed to delete property" });
    }
  });

  // Emergency contacts routes - require subscription
  app.get('/api/emergency-contacts', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const contacts = await storage.getEmergencyContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ message: "Failed to fetch emergency contacts" });
    }
  });

  app.post('/api/emergency-contacts', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const contactData = insertEmergencyContactSchema.parse(req.body);
      const contact = await storage.createEmergencyContact(userId, contactData);
      res.status(201).json(contact);
    } catch (error: any) {
      console.error("Error creating emergency contact:", error);
      res.status(400).json({ message: error.message || "Failed to create emergency contact" });
    }
  });

  app.put('/api/emergency-contacts/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const contactData = insertEmergencyContactSchema.partial().parse(req.body);
      const contact = await storage.updateEmergencyContact(id, contactData);
      res.json(contact);
    } catch (error: any) {
      console.error("Error updating emergency contact:", error);
      res.status(400).json({ message: error.message || "Failed to update emergency contact" });
    }
  });

  app.delete('/api/emergency-contacts/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteEmergencyContact(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting emergency contact:", error);
      res.status(500).json({ message: "Failed to delete emergency contact" });
    }
  });

  // Documents routes - require subscription
  app.get('/api/documents', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const documents = await storage.getDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post('/api/documents', isAuthenticated, requireActiveSubscription, upload.single('file'), async (req: any, res) => {
    try {
      const userId = req.user.id;
      const planName = req.subscription.planName || req.user.subscriptionPlan;
      
      if (!planName) {
        return res.status(400).json({ message: "No subscription plan found" });
      }
      
      // Check if user has exceeded plan limits
      const limitCheck = await checkPlanLimit(userId, planName, 'documents');
      if (!limitCheck.allowed) {
        return res.status(403).json({ message: limitCheck.message });
      }
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const documentData = {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        category: req.body.category || "general",
        description: req.body.description || "",
      };

      const document = await storage.createDocument(userId, documentData);
      res.status(201).json(document);
    } catch (error: any) {
      console.error("Error uploading document:", error);
      res.status(400).json({ message: error.message || "Failed to upload document" });
    }
  });

  app.get('/api/documents/:id/download', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const document = await storage.getDocument(id);
      
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const filePath = path.join(uploadDir, document.fileName);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      res.download(filePath, document.originalName);
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const document = await storage.getDocument(id);
      
      if (document) {
        // Delete physical file
        const filePath = path.join(uploadDir, document.fileName);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Document forwarding to lawyer endpoint
  app.post('/api/documents/:id/forward', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const { lawyerId } = req.body;
      const userId = req.user.id;

      // Verify document exists and belongs to user
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      if (document.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Verify lawyer exists and is assigned to client
      const assignment = await storage.getClientAssignment(userId, lawyerId);
      if (!assignment || assignment.status !== 'active') {
        return res.status(400).json({ message: "No active assignment with this lawyer" });
      }

      // Create or update document review record
      await storage.createDocumentReview(documentId, lawyerId);
      
      res.json({ message: "Document forwarded successfully" });
    } catch (error) {
      console.error("Error forwarding document:", error);
      res.status(500).json({ message: "Failed to forward document" });
    }
  });

  // Will instructions routes - require active subscription
  app.get('/api/will-instructions', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const instructions = await storage.getWillInstructions(userId);
      res.json(instructions);
    } catch (error) {
      console.error("Error fetching will instructions:", error);
      res.status(500).json({ message: "Failed to fetch will instructions" });
    }
  });

  app.post('/api/will-instructions', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const planName = req.subscription.planName || req.user.subscriptionPlan;
      
      if (!planName) {
        return res.status(400).json({ message: "No subscription plan found" });
      }
      
      // Check if user has exceeded plan limits for wills (only when creating new)
      const existingWill = await storage.getWillInstructions(userId);
      if (!existingWill) {
        const limitCheck = await checkPlanLimit(userId, planName, 'wills');
        if (!limitCheck.allowed) {
          return res.status(403).json({ message: limitCheck.message });
        }
      }
      
      const instructionsData = insertWillInstructionsSchema.parse(req.body);
      const instructions = await storage.createOrUpdateWillInstructions(userId, instructionsData);
      res.json(instructions);
    } catch (error: any) {
      console.error("Error saving will instructions:", error);
      res.status(400).json({ message: error.message || "Failed to save will instructions" });
    }
  });

  app.post('/api/will-instructions/sign', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { signatureData } = req.body;
      
      if (!signatureData) {
        return res.status(400).json({ message: "Signature data is required" });
      }

      const instructions = await storage.signWillInstructions(userId, signatureData);
      res.json(instructions);
    } catch (error: any) {
      console.error("Error signing will instructions:", error);
      res.status(400).json({ message: error.message || "Failed to sign will instructions" });
    }
  });

  // Notifications routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.markNotificationAsRead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.delete('/api/notifications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteNotification(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  // Analytics routes for dashboard
  app.get('/api/analytics/estate-summary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const summary = await storage.getEstateSummary(userId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching estate summary:", error);
      res.status(500).json({ message: "Failed to fetch estate summary" });
    }
  });

  // Settings routes
  app.put('/api/settings/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const settings = req.body;
      await storage.updateNotificationSettings(userId, settings);
      res.json({ message: "Notification settings updated" });
    } catch (error: any) {
      console.error("Error updating notification settings:", error);
      res.status(400).json({ message: error.message || "Failed to update notification settings" });
    }
  });

  app.put('/api/settings/two-factor', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { enabled } = req.body;
      await storage.updateTwoFactorSetting(userId, enabled);
      res.json({ message: "Two-factor authentication updated" });
    } catch (error: any) {
      console.error("Error updating 2FA setting:", error);
      res.status(400).json({ message: error.message || "Failed to update 2FA setting" });
    }
  });

  // Digital accounts routes
  app.get('/api/digital-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accounts = await storage.getDigitalAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching digital accounts:", error);
      res.status(500).json({ message: "Failed to fetch digital accounts" });
    }
  });

  app.post('/api/digital-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accountData = insertDigitalAccountSchema.parse(req.body);
      const account = await storage.createDigitalAccount(userId, accountData);
      res.status(201).json(account);
    } catch (error: any) {
      console.error("Error creating digital account:", error);
      res.status(400).json({ message: error.message || "Failed to create digital account" });
    }
  });

  app.put('/api/digital-accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const accountData = insertDigitalAccountSchema.partial().parse(req.body);
      const account = await storage.updateDigitalAccount(id, accountData);
      res.json(account);
    } catch (error: any) {
      console.error("Error updating digital account:", error);
      res.status(400).json({ message: error.message || "Failed to update digital account" });
    }
  });

  app.delete('/api/digital-accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDigitalAccount(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting digital account:", error);
      res.status(500).json({ message: "Failed to delete digital account" });
    }
  });

  // Last known location routes
  app.get('/api/last-known-locations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const locations = await storage.getLastKnownLocations(userId);
      res.json(locations);
    } catch (error) {
      console.error("Error fetching last known locations:", error);
      res.status(500).json({ message: "Failed to fetch last known locations" });
    }
  });

  app.post('/api/last-known-locations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const locationData = insertLastKnownLocationSchema.parse(req.body);
      const location = await storage.createLastKnownLocation(userId, locationData);
      res.status(201).json(location);
    } catch (error: any) {
      console.error("Error creating last known location:", error);
      res.status(400).json({ message: error.message || "Failed to create last known location" });
    }
  });

  app.put('/api/last-known-locations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const locationData = insertLastKnownLocationSchema.partial().parse(req.body);
      const location = await storage.updateLastKnownLocation(id, locationData);
      res.json(location);
    } catch (error: any) {
      console.error("Error updating last known location:", error);
      res.status(400).json({ message: error.message || "Failed to update last known location" });
    }
  });

  app.delete('/api/last-known-locations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLastKnownLocation(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting last known location:", error);
      res.status(500).json({ message: "Failed to delete last known location" });
    }
  });

  // Debug endpoint for production troubleshooting
  app.get('/api/debug/users', async (req, res) => {
    try {
      const userCount = await db.select({ count: sql<number>`count(*)` }).from(users);
      const recentUsers = await db.select({ 
        id: users.id, 
        username: users.username, 
        email: users.email,
        createdAt: users.createdAt 
      }).from(users).orderBy(users.createdAt).limit(5);
      
      res.json({
        environment: process.env.NODE_ENV || 'development',
        userCount: userCount[0].count,
        recentUsers,
        databaseUrl: process.env.DATABASE_URL ? 'Set' : 'Not Set',
        sessionSecret: process.env.SESSION_SECRET ? 'Set' : 'Not Set'
      });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Lawyer Portal routes
  app.get('/api/lawyers/search', async (req, res) => {
    try {
      const { state, specialization } = req.query;
      const lawyers = await storage.searchLawyers({ 
        state: state as string, 
        specialization: specialization as string 
      });
      res.json(lawyers);
    } catch (error) {
      console.error("Error searching lawyers:", error);
      res.status(500).json({ message: "Failed to search lawyers" });
    }
  });

  app.post('/api/lawyers', async (req, res) => {
    try {
      const lawyer = await storage.createLawyer(req.body);
      res.status(201).json(lawyer);
    } catch (error) {
      console.error("Error creating lawyer:", error);
      res.status(500).json({ message: "Failed to create lawyer profile" });
    }
  });

  app.get('/api/lawyers/:id', async (req, res) => {
    try {
      const lawyer = await storage.getLawyer(req.params.id);
      if (!lawyer) {
        return res.status(404).json({ message: "Lawyer not found" });
      }
      res.json(lawyer);
    } catch (error) {
      console.error("Error fetching lawyer:", error);
      res.status(500).json({ message: "Failed to fetch lawyer" });
    }
  });

  // Get lawyer's assigned cases
  app.get("/api/lawyer/assignments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      console.log("LAWYER ASSIGNMENTS API - User ID:", userId);
      
      // Verify user is a lawyer
      const lawyer = await storage.getLawyer(userId);
      if (!lawyer) {
        console.log("LAWYER ASSIGNMENTS API - No lawyer profile found for user:", userId);
        return res.status(403).json({ 
          message: "Access denied - lawyer profile not found",
          userId: userId 
        });
      }
      
      console.log("LAWYER ASSIGNMENTS API - Lawyer profile found:", lawyer.email);
      const assignments = await storage.getLawyerAssignments(userId);
      console.log("LAWYER ASSIGNMENTS API - Found assignments:", assignments.length);
      
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching lawyer assignments:", error);
      res.status(500).json({ 
        message: "Failed to fetch assignments",
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.id 
      });
    }
  });

  // Get documents assigned to lawyer for review
  app.get("/api/lawyer/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      console.log("LAWYER DOCUMENTS API - User ID:", userId);
      
      // Verify user is a lawyer
      const lawyer = await storage.getLawyer(userId);
      if (!lawyer) {
        console.log("LAWYER DOCUMENTS API - No lawyer profile found for user:", userId);
        return res.status(403).json({ 
          message: "Access denied - lawyer profile not found",
          userId: userId 
        });
      }
      
      console.log("LAWYER DOCUMENTS API - Lawyer profile found, fetching documents...");
      const documents = await storage.getLawyerDocuments(userId);
      console.log("LAWYER DOCUMENTS API - Found documents:", documents.length);
      
      res.json(documents);
    } catch (error) {
      console.error("Error fetching lawyer documents:", error);
      res.status(500).json({ 
        message: "Failed to fetch documents",
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.id 
      });
    }
  });

  // Get document reviews for lawyer (forwarded documents)
  app.get("/api/lawyer/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Verify user is a lawyer
      const lawyer = await storage.getLawyer(userId);
      if (!lawyer) {
        return res.status(403).json({ 
          message: "Access denied - lawyer profile not found"
        });
      }
      
      const reviews = await storage.getLawyerReviews(userId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching document reviews:", error);
      res.status(500).json({ 
        message: "Failed to fetch document reviews",
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Client-Lawyer Assignment routes
  app.get('/api/client/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const clientId = req.user.id;
      const assignments = await storage.getClientAssignments(clientId);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching client assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post('/api/client/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const clientId = req.user.id;
      const assignment = await storage.createAssignment({
        ...req.body,
        clientId
      });
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: "Failed to create assignment" });
    }
  });

  app.put('/api/assignments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const assignment = await storage.updateAssignment(id, req.body);
      res.json(assignment);
    } catch (error) {
      console.error("Error updating assignment:", error);
      res.status(500).json({ message: "Failed to update assignment" });
    }
  });

  // Document Review routes
  app.get('/api/documents/:id/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const reviews = await storage.getDocumentReviews(documentId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching document reviews:", error);
      res.status(500).json({ message: "Failed to fetch document reviews" });
    }
  });

  app.post('/api/documents/:id/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const lawyerId = req.user.id;
      const review = await storage.createDocumentReview(documentId, lawyerId);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating document review:", error);
      res.status(500).json({ message: "Failed to create document review" });
    }
  });

  app.put('/api/reviews/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const review = await storage.updateDocumentReview(id, req.body);
      res.json(review);
    } catch (error) {
      console.error("Error updating document review:", error);
      res.status(500).json({ message: "Failed to update document review" });
    }
  });

  // Lawyer-Client Messaging routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const userType = req.query.type || 'client';
      const messages = await storage.getMessages(userId, userType as 'client' | 'lawyer');
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Get unread message count
  app.get('/api/messages/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const userType = req.query.type || 'client';
      const count = await storage.getUnreadMessageCount(userId, userType as 'client' | 'lawyer');
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread message count:", error);
      res.status(500).json({ message: "Failed to fetch unread message count" });
    }
  });

  app.get('/api/conversation/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user.id;
      const receiverId = req.params.userId;
      const conversation = await storage.getConversation(senderId, receiverId);
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user.id;
      const message = await storage.sendMessage({
        ...req.body,
        senderId
      });
      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.put('/api/messages/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const messageId = parseInt(req.params.id);
      await storage.markMessageAsRead(messageId);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  // Financial Integration routes
  
  // Bank Accounts routes
  app.get('/api/bank-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accounts = await storage.getBankAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching bank accounts:", error);
      res.status(500).json({ message: "Failed to fetch bank accounts" });
    }
  });

  app.post('/api/bank-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Validate request body
      const validation = insertBankAccountSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid bank account data", 
          errors: validation.error.issues 
        });
      }
      
      const account = await storage.createBankAccount(userId, validation.data);
      res.status(201).json(account);
    } catch (error) {
      console.error("Error creating bank account:", error);
      res.status(500).json({ message: "Failed to create bank account" });
    }
  });

  app.put('/api/bank-accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const account = await storage.updateBankAccount(id, req.body);
      res.json(account);
    } catch (error) {
      console.error("Error updating bank account:", error);
      res.status(500).json({ message: "Failed to update bank account" });
    }
  });

  app.delete('/api/bank-accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBankAccount(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting bank account:", error);
      res.status(500).json({ message: "Failed to delete bank account" });
    }
  });

  app.post('/api/bank-accounts/:id/sync', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const account = await storage.syncBankAccount(id);
      res.json(account);
    } catch (error) {
      console.error("Error syncing bank account:", error);
      res.status(500).json({ message: "Failed to sync bank account" });
    }
  });

  // Blockchain Wallet (ETH Purchases) routes
  app.get('/api/blockchain-wallet/purchases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const purchases = await storage.getEthPurchases(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching ETH purchases:", error);
      res.status(500).json({ message: "Failed to fetch ETH purchases" });
    }
  });

  app.get('/api/blockchain-wallet/balance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const purchases = await storage.getEthPurchases(userId);
      const totalEth = purchases.reduce((sum, p) => sum + parseFloat(p.amountEth || "0"), 0);
      const totalUsd = purchases.reduce((sum, p) => sum + parseFloat(p.amountUsd || "0"), 0);
      // Use first purchase wallet address as the estate wallet address
      const walletAddress = purchases.length > 0 ? purchases[purchases.length - 1].walletAddress : null;
      res.json({ totalEth: totalEth.toFixed(18), totalUsd: totalUsd.toFixed(2), walletAddress });
    } catch (error) {
      console.error("Error fetching ETH balance:", error);
      res.status(500).json({ message: "Failed to fetch ETH balance" });
    }
  });

  app.post('/api/blockchain-wallet/purchase', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { amountUsd, amountEth, ethPriceUsd, note, walletAddress } = req.body;
      if (!amountUsd || !amountEth || !ethPriceUsd) {
        return res.status(400).json({ message: "amountUsd, amountEth, and ethPriceUsd are required" });
      }
      const purchase = await storage.createEthPurchase(userId, {
        amountUsd: String(amountUsd),
        amountEth: String(amountEth),
        ethPriceUsd: String(ethPriceUsd),
        note: note || null,
        walletAddress: walletAddress || null,
        willAssigned: false,
        status: "completed",
      });
      res.status(201).json(purchase);
    } catch (error) {
      console.error("Error recording ETH purchase:", error);
      res.status(500).json({ message: "Failed to record ETH purchase" });
    }
  });

  app.delete('/api/blockchain-wallet/purchase/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteEthPurchase(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting ETH purchase:", error);
      res.status(500).json({ message: "Failed to delete ETH purchase" });
    }
  });

  app.patch('/api/blockchain-wallet/purchase/:id/will-assign', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const { willAssigned } = req.body;
      const updated = await storage.toggleEthWillAssigned(id, !!willAssigned);
      res.json(updated);
    } catch (error) {
      console.error("Error updating will assignment:", error);
      res.status(500).json({ message: "Failed to update will assignment" });
    }
  });

  // Admin: All blockchain wallet holdings
  app.get('/api/admin/blockchain-wallets', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user as any;
      if (user.userRole !== "admin" && user.username !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const purchases = await storage.getAllEthPurchases();
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching all ETH purchases:", error);
      res.status(500).json({ message: "Failed to fetch blockchain wallet data" });
    }
  });

  // Crypto Wallets routes
  app.get('/api/crypto-wallets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const wallets = await storage.getCryptoWallets(userId);
      res.json(wallets);
    } catch (error) {
      console.error("Error fetching crypto wallets:", error);
      res.status(500).json({ message: "Failed to fetch crypto wallets" });
    }
  });

  app.post('/api/crypto-wallets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Validate request body
      const validation = insertCryptoWalletSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid crypto wallet data", 
          errors: validation.error.issues 
        });
      }
      
      const wallet = await storage.createCryptoWallet(userId, validation.data);
      res.status(201).json(wallet);
    } catch (error) {
      console.error("Error creating crypto wallet:", error);
      res.status(500).json({ message: "Failed to create crypto wallet" });
    }
  });

  app.put('/api/crypto-wallets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const wallet = await storage.updateCryptoWallet(id, req.body);
      res.json(wallet);
    } catch (error) {
      console.error("Error updating crypto wallet:", error);
      res.status(500).json({ message: "Failed to update crypto wallet" });
    }
  });

  app.delete('/api/crypto-wallets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCryptoWallet(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting crypto wallet:", error);
      res.status(500).json({ message: "Failed to delete crypto wallet" });
    }
  });

  // Investment Holdings routes
  app.get('/api/investments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const holdings = await storage.getInvestmentHoldings(userId);
      res.json(holdings);
    } catch (error) {
      console.error("Error fetching investments:", error);
      res.status(500).json({ message: "Failed to fetch investments" });
    }
  });

  app.post('/api/investments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Transform frontend data to match schema
      const quantity = parseFloat(req.body.quantity) || 0;
      const purchasePrice = parseFloat(req.body.purchasePrice) || 0;
      const currentPrice = req.body.currentPrice ? parseFloat(req.body.currentPrice) : purchasePrice;
      
      const costBasis = quantity * purchasePrice;
      const totalValue = quantity * currentPrice;
      const gainLoss = totalValue - costBasis;
      const gainLossPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;
      
      const investmentData = {
        symbol: req.body.symbol,
        securityName: req.body.securityName,
        securityType: req.body.securityType,
        quantity: quantity.toString(),
        currentPrice: currentPrice.toString(),
        totalValue: totalValue.toString(),
        costBasis: costBasis.toString(),
        gainLoss: gainLoss.toString(),
        gainLossPercent: gainLossPercent.toString(),
        currency: "USD",
        lastPriceUpdate: new Date(),
      };
      
      // Validate transformed data
      const validation = insertInvestmentHoldingSchema.safeParse(investmentData);
      if (!validation.success) {
        console.error("Validation errors:", validation.error.issues);
        return res.status(400).json({ 
          message: "Invalid investment data", 
          errors: validation.error.issues 
        });
      }
      
      const holding = await storage.createInvestmentHolding(userId, validation.data);
      res.status(201).json(holding);
    } catch (error: any) {
      console.error("Error creating investment:", error);
      res.status(500).json({ message: error.message || "Failed to create investment" });
    }
  });

  app.put('/api/investments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const holding = await storage.updateInvestmentHolding(id, req.body);
      res.json(holding);
    } catch (error) {
      console.error("Error updating investment:", error);
      res.status(500).json({ message: "Failed to update investment" });
    }
  });

  app.delete('/api/investments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInvestmentHolding(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting investment:", error);
      res.status(500).json({ message: "Failed to delete investment" });
    }
  });

  app.post('/api/investments/sync-prices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const holdings = await storage.syncInvestmentPrices(userId);
      res.json(holdings);
    } catch (error) {
      console.error("Error syncing investment prices:", error);
      res.status(500).json({ message: "Failed to sync investment prices" });
    }
  });

  // Tax Planning routes
  app.get('/api/tax-scenarios', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const scenarios = await storage.getTaxPlanningScenarios(userId);
      res.json(scenarios);
    } catch (error) {
      console.error("Error fetching tax scenarios:", error);
      res.status(500).json({ message: "Failed to fetch tax scenarios" });
    }
  });

  app.post('/api/tax-scenarios', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const scenario = await storage.createTaxPlanningScenario(userId, req.body);
      res.status(201).json(scenario);
    } catch (error) {
      console.error("Error creating tax scenario:", error);
      res.status(500).json({ message: "Failed to create tax scenario" });
    }
  });

  app.delete('/api/tax-scenarios/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTaxPlanningScenario(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting tax scenario:", error);
      res.status(500).json({ message: "Failed to delete tax scenario" });
    }
  });

  app.post('/api/tax-estimate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { estateValue } = req.body;
      
      console.log("Tax estimate request:", { userId, estateValue });
      
      if (!estateValue || isNaN(parseFloat(estateValue))) {
        return res.status(400).json({ message: "Valid estate value is required" });
      }
      
      const estimate = await storage.calculateTaxEstimate(userId, parseFloat(estateValue));
      
      console.log("Tax estimate result:", estimate);
      res.json(estimate);
    } catch (error) {
      console.error("Error calculating tax estimate:", error);
      res.status(500).json({ message: "Failed to calculate tax estimate" });
    }
  });

  // Portfolio Summary route
  app.get('/api/portfolio/summary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const summary = await storage.getPortfolioSummary(userId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching portfolio summary:", error);
      res.status(500).json({ message: "Failed to fetch portfolio summary" });
    }
  });

  // Enhanced tax planning routes
  app.get('/api/tax-optimization', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const portfolioSummary = await storage.getPortfolioSummary(userId);
      const estateValue = portfolioSummary.totalValue || 0;
      
      // Skip calculation if estate value is 0 or very small
      if (estateValue < 1000) {
        return res.json({
          estateValue: 0,
          totalTax: 0,
          effectiveRate: 0,
          netEstate: 0,
          optimizationStrategies: [],
          projections: []
        });
      }
      
      const estimate = await storage.calculateTaxEstimate(userId, estateValue, {
        filingStatus: 'single',
        charitableDeductions: 0,
        otherDeductions: 0,
        taxYear: 2024,
        stateOfResidence: 'federal_only'
      });
      
      res.json(estimate);
    } catch (error) {
      console.error("Error fetching tax optimization:", error);
      res.status(500).json({ message: "Failed to fetch tax optimization data" });
    }
  });

  app.post('/api/tax-scenarios/calculate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { scenarioData } = req.body;
      
      const estimate = await storage.calculateTaxEstimate(userId, parseFloat(scenarioData.estateValue), {
        filingStatus: scenarioData.filingStatus,
        charitableDeductions: parseFloat(scenarioData.charitableDeductions || '0'),
        otherDeductions: parseFloat(scenarioData.otherDeductions || '0'),
        taxYear: parseInt(scenarioData.taxYear || '2024'),
        stateOfResidence: scenarioData.stateOfResidence || 'federal_only'
      });
      
      res.json(estimate);
    } catch (error) {
      console.error("Error calculating scenario:", error);
      res.status(500).json({ message: "Failed to calculate tax scenario" });
    }
  });





  // Face recognition authentication routes
  app.post("/api/face-auth/setup", isAuthenticated, async (req: any, res) => {
    try {
      const { faceData } = req.body;
      
      // Validate that face data is provided and is a valid base64 image
      if (!faceData || typeof faceData !== 'string') {
        return res.status(400).json({ message: "Face data is required" });
      }
      
      // Check if it's a valid data URL (image data)
      if (!faceData.startsWith('data:image/')) {
        return res.status(400).json({ message: "Invalid face image data" });
      }
      
      // Check minimum data size (ensure it's not just an empty image)
      if (faceData.length < 1000) {
        return res.status(400).json({ message: "Face image data too small" });
      }
      
      await storage.setupFaceRecognition(req.user.id, faceData);
      res.json({ message: "Face recognition setup successful" });
    } catch (error) {
      console.error("Error setting up face recognition:", error);
      res.status(500).json({ message: "Failed to setup face recognition" });
    }
  });

  app.post("/api/face-auth/verify", async (req: any, res) => {
    try {
      const { userId, faceData } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');
      
      // Handle both username and user ID for login scenarios
      let actualUserId = userId;
      if (typeof userId === 'string' && !userId.match(/^\d+$/)) {
        // If userId looks like a username, look up the actual user ID
        const user = await storage.getUserByUsername(userId);
        if (!user) {
          return res.status(400).json({ message: "User not found" });
        }
        actualUserId = user.id;
      }
      
      const result = await storage.verifyFaceRecognition(actualUserId, faceData, ipAddress, userAgent);
      res.json(result);
    } catch (error) {
      console.error("Error verifying face recognition:", error);
      res.status(500).json({ message: "Failed to verify face recognition" });
    }
  });

  app.delete("/api/face-auth/disable", isAuthenticated, async (req: any, res) => {
    try {
      await storage.disableFaceRecognition(req.user.id);
      res.json({ message: "Face recognition disabled successfully" });
    } catch (error) {
      console.error("Error disabling face recognition:", error);
      res.status(500).json({ message: "Failed to disable face recognition" });
    }
  });

  app.get("/api/face-auth/status", isAuthenticated, async (req: any, res) => {
    try {
      const status = await storage.getFaceRecognitionStatus(req.user.id);
      res.json(status);
    } catch (error) {
      console.error("Error getting face recognition status:", error);
      res.status(500).json({ message: "Failed to get face recognition status" });
    }
  });

  app.delete("/api/face-auth/disable", isAuthenticated, async (req: any, res) => {
    try {
      await storage.disableFaceRecognition(req.user.id);
      res.json({ message: "Face recognition disabled successfully" });
    } catch (error) {
      console.error("Error disabling face recognition:", error);
      res.status(500).json({ message: "Failed to disable face recognition" });
    }
  });

  app.get("/api/face-auth/history", isAuthenticated, async (req: any, res) => {
    try {
      const history = await storage.getFaceAuthHistory(req.user.id);
      res.json(history);
    } catch (error) {
      console.error("Error getting face auth history:", error);
      res.status(500).json({ message: "Failed to get face auth history" });
    }
  });

  // Fingerprint authentication routes
  app.post("/api/fingerprint-auth/setup", isAuthenticated, async (req: any, res) => {
    try {
      const { fingerprintData } = req.body;
      await storage.setupFingerprint(req.user.id, fingerprintData);
      res.json({ message: "Fingerprint authentication setup successful" });
    } catch (error) {
      console.error("Error setting up fingerprint authentication:", error);
      res.status(500).json({ message: "Failed to setup fingerprint authentication" });
    }
  });

  app.post("/api/fingerprint-auth/verify", async (req: any, res) => {
    try {
      const { userId, fingerprintData } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');
      
      // Handle both username and user ID for login scenarios
      let actualUserId = userId;
      if (typeof userId === 'string' && !userId.match(/^\d+$/)) {
        // If userId looks like a username, look up the actual user ID
        const user = await storage.getUserByUsername(userId);
        if (!user) {
          return res.status(400).json({ message: "User not found" });
        }
        actualUserId = user.id;
      }
      
      const result = await storage.verifyFingerprint(actualUserId, fingerprintData, ipAddress, userAgent);
      res.json(result);
    } catch (error) {
      console.error("Error verifying fingerprint:", error);
      res.status(500).json({ message: "Failed to verify fingerprint" });
    }
  });

  app.get("/api/fingerprint-auth/status", isAuthenticated, async (req: any, res) => {
    try {
      const status = await storage.getFingerprintStatus(req.user.id);
      res.json(status);
    } catch (error) {
      console.error("Error getting fingerprint status:", error);
      res.status(500).json({ message: "Failed to get fingerprint status" });
    }
  });

  app.delete("/api/fingerprint-auth/disable", isAuthenticated, async (req: any, res) => {
    try {
      await storage.disableFingerprint(req.user.id);
      res.json({ message: "Fingerprint authentication disabled successfully" });
    } catch (error) {
      console.error("Error disabling fingerprint authentication:", error);
      res.status(500).json({ message: "Failed to disable fingerprint authentication" });
    }
  });

  app.get("/api/fingerprint-auth/history", isAuthenticated, async (req: any, res) => {
    try {
      const history = await storage.getFingerprintAuthHistory(req.user.id);
      res.json(history);
    } catch (error) {
      console.error("Error getting fingerprint auth history:", error);
      res.status(500).json({ message: "Failed to get fingerprint auth history" });
    }
  });

  // Combined biometric status route
  app.get("/api/biometric-auth/status", isAuthenticated, async (req: any, res) => {
    try {
      const status = await storage.getBiometricStatus(req.user.id);
      res.json(status);
    } catch (error) {
      console.error("Error getting biometric status:", error);
      res.status(500).json({ message: "Failed to get biometric status" });
    }
  });

  // WebAuthn (FIDO2/Passkey) Authentication routes
  app.post('/api/webauthn/register/begin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const username = req.user.username;
      const options = await webauthnService.generateRegistrationOptions(userId, username);
      res.json(options);
    } catch (error) {
      console.error("Error generating registration options:", error);
      res.status(500).json({ message: "Failed to generate registration options" });
    }
  });

  app.post('/api/webauthn/register/finish', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const response = req.body;
      const verification = await webauthnService.verifyRegistration(userId, response);
      
      if (verification.verified) {
        res.json({ 
          verified: true, 
          message: "Passkey registered successfully!",
          credentialID: verification.credentialID 
        });
      } else {
        res.status(400).json({ 
          verified: false, 
          message: verification.error || "Registration failed" 
        });
      }
    } catch (error) {
      console.error("Error verifying registration:", error);
      res.status(500).json({ message: "Registration verification failed" });
    }
  });

  app.post('/api/webauthn/authenticate/begin', async (req, res) => {
    try {
      const { username } = req.body;
      let userId = undefined;
      
      if (username) {
        const user = await storage.getUserByUsername(username);
        userId = user?.id;
      }
      
      const options = await webauthnService.generateAuthenticationOptions(userId);
      res.json(options);
    } catch (error) {
      console.error("Error generating authentication options:", error);
      res.status(500).json({ message: "Failed to generate authentication options" });
    }
  });

  app.post('/api/webauthn/authenticate/finish', async (req, res) => {
    try {
      const { response, username } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const verification = await webauthnService.verifyAuthentication(user.id, response);
      
      if (verification.verified) {
        // Create session for the user
        req.login(user, (err: any) => {
          if (err) {
            console.error("Login error:", err);
            return res.status(500).json({ message: "Login failed" });
          }
          res.json({ 
            verified: true, 
            message: "Authentication successful!",
            user: { id: user.id, username: user.username, email: user.email }
          });
        });
      } else {
        console.error("WebAuthn verification failed:", verification.error);
        res.status(400).json({ 
          verified: false, 
          message: verification.error || "Authentication verification error" 
        });
      }
    } catch (error) {
      console.error("Error verifying authentication:", error);
      res.status(500).json({ message: "Authentication verification failed" });
    }
  });

  app.get('/api/webauthn/credentials', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const credentials = await webauthnService.getUserCredentials(userId);
      res.json(credentials);
    } catch (error) {
      console.error("Error fetching credentials:", error);
      res.status(500).json({ message: "Failed to fetch credentials" });
    }
  });

  app.delete('/api/webauthn/credentials/:credentialId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { credentialId } = req.params;
      const success = await webauthnService.deleteCredential(userId, credentialId);
      
      if (success) {
        res.json({ message: "Credential deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete credential" });
      }
    } catch (error) {
      console.error("Error deleting credential:", error);
      res.status(500).json({ message: "Failed to delete credential" });
    }
  });

  app.get('/api/webauthn/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const status = await storage.getWebAuthnStatus(userId);
      res.json(status);
    } catch (error) {
      console.error("Error fetching WebAuthn status:", error);
      res.status(500).json({ message: "Failed to fetch WebAuthn status" });
    }
  });

  // Video Wills routes (Family plan only)
  app.get('/api/video-wills', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user has Family plan
      const [userRecord] = await db
        .select({ subscriptionPlan: users.subscriptionPlan })
        .from(users)
        .where(eq(users.id, userId))
        .execute();
      
      if (userRecord?.subscriptionPlan !== 'family') {
        return res.status(403).json({ 
          message: "Video wills are only available on the Family plan. Please upgrade to access this feature.",
          requiredPlan: "family"
        });
      }
      
      const videoWills = await storage.getVideoWills(userId);
      res.json(videoWills);
    } catch (error) {
      console.error("Error fetching video wills:", error);
      res.status(500).json({ message: "Failed to fetch video wills" });
    }
  });

  app.post('/api/video-wills', isAuthenticated, requireActiveSubscription, upload.single('video'), async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user has Family plan
      const [userRecord] = await db
        .select({ subscriptionPlan: users.subscriptionPlan })
        .from(users)
        .where(eq(users.id, userId))
        .execute();
      
      if (userRecord?.subscriptionPlan !== 'family') {
        return res.status(403).json({ 
          message: "Video wills are only available on the Family plan. Please upgrade to access this feature.",
          requiredPlan: "family"
        });
      }
      
      const videoFile = req.file;
      
      if (!videoFile) {
        return res.status(400).json({ message: "Video file is required" });
      }

      const videoUrl = `/uploads/${videoFile.filename}`;
      
      const videoWillData = {
        ...req.body,
        videoUrl,
        isTestimonial: req.body.isTestimonial === 'true',
        isExplanatory: req.body.isExplanatory === 'true',
        duration: parseInt(req.body.duration) || null,
      };

      const videoWill = await storage.createVideoWill(userId, videoWillData);
      res.status(201).json(videoWill);
    } catch (error: any) {
      console.error("Error creating video will:", error);
      res.status(400).json({ message: error.message || "Failed to create video will" });
    }
  });

  app.delete('/api/video-wills/:id', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check if user has Family plan
      const [userRecord] = await db
        .select({ subscriptionPlan: users.subscriptionPlan })
        .from(users)
        .where(eq(users.id, userId))
        .execute();
      
      if (userRecord?.subscriptionPlan !== 'family') {
        return res.status(403).json({ 
          message: "Video wills are only available on the Family plan.",
          requiredPlan: "family"
        });
      }
      
      const id = parseInt(req.params.id);
      await storage.deleteVideoWill(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting video will:", error);
      res.status(500).json({ message: "Failed to delete video will" });
    }
  });

  // Conditional Bequests routes
  app.get('/api/conditional-bequests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const bequests = await storage.getConditionalBequests(userId);
      res.json(bequests);
    } catch (error) {
      console.error("Error fetching conditional bequests:", error);
      res.status(500).json({ message: "Failed to fetch conditional bequests" });
    }
  });

  app.post('/api/conditional-bequests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const bequestData = insertConditionalBequestSchema.parse(req.body);
      const bequest = await storage.createConditionalBequest(userId, bequestData);
      res.status(201).json(bequest);
    } catch (error: any) {
      console.error("Error creating conditional bequest:", error);
      res.status(400).json({ message: error.message || "Failed to create conditional bequest" });
    }
  });

  app.put('/api/conditional-bequests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const bequestData = insertConditionalBequestSchema.partial().parse(req.body);
      const bequest = await storage.updateConditionalBequest(id, bequestData);
      res.json(bequest);
    } catch (error: any) {
      console.error("Error updating conditional bequest:", error);
      res.status(400).json({ message: error.message || "Failed to update conditional bequest" });
    }
  });

  app.delete('/api/conditional-bequests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteConditionalBequest(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conditional bequest:", error);
      res.status(500).json({ message: "Failed to delete conditional bequest" });
    }
  });

  // Medical Information routes
  app.get('/api/medical-information', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const medicalInfo = await storage.getMedicalInformation(userId);
      res.json(medicalInfo);
    } catch (error) {
      console.error("Error fetching medical information:", error);
      res.status(500).json({ message: "Failed to fetch medical information" });
    }
  });

  app.post('/api/medical-information', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const medicalData = insertMedicalInformationSchema.parse(req.body);
      const medicalInfo = await storage.createOrUpdateMedicalInformation(userId, medicalData);
      res.status(201).json(medicalInfo);
    } catch (error: any) {
      console.error("Error creating medical information:", error);
      res.status(400).json({ message: error.message || "Failed to create medical information" });
    }
  });

  app.put('/api/medical-information/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const medicalData = insertMedicalInformationSchema.parse(req.body);
      const medicalInfo = await storage.createOrUpdateMedicalInformation(userId, medicalData);
      res.json(medicalInfo);
    } catch (error: any) {
      console.error("Error updating medical information:", error);
      res.status(400).json({ message: error.message || "Failed to update medical information" });
    }
  });

  // Maintenance Mode Admin Control Routes (Admin only)
  const isAdmin = (req: any, res: any, next: any) => {
    if (!req.user || req.user.username !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  };

  // Get maintenance status
  app.get('/api/admin/maintenance/status', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const status = getMaintenanceStatus();
      res.json(status);
    } catch (error) {
      console.error("Error getting maintenance status:", error);
      res.status(500).json({ message: "Failed to get maintenance status" });
    }
  });

  // Enable maintenance mode
  app.post('/api/admin/maintenance/enable', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { message, adminContact } = req.body;
      enableMaintenanceMode(message, adminContact);
      res.json({ message: 'Maintenance mode enabled successfully' });
    } catch (error) {
      console.error("Error enabling maintenance mode:", error);
      res.status(500).json({ message: "Failed to enable maintenance mode" });
    }
  });

  // Disable maintenance mode
  app.post('/api/admin/maintenance/disable', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      disableMaintenanceMode();
      res.json({ message: 'Maintenance mode disabled successfully' });
    } catch (error) {
      console.error("Error disabling maintenance mode:", error);
      res.status(500).json({ message: "Failed to disable maintenance mode" });
    }
  });

  // Add allowed IP
  app.post('/api/admin/maintenance/allow-ip', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { ip } = req.body;
      if (!ip) {
        return res.status(400).json({ message: 'IP address is required' });
      }
      addAllowedIP(ip);
      res.json({ message: `IP ${ip} added to allowed list` });
    } catch (error) {
      console.error("Error adding allowed IP:", error);
      res.status(500).json({ message: "Failed to add allowed IP" });
    }
  });

  // Remove allowed IP
  app.delete('/api/admin/maintenance/allow-ip/:ip', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { ip } = req.params;
      removeAllowedIP(decodeURIComponent(ip));
      res.json({ message: `IP ${ip} removed from allowed list` });
    } catch (error) {
      console.error("Error removing allowed IP:", error);
      res.status(500).json({ message: "Failed to remove allowed IP" });
    }
  });

  // Admin Lawyer Management Routes
  // Get all users for assignment
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { search } = req.query;
      const userSelect = {
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName
      };
      const userList = search
        ? await db.select(userSelect).from(users).where(sql`LOWER(${users.username}) LIKE ${`%${String(search).toLowerCase()}%`} 
          OR LOWER(${users.email}) LIKE ${`%${String(search).toLowerCase()}%`} 
          OR LOWER(CONCAT(${users.firstName}, ' ', ${users.lastName})) LIKE ${`%${String(search).toLowerCase()}%`}`).limit(50)
        : await db.select(userSelect).from(users).limit(50);
      res.json(userList);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  // Get all lawyers
  app.get('/api/admin/lawyers', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { search } = req.query;
      const lawyerList = search
        ? await db.select().from(lawyers).where(sql`LOWER(CONCAT(${lawyers.firstName}, ' ', ${lawyers.lastName})) LIKE ${`%${String(search).toLowerCase()}%`} 
          OR LOWER(${lawyers.email}) LIKE ${`%${String(search).toLowerCase()}%`} 
          OR LOWER(${lawyers.firm}) LIKE ${`%${String(search).toLowerCase()}%`}`).orderBy(lawyers.createdAt)
        : await db.select().from(lawyers).orderBy(lawyers.createdAt);
      res.json(lawyerList);
    } catch (error) {
      console.error("Error fetching lawyers:", error);
      res.status(500).json({ message: 'Failed to fetch lawyers' });
    }
  });

  // Create new lawyer (Admin only)
  app.post('/api/admin/lawyers', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { firstName, lastName, email, firm, state, specializations, isVerified } = req.body;

      if (!firstName || !lastName || !email || !state) {
        return res.status(400).json({ message: 'First name, last name, email, and state are required' });
      }

      // Check if lawyer already exists
      const existing = await db
        .select()
        .from(lawyers)
        .where(sql`LOWER(${lawyers.email}) = ${email.toLowerCase()}`)
        .limit(1);

      if (existing.length > 0) {
        return res.status(400).json({ message: 'A lawyer with this email already exists' });
      }

      const [lawyer] = await db
        .insert(lawyers)
        .values({
          id: crypto.randomUUID(),
          firstName,
          lastName,
          email,
          firm: firm || null,
          state,
          specializations: specializations || [],
          isVerified: isVerified || false,
          barNumber: null // Make this optional for now
        })
        .returning();

      res.status(201).json(lawyer);
    } catch (error) {
      console.error("Error creating lawyer:", error);
      res.status(500).json({ message: 'Failed to create lawyer' });
    }
  });

  // Update lawyer (Admin only)
  app.put('/api/admin/lawyers/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { firstName, lastName, email, firm, state, specializations, isVerified } = req.body;

      const [lawyer] = await db
        .update(lawyers)
        .set({
          firstName,
          lastName,
          email,
          firm: firm || null,
          state,
          specializations: specializations || [],
          isVerified: isVerified || false,
          updatedAt: new Date()
        })
        .where(sql`${lawyers.id} = ${id}`)
        .returning();

      if (!lawyer) {
        return res.status(404).json({ message: 'Lawyer not found' });
      }

      res.json(lawyer);
    } catch (error) {
      console.error("Error updating lawyer:", error);
      res.status(500).json({ message: 'Failed to update lawyer' });
    }
  });

  // Delete lawyer (Admin only)
  app.delete('/api/admin/lawyers/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;

      // First, check if lawyer has any active assignments
      const activeAssignments = await db
        .select()
        .from(clientLawyerAssignments)
        .where(sql`${clientLawyerAssignments.lawyerId} = ${id} AND ${clientLawyerAssignments.status} IN ('pending', 'accepted')`)
        .limit(1);

      if (activeAssignments.length > 0) {
        return res.status(400).json({ message: 'Cannot delete lawyer with active assignments' });
      }

      const [lawyer] = await db
        .delete(lawyers)
        .where(sql`${lawyers.id} = ${id}`)
        .returning();

      if (!lawyer) {
        return res.status(404).json({ message: 'Lawyer not found' });
      }

      res.json({ message: 'Lawyer deleted successfully' });
    } catch (error) {
      console.error("Error deleting lawyer:", error);
      res.status(500).json({ message: 'Failed to delete lawyer' });
    }
  });

  // Get all assignments with client and lawyer details
  app.get('/api/admin/assignments', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const assignments = await db
        .select({
          id: clientLawyerAssignments.id,
          clientId: clientLawyerAssignments.clientId,
          lawyerId: clientLawyerAssignments.lawyerId,
          status: clientLawyerAssignments.status,
          assignedAt: clientLawyerAssignments.assignedAt,
          acceptedAt: clientLawyerAssignments.acceptedAt,
          notes: clientLawyerAssignments.notes,
          client: {
            id: users.id,
            username: users.username,
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName
          },
          lawyer: {
            id: lawyers.id,
            firstName: lawyers.firstName,
            lastName: lawyers.lastName,
            email: lawyers.email,
            firm: lawyers.firm,
            state: lawyers.state
          }
        })
        .from(clientLawyerAssignments)
        .leftJoin(users, sql`${users.id} = ${clientLawyerAssignments.clientId}`)
        .leftJoin(lawyers, sql`${lawyers.id} = ${clientLawyerAssignments.lawyerId}`)
        .orderBy(clientLawyerAssignments.assignedAt);

      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: 'Failed to fetch assignments' });
    }
  });

  // Create new assignment
  app.post('/api/admin/assignments', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { clientId, lawyerId, notes } = req.body;

      if (!clientId || !lawyerId) {
        return res.status(400).json({ message: 'Client ID and Lawyer ID are required' });
      }

      // Check if assignment already exists
      const existing = await db
        .select()
        .from(clientLawyerAssignments)
        .where(sql`${clientLawyerAssignments.clientId} = ${clientId} AND ${clientLawyerAssignments.lawyerId} = ${lawyerId}`)
        .limit(1);

      if (existing.length > 0) {
        return res.status(400).json({ message: 'Assignment already exists between this client and lawyer' });
      }

      const [assignment] = await db
        .insert(clientLawyerAssignments)
        .values({
          clientId,
          lawyerId,
          status: 'pending',
          notes: notes || 'Admin assigned',
          assignedAt: new Date()
        })
        .returning();

      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: 'Failed to create assignment' });
    }
  });

  // Update assignment status
  app.patch('/api/admin/assignments/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['pending', 'accepted', 'declined', 'terminated'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const updateData: any = { status };
      if (status === 'accepted') {
        updateData.acceptedAt = new Date();
      }

      const [assignment] = await db
        .update(clientLawyerAssignments)
        .set(updateData)
        .where(sql`${clientLawyerAssignments.id} = ${parseInt(id)}`)
        .returning();

      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }

      res.json(assignment);
    } catch (error) {
      console.error("Error updating assignment:", error);
      res.status(500).json({ message: 'Failed to update assignment' });
    }
  });

  // Delete assignment
  app.delete('/api/admin/assignments/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;

      const [assignment] = await db
        .delete(clientLawyerAssignments)
        .where(sql`${clientLawyerAssignments.id} = ${parseInt(id)}`)
        .returning();

      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }

      res.json({ message: 'Assignment deleted successfully' });
    } catch (error) {
      console.error("Error deleting assignment:", error);
      res.status(500).json({ message: 'Failed to delete assignment' });
    }
  });

  // ============================================================
  // STRIPE SUBSCRIPTION ENDPOINTS (from blueprint:javascript_stripe)
  // ============================================================

  // Get subscription limits for all plans
  app.get("/api/subscription-limits", async (req, res) => {
    try {
      const limits = await db.select().from(subscriptionLimits).execute();
      res.json(limits);
    } catch (error: any) {
      console.error("Error fetching subscription limits:", error);
      res.status(500).json({ message: "Error fetching subscription limits: " + error.message });
    }
  });

  // Update subscription limits to new pricing (v3.4.0)
  app.post("/api/admin/update-subscription-pricing", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { secret } = req.body;
      
      if (secret !== 'update-pricing-2025-v3.4') {
        return res.status(403).json({ message: "Invalid secret" });
      }

      // Delete old plans (basic, professional, premium)
      await db.delete(subscriptionLimits)
        .where(inArray(subscriptionLimits.planName, ['basic', 'professional', 'premium']))
        .execute();

      // Insert new plans (free, basic, family)
      await db.insert(subscriptionLimits).values([
        {
          planName: 'free',
          planPrice: '0.00',
          maxWills: 1,
          maxBeneficiaries: 1,
          maxProperties: 1,
          maxEditsPerMonth: 10,
          maxDocuments: 5,
          features: [
            "1 will instruction",
            "1 beneficiary",
            "1 property",
            "1 emergency contact",
            "Basic document storage"
          ]
        },
        {
          planName: 'basic',
          planPrice: '3.00',
          maxWills: 3,
          maxBeneficiaries: 5,
          maxProperties: 3,
          maxEditsPerMonth: 20,
          maxDocuments: 20,
          features: [
            "Up to 3 will instructions",
            "Up to 5 beneficiaries",
            "Up to 3 properties",
            "Up to 3 emergency contacts",
            "All security features",
            "Biometric authentication",
            "2FA protection"
          ]
        },
        {
          planName: 'family',
          planPrice: '9.99',
          maxWills: -1,
          maxBeneficiaries: -1,
          maxProperties: -1,
          maxEditsPerMonth: -1,
          maxDocuments: -1,
          features: [
            "Unlimited everything",
            "All security & biometric features",
            "Advanced analytics",
            "Video wills",
            "Legacy messages",
            "Trust management",
            "24/7 premium support"
          ]
        }
      ]).execute();

      const updatedPlans = await db.select().from(subscriptionLimits).execute();

      res.json({
        success: true,
        message: "Subscription pricing updated successfully to v3.4.0",
        plans: updatedPlans,
        changes: {
          removed: ['basic ($9)', 'professional ($29)', 'premium ($99)'],
          added: ['free ($0)', 'basic ($3)', 'family ($9.99)']
        }
      });
    } catch (error: any) {
      console.error("Error updating subscription pricing:", error);
      res.status(500).json({ message: "Error updating subscription pricing: " + error.message });
    }
  });

  // Seed subscription limits (call this once to populate production database)
  app.post("/api/seed-subscription-limits", isAuthenticated, async (req: any, res) => {
    try {
      // Check if data already exists
      const existing = await db.select().from(subscriptionLimits).execute();
      
      if (existing.length > 0) {
        return res.json({ 
          message: "Subscription limits already exist", 
          count: existing.length,
          plans: existing.map(p => ({ name: p.planName, price: p.planPrice }))
        });
      }

      // Insert the three subscription plans
      await db.insert(subscriptionLimits).values([
        {
          planName: 'free',
          planPrice: '0.00',
          maxWills: 1,
          maxBeneficiaries: 1,
          maxProperties: 1,
          maxEditsPerMonth: 10,
          maxDocuments: 5,
          features: [
            "1 will instruction",
            "1 beneficiary",
            "1 property",
            "1 emergency contact",
            "Basic document storage"
          ]
        },
        {
          planName: 'basic',
          planPrice: '3.00',
          maxWills: 3,
          maxBeneficiaries: 5,
          maxProperties: 3,
          maxEditsPerMonth: 20,
          maxDocuments: 20,
          features: [
            "Up to 3 will instructions",
            "Up to 5 beneficiaries",
            "Up to 3 properties",
            "Up to 3 emergency contacts",
            "All security features",
            "Biometric authentication",
            "2FA protection"
          ]
        },
        {
          planName: 'family',
          planPrice: '9.99',
          maxWills: -1, // unlimited
          maxBeneficiaries: -1,
          maxProperties: -1,
          maxEditsPerMonth: -1,
          maxDocuments: -1,
          features: [
            "Unlimited everything",
            "All security & biometric features",
            "Advanced analytics",
            "Video wills",
            "Legacy messages",
            "Trust management",
            "24/7 premium support"
          ]
        }
      ]).execute();

      res.json({ 
        message: "Subscription limits seeded successfully", 
        count: 3 
      });
    } catch (error: any) {
      console.error("Error seeding subscription limits:", error);
      res.status(500).json({ message: "Error seeding subscription limits: " + error.message });
    }
  });

  // Check if user has active subscription AND is approved
  app.get("/api/subscription-status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Check subscriptions table (Stripe subscriptions)
      const subscriptionResults = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.userId, userId),
            inArray(subscriptions.status, ['active', 'trialing'])
          )
        );

      // Get user's role, approval status, AND subscription info from users table
      let isApproved = false;
      let userRole = null;
      let hasUserTableSubscription = false;
      
      try {
        const [userRecord] = await db
          .select({ 
            approved: users.approved,
            userRole: users.userRole,
            subscriptionPlan: users.subscriptionPlan,
            subscriptionStatus: users.subscriptionStatus
          })
          .from(users)
          .where(eq(users.id, userId))
          .execute();

        userRole = userRecord?.userRole;
        
        // Check if user has active subscription in users table (for admin and manually set subscriptions)
        hasUserTableSubscription = userRecord?.subscriptionPlan !== null && 
                                    userRecord?.subscriptionStatus === 'active';
        
        // Admins bypass approval check
        // Users with subscriptions (either table) are approved if approval column doesn't exist
        isApproved = userRole === 'admin' || userRecord?.approved === true;
      } catch (approvalError: any) {
        // If approval column doesn't exist yet, check user table for subscription
        const [userRecord] = await db
          .select({ 
            userRole: users.userRole,
            subscriptionPlan: users.subscriptionPlan,
            subscriptionStatus: users.subscriptionStatus
          })
          .from(users)
          .where(eq(users.id, userId))
          .execute();
        
        userRole = userRecord?.userRole;
        hasUserTableSubscription = userRecord?.subscriptionPlan !== null && 
                                    userRecord?.subscriptionStatus === 'active';
        
        // If approval system not yet migrated, grant access to admins and users with active subscriptions
        isApproved = userRole === 'admin' || subscriptionResults.length > 0 || hasUserTableSubscription;
      }

      // User has subscription if EITHER the subscriptions table OR users table shows active subscription
      const hasSubscription = subscriptionResults.length > 0 || hasUserTableSubscription;

      res.json({
        hasSubscription,
        subscription: subscriptionResults[0] || null,
        approved: isApproved,
        requiresApproval: hasSubscription && !isApproved
      });
    } catch (error) {
      console.error("Error checking subscription status:", error);
      res.status(500).json({ message: "Error checking subscription status" });
    }
  });

  // Create Stripe subscription for a specific plan
  app.post("/api/create-subscription", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const { planName, billingPeriod = "monthly" } = req.body; // free, basic, family

      console.log("=== SUBSCRIPTION DEBUG START ===");
      console.log("Create subscription request - planName received:", planName);
      console.log("Billing period received:", billingPeriod);
      console.log("User ID:", user?.id);
      console.log("Environment:", process.env.NODE_ENV);

      if (!planName) {
        console.log("ERROR: No planName provided");
        return res.status(400).json({ message: "Plan name is required" });
      }

      const normalizedPlanName = planName.toLowerCase();
      console.log("Normalized plan name:", normalizedPlanName);

      // First, check if subscription_limits table has any data
      const allPlans = await db.select().from(subscriptionLimits).execute();
      console.log("All plans in database:", allPlans.length, "plans found");
      console.log("Plan names:", allPlans.map(p => p.planName).join(", "));

      // Get plan details from subscription_limits table
      const [plan] = await db
        .select()
        .from(subscriptionLimits)
        .where(eq(subscriptionLimits.planName, normalizedPlanName))
        .execute();

      console.log("Plan lookup result:", plan ? `Found ${plan.planName}` : "Not found");
      console.log("=== SUBSCRIPTION DEBUG END ===");

      if (!plan) {
        return res.status(404).json({ 
          message: "Plan not found",
          requestedPlan: normalizedPlanName,
          availablePlans: allPlans.map(p => p.planName)
        });
      }

      // Calculate unit amount based on billing period
      let unitAmount: number;
      const billingInterval: "month" | "year" = billingPeriod === "yearly" ? "year" : "month";
      
      if (billingPeriod === "yearly") {
        // Yearly pricing: Basic $30, Family $99.90
        const yearlyPrices: Record<string, number> = {
          basic: 3000,
          family: 9990,
          free: 0
        };
        unitAmount = yearlyPrices[normalizedPlanName] || 0;
      } else {
        // Monthly pricing
        unitAmount = Math.round(Number(plan.planPrice) * 100);
      }
      
      console.log(`Calculated unit amount for ${billingPeriod}: ${unitAmount} cents`);
      console.log(`Billing interval: ${billingInterval}`);

      // Check if user already has an active Stripe subscription
      const [existingSubscription] = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            sql`${subscriptions.userId} = ${user.id}`,
            sql`${subscriptions.paymentProcessor} = 'stripe'`,
            sql`${subscriptions.status} IN ('active', 'trialing')`
          )
        )
        .execute();

      if (existingSubscription && existingSubscription.planName === planName) {
        // Already on the requested plan, return existing
        return res.json({
          subscriptionId: existingSubscription.subscriptionId,
          clientSecret: null,
          message: 'Already subscribed to this plan'
        });
      }

      if (existingSubscription && existingSubscription.planName !== planName) {
        // Upgrade/downgrade: Update the existing subscription
        const stripeSubscription = await stripeApi.subscriptions.retrieve(existingSubscription.subscriptionId);
        
        // Create new price for the requested plan
        const newPrice = await stripeApi.prices.create({
          currency: "usd",
          unit_amount: unitAmount,
          recurring: { interval: billingInterval },
          product_data: {
            name: `Logwill ${planName.charAt(0).toUpperCase() + planName.slice(1)} Plan`,
          },
        });

        // Update subscription items
        const updatedSubscription = await stripeApi.subscriptions.update(stripeSubscription.id, {
          items: [{
            id: stripeSubscription.items.data[0].id,
            price: newPrice.id,
          }],
          proration_behavior: 'create_prorations',
          expand: ['latest_invoice.payment_intent'],
        });

        // Update database
        await db
          .update(subscriptions)
          .set({
            planName,
            planPrice: plan.planPrice,
            status: updatedSubscription.status,
            currentPeriodStart: updatedSubscription.current_period_start ? new Date(updatedSubscription.current_period_start * 1000) : null,
            currentPeriodEnd: updatedSubscription.current_period_end ? new Date(updatedSubscription.current_period_end * 1000) : null,
            metadata: { priceId: newPrice.id },
            updatedAt: new Date(),
          })
          .where(sql`${subscriptions.id} = ${existingSubscription.id}`)
          .execute();

        // Get payment intent if payment is required
        const invoice = updatedSubscription.latest_invoice as any;
        let paymentIntent = null;
        if (invoice && invoice.payment_intent) {
          paymentIntent = typeof invoice.payment_intent === 'string'
            ? await stripeApi.paymentIntents.retrieve(invoice.payment_intent)
            : invoice.payment_intent;
        }

        return res.json({
          subscriptionId: updatedSubscription.id,
          clientSecret: paymentIntent?.client_secret || null,
          message: 'Plan updated successfully'
        });
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeApi.customers.create({
          email: user.email || undefined,
          name: user.username,
          metadata: { userId: user.id },
        });
        customerId = customer.id;

        // Update user with Stripe customer ID
        await db
          .update(users)
          .set({ stripeCustomerId: customerId })
          .where(sql`${users.id} = ${user.id}`)
          .execute();
      }

      // Create Stripe price object for this plan (or use existing price ID from env)
      // For now, we'll create a dynamic price
      const price = await stripeApi.prices.create({
        currency: "usd",
        unit_amount: unitAmount, // Already calculated with correct period
        recurring: { interval: billingInterval },
        product_data: {
          name: `Logwill ${planName.charAt(0).toUpperCase() + planName.slice(1)} Plan`,
        },
      });

      // Create Stripe subscription
      const subscription = await stripeApi.subscriptions.create({
        customer: customerId,
        items: [{ price: price.id }],
        payment_behavior: "default_incomplete",
        payment_settings: { 
          save_default_payment_method: "on_subscription",
          payment_method_types: ["card"]
        },
        expand: ["latest_invoice.payment_intent"],
      });

      const invoice = subscription.latest_invoice as any;
      
      // Handle payment intent retrieval or creation
      let paymentIntent;
      if (invoice && !invoice.payment_intent) {
        console.log("No payment intent on invoice. Invoice status:", invoice.status);
        
        // If invoice is in draft status, finalize it to create a payment intent
        if (invoice.status === 'draft') {
          console.log("Finalizing draft invoice...");
          const finalizedInvoice = await stripeApi.invoices.finalizeInvoice(invoice.id, {
            auto_advance: true,
          });
          paymentIntent = typeof finalizedInvoice.payment_intent === 'string'
            ? await stripeApi.paymentIntents.retrieve(finalizedInvoice.payment_intent)
            : finalizedInvoice.payment_intent;
        } else {
          // Invoice is already finalized but has no payment intent - create one manually
          console.log("Creating payment intent manually for finalized invoice...");
          const paymentIntentCreated = await stripeApi.paymentIntents.create({
            customer: customerId,
            amount: Math.round(Number(plan.planPrice) * 100),
            currency: 'usd',
            automatic_payment_methods: { enabled: true },
            metadata: {
              subscriptionId: subscription.id,
              invoiceId: invoice.id,
            },
          });
          paymentIntent = paymentIntentCreated;
          
          // Update the invoice to link it to the payment intent
          await stripeApi.invoices.update(invoice.id, {
            metadata: { paymentIntentId: paymentIntent.id },
          });
        }
      } else {
        paymentIntent = typeof invoice.payment_intent === 'string'
          ? await stripeApi.paymentIntents.retrieve(invoice.payment_intent)
          : invoice.payment_intent;
      }

      console.log("Subscription created:", {
        subscriptionId: subscription.id,
        status: subscription.status,
        hasInvoice: !!invoice,
        hasPaymentIntent: !!paymentIntent,
        clientSecret: paymentIntent?.client_secret ? 'present' : 'missing',
        invoiceStatus: invoice?.status,
        paymentIntentStatus: paymentIntent?.status
      });

      // Save subscription to database
      await db
        .insert(subscriptions)
        .values({
          userId: user.id,
          planName,
          planPrice: plan.planPrice,
          paymentProcessor: "stripe",
          subscriptionId: subscription.id,
          customerId,
          status: subscription.status,
          currentPeriodStart: subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : null,
          currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          metadata: { priceId: price.id },
        })
        .execute();

      if (!paymentIntent?.client_secret) {
        console.error("WARNING: No client secret generated for subscription", subscription.id);
        return res.status(500).json({ 
          message: "Failed to initialize payment. Please try again or contact support." 
        });
      }

      res.json({
        subscriptionId: subscription.id,
        clientSecret: paymentIntent.client_secret,
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Error creating subscription: " + error.message });
    }
  });

  // Stripe webhook handler for subscription events
  app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), async (req, res) => {
    const sig = req.headers["stripe-signature"];

    if (!sig) {
      return res.status(400).send("No signature");
    }

    let event: Stripe.Event;

    try {
      // In production, use webhook secret from env
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
      
      if (webhookSecret) {
        event = stripeApi.webhooks.constructEvent(req.body, sig, webhookSecret);
      } else {
        // For development without webhook secret
        event = JSON.parse(req.body.toString());
      }
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    try {
      switch (event.type) {
        case "customer.subscription.created":
        case "customer.subscription.updated": {
          const subscription = event.data.object as any;
          
          console.log(`Webhook: Subscription ${event.type} - ID: ${subscription.id}, Status: ${subscription.status}`);
          
          // Update subscription in database
          await db
            .update(subscriptions)
            .set({
              status: subscription.status,
              currentPeriodStart: subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : null,
              currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              updatedAt: new Date(),
            })
            .where(sql`${subscriptions.subscriptionId} = ${subscription.id}`)
            .execute();

          // CRITICAL: Only update user's subscription if status is active or trialing
          // Do NOT activate subscription for incomplete, incomplete_expired, past_due, etc.
          // NOTE: This sets subscription fields but does NOT approve the user
          // Admin approval (approved=true) is required separately for platform access
          if (subscription.status === 'active' || subscription.status === 'trialing') {
            const [sub] = await db
              .select()
              .from(subscriptions)
              .where(sql`${subscriptions.subscriptionId} = ${subscription.id}`)
              .execute();

            if (sub) {
              console.log(`Webhook: Setting subscription for user ${sub.userId}, Plan: ${sub.planName} (pending admin approval)`);
              await db
                .update(users)
                .set({
                  subscriptionPlan: sub.planName,
                  subscriptionStatus: subscription.status,
                  currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                  paymentProcessor: "stripe",
                  // NOTE: approved field is NOT set here - admin must manually approve
                })
                .where(sql`${users.id} = ${sub.userId}`)
                .execute();
            }
          } else {
            console.log(`Webhook: Subscription ${subscription.id} has status ${subscription.status}, not activating user access`);
          }
          break;
        }

        case "customer.subscription.deleted": {
          const subscription = event.data.object as any;
          
          // Mark subscription as cancelled
          await db
            .update(subscriptions)
            .set({
              status: "cancelled",
              cancelledAt: new Date(),
              updatedAt: new Date(),
            })
            .where(sql`${subscriptions.subscriptionId} = ${subscription.id}`)
            .execute();

          // Update user to basic/inactive
          const [sub] = await db
            .select()
            .from(subscriptions)
            .where(sql`${subscriptions.subscriptionId} = ${subscription.id}`)
            .execute();

          if (sub) {
            await db
              .update(users)
              .set({
                subscriptionPlan: null,
                subscriptionStatus: null,
                paymentProcessor: null,
              })
              .where(sql`${users.id} = ${sub.userId}`)
              .execute();
          }
          break;
        }

        case "invoice.payment_succeeded": {
          const invoice = event.data.object as any;
          console.log(`Payment succeeded for invoice: ${invoice.id}`);
          
          // Calculate 10% referral commission
          if (invoice.subscription && typeof invoice.subscription === 'string' && invoice.total > 0) {
            try {
              // Get the subscription to find the user
              const [sub] = await db
                .select()
                .from(subscriptions)
                .where(sql`${subscriptions.subscriptionId} = ${invoice.subscription}`)
                .execute();

              if (sub) {
                // Get the user to check if they were referred
                const [payer] = await db
                  .select()
                  .from(users)
                  .where(sql`${users.id} = ${sub.userId}`)
                  .execute();

                if (payer && payer.referredBy) {
                  // Find the referrer
                  const referrer = await storage.getUserByReferralCode(payer.referredBy);
                  
                  if (referrer) {
                    // Get or find the referral record
                    let [referralRecord] = await db
                      .select()
                      .from(referrals)
                      .where(and(
                        eq(referrals.referrerId, referrer.id),
                        eq(referrals.referredId, payer.id)
                      ))
                      .execute();

                    // Create referral record if it doesn't exist
                    if (!referralRecord) {
                      [referralRecord] = await db
                        .insert(referrals)
                        .values({
                          referrerId: referrer.id,
                          referredId: payer.id,
                          referralCode: payer.referredBy,
                          status: 'active',
                          totalEarnings: '0.00',
                        })
                        .returning()
                        .execute();
                    }

                    // Calculate 10% commission
                    const paymentAmount = (invoice.total / 100).toFixed(2); // Convert from cents
                    const commissionAmount = ((invoice.total * 0.10) / 100).toFixed(2); // 10% in dollars
                    
                    // Create commission record
                    await storage.createCommission({
                      referralId: referralRecord.id,
                      referrerId: referrer.id,
                      referredId: payer.id,
                      subscriptionId: invoice.subscription,
                      paymentAmount: paymentAmount,
                      commissionAmount: commissionAmount,
                      commissionRate: '10.00',
                      status: 'pending',
                      paymentDate: new Date(),
                    });

                    // Update total earnings in referral record
                    const newTotal = (parseFloat(referralRecord.totalEarnings || "0") + parseFloat(commissionAmount)).toFixed(2);
                    await db
                      .update(referrals)
                      .set({ 
                        totalEarnings: newTotal,
                        updatedAt: new Date(),
                      })
                      .where(eq(referrals.id, referralRecord.id))
                      .execute();

                    console.log(`💰 Commission created: $${commissionAmount} for ${referrer.username} (referred ${payer.username})`);
                  }
                }
              }
            } catch (commissionError) {
              console.error("Error creating commission:", commissionError);
            }
          }
          break;
        }

        case "invoice.payment_failed": {
          const invoice = event.data.object as any;
          console.log(`Payment failed for invoice: ${invoice.id}`);
          
          // Update subscription status to past_due
          if (invoice.subscription && typeof invoice.subscription === 'string') {
            await db
              .update(subscriptions)
              .set({
                status: "past_due",
                updatedAt: new Date(),
              })
              .where(sql`${subscriptions.subscriptionId} = ${invoice.subscription}`)
              .execute();
          }
          break;
        }

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error("Error handling webhook:", error);
      res.status(500).json({ message: "Webhook handler failed: " + error.message });
    }
  });

  // Get current user's subscription
  app.get("/api/subscription", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;

      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            sql`${subscriptions.userId} = ${user.id}`,
            sql`${subscriptions.status} IN ('active', 'trialing', 'past_due')`
          )
        )
        .orderBy(sql`${subscriptions.createdAt} DESC`)
        .execute();

      if (!subscription) {
        return res.json(null);
      }

      res.json(subscription);
    } catch (error: any) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Error fetching subscription: " + error.message });
    }
  });

  // Cancel subscription
  app.post("/api/subscription/cancel", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;

      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            sql`${subscriptions.userId} = ${user.id}`,
            sql`${subscriptions.status} IN ('active', 'trialing')`
          )
        )
        .execute();

      if (!subscription) {
        return res.status(404).json({ message: "No active subscription found" });
      }

      if (subscription.paymentProcessor === "stripe") {
        // Cancel at period end in Stripe
        await stripeApi.subscriptions.update(subscription.subscriptionId, {
          cancel_at_period_end: true,
        });

        // Update in database
        await db
          .update(subscriptions)
          .set({
            cancelAtPeriodEnd: true,
            updatedAt: new Date(),
          })
          .where(sql`${subscriptions.id} = ${subscription.id}`)
          .execute();

        res.json({ message: "Subscription will be cancelled at the end of the billing period" });
      } else {
        res.status(400).json({ message: "Unsupported payment processor" });
      }
    } catch (error: any) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ message: "Error cancelling subscription: " + error.message });
    }
  });

  // Referral System Endpoints

  // Debug endpoint to check ALL users and referrals in the system
  app.get("/api/debug/all-referrals", async (req, res) => {
    try {
      // Get all users with their referral info
      const allUsers = await db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          referralCode: users.referralCode,
          referredBy: users.referredBy,
        })
        .from(users)
        .limit(50);

      // Get all referral records
      const allReferrals = await db
        .select()
        .from(referrals);

      res.json({
        totalUsers: allUsers.length,
        users: allUsers,
        totalReferralRecords: allReferrals.length,
        referralRecords: allReferrals,
      });
    } catch (error: any) {
      console.error("Debug all referrals error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Debug endpoint to check specific user referral data
  app.get("/api/debug/referrals/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      
      // Get user info
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get referrals where this user is the referrer
      const referralsMade = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referrerId, userId));

      // Get referrals where this user was referred
      const referralsReceived = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referredId, userId));

      res.json({
        user: {
          id: user.id,
          username: user.username,
          referralCode: user.referralCode,
          referredBy: user.referredBy,
        },
        referralsMade: referralsMade.length,
        referralsMadeDetails: referralsMade,
        referralsReceived: referralsReceived.length,
        referralsReceivedDetails: referralsReceived,
      });
    } catch (error: any) {
      console.error("Debug referrals error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Get user's referral stats and link
  app.get("/api/referrals", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;

      // Get user's referral code
      const [userData] = await db
        .select({ referralCode: users.referralCode })
        .from(users)
        .where(eq(users.id, user.id))
        .execute();

      if (!userData?.referralCode) {
        return res.status(404).json({ message: "Referral code not found" });
      }

      // Get referrals made by this user
      const referralsList = await storage.getReferralsByReferrer(user.id);

      // Get total earnings (pending commissions)
      const totalEarnings = await storage.getTotalEarnings(user.id);

      // Count active referrals
      const activeReferrals = referralsList.filter(r => r.status === 'active').length;

      // Generate referral link
      const referralLink = `${req.protocol}://${req.get('host')}/register?ref=${userData.referralCode}`;

      res.json({
        referralCode: userData.referralCode,
        referralLink: referralLink,
        totalReferrals: referralsList.length,
        activeReferrals: activeReferrals,
        totalEarnings: totalEarnings,
        referrals: referralsList,
      });
    } catch (error: any) {
      console.error("Error fetching referral stats:", error);
      res.status(500).json({ message: "Error fetching referral stats: " + error.message });
    }
  });

  // Get user's commission history
  app.get("/api/referrals/commissions", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const commissionsList = await storage.getCommissionsByReferrer(user.id);
      
      res.json({
        commissions: commissionsList,
        total: commissionsList.reduce((sum, c) => sum + parseFloat(c.commissionAmount), 0),
      });
    } catch (error: any) {
      console.error("Error fetching commissions:", error);
      res.status(500).json({ message: "Error fetching commissions: " + error.message });
    }
  });

  // Request payout (admin will process manually)
  app.post("/api/referrals/payout", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const { amount, paymentMethod, bankAccountHolderName, bankAccountNumber, bankRoutingNumber, bankName, paypalEmail } = req.body;

      const payoutAmount = parseFloat(amount);

      // Validate minimum threshold ($25)
      if (!payoutAmount || payoutAmount < 25) {
        return res.status(400).json({ message: "Minimum payout amount is $25" });
      }

      // Check available balance
      const availableBalance = await storage.getTotalEarnings(user.id);
      
      if (payoutAmount > availableBalance) {
        return res.status(400).json({ 
          message: `Insufficient balance. Available: $${availableBalance.toFixed(2)}` 
        });
      }

      // Validate payment method details
      if (paymentMethod === 'bank_transfer') {
        if (!bankAccountHolderName || !bankAccountNumber || !bankRoutingNumber || !bankName) {
          return res.status(400).json({ message: "Please provide all bank account details" });
        }
      } else if (paymentMethod === 'paypal') {
        if (!paypalEmail) {
          return res.status(400).json({ message: "Please provide PayPal email address" });
        }
      } else {
        return res.status(400).json({ message: "Invalid payment method" });
      }

      // Create payout request
      await db.insert(payouts).values({
        userId: user.id,
        amount: amount.toString(),
        status: 'pending',
        paymentMethod: paymentMethod,
        bankAccountHolderName: paymentMethod === 'bank_transfer' ? bankAccountHolderName : null,
        bankAccountNumber: paymentMethod === 'bank_transfer' ? bankAccountNumber : null,
        bankRoutingNumber: paymentMethod === 'bank_transfer' ? bankRoutingNumber : null,
        bankName: paymentMethod === 'bank_transfer' ? bankName : null,
        paypalEmail: paymentMethod === 'paypal' ? paypalEmail : null,
      }).execute();

      // Send admin notification email
      try {
        const adminEmail = 'felixames0808@gmail.com'; // Admin email from schema
        await sendEmail({
          to: adminEmail,
          subject: '🔔 New Payout Request - Logwill',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">New Payout Request</h2>
              <p>A user has requested a payout from their referral earnings.</p>
              
              <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Payout Details</h3>
                <p><strong>User:</strong> ${user.username} (${user.email})</p>
                <p><strong>Amount:</strong> $${payoutAmount.toFixed(2)}</p>
                <p><strong>Payment Method:</strong> ${paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'PayPal'}</p>
                <p><strong>Available Balance:</strong> $${availableBalance.toFixed(2)}</p>
                
                ${paymentMethod === 'bank_transfer' ? `
                  <hr style="border: none; border-top: 1px solid #d1d5db; margin: 15px 0;">
                  <h4>Bank Account Details</h4>
                  <p><strong>Account Holder:</strong> ${bankAccountHolderName}</p>
                  <p><strong>Account Number:</strong> ${bankAccountNumber}</p>
                  <p><strong>Routing Number:</strong> ${bankRoutingNumber}</p>
                  <p><strong>Bank Name:</strong> ${bankName}</p>
                ` : `
                  <hr style="border: none; border-top: 1px solid #d1d5db; margin: 15px 0;">
                  <h4>PayPal Details</h4>
                  <p><strong>PayPal Email:</strong> ${paypalEmail}</p>
                `}
              </div>
              
              <p>Please log in to the admin panel to process this payout request.</p>
              <p style="margin-top: 30px;">
                <a href="https://logwill.com/admin/payouts" 
                   style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  View Payout Requests
                </a>
              </p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Failed to send admin notification email:', emailError);
        // Don't fail the request if email fails
      }

      res.json({ 
        message: "Payout request submitted successfully. Admin will process it soon.",
        amount: payoutAmount,
      });
    } catch (error: any) {
      console.error("Error creating payout request:", error);
      res.status(500).json({ message: "Error creating payout request: " + error.message });
    }
  });

  // Version endpoint to verify which code is deployed
  app.get("/api/version", (req, res) => {
    res.json({
      version: "6.1.0-mandatory-phone",
      buildDate: "2025-11-19T06:00:00Z",
      feature: "Mandatory Phone Number During Registration",
      newFeatures: [
        "📞 MANDATORY PHONE: All new users must provide a phone number during registration",
        "🔒 MANDATORY 2FA: All users must set up two-factor authentication after signup",
        "📱 AUTHENTICATOR APP SUPPORT: Compatible with Google Authenticator, Authy, and other TOTP apps",
        "🛡️ ENHANCED SECURITY FLOW: Subscription → 2FA Setup → Security Questions → Dashboard",
        "✅ AUTO-REDIRECT: New users automatically redirected to 2FA setup page",
        "🔐 LOGIN VERIFICATION: Existing 2FA users must verify code during login",
        "⏱️ AUTO-LOGOUT: 5-minute inactivity timeout with 30-second warning"
      ],
      previousFeatures: [
        "👥 ADMIN USER MANAGEMENT: View and manage all platform users",
        "📨 ADMIN MESSAGING: Send messages directly to any user from admin panel",
        "🎁 REFERRAL SYSTEM: 3% lifetime commission on all referral payments",
        "💰 PAYOUT SYSTEM: $25 minimum threshold with bank/PayPal options",
        "✉️ PAYOUT NOTIFICATIONS: Admin receives email for every payout request"
      ],
      endpoints: [
        "GET /api/auth/mfa-settings - Check user's 2FA status",
        "POST /api/auth/enable-2fa - Generate 2FA QR code and secret",
        "POST /api/auth/verify-2fa - Verify and activate 2FA",
        "POST /api/verify-2fa-login - Verify 2FA code during login",
        "GET /api/admin/all-users - Get all platform users",
        "POST /api/admin/send-message - Send message to user"
      ],
      environment: process.env.NODE_ENV || "development",
      deployment: process.env.REPLIT_DEPLOYMENT === "1" ? "production" : "development"
    });
  });

  // Admin endpoint to manually sync subscription from Stripe
  app.post("/api/admin/sync-subscription", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Only admins can sync subscriptions
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      // Get user's active Stripe subscription
      const [userToSync] = await db
        .select()
        .from(users)
        .where(sql`${users.id} = ${userId}`)
        .execute();

      if (!userToSync) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!userToSync.stripeCustomerId) {
        return res.status(400).json({ message: "User has no Stripe customer ID" });
      }

      // Fetch subscriptions from Stripe
      const stripeSubscriptions = await stripeApi.subscriptions.list({
        customer: userToSync.stripeCustomerId,
        status: 'active',
        limit: 1,
      });

      if (stripeSubscriptions.data.length === 0) {
        return res.status(404).json({ message: "No active Stripe subscription found" });
      }

      const stripeSub = stripeSubscriptions.data[0];

      // Get our subscription record
      const [dbSub] = await db
        .select()
        .from(subscriptions)
        .where(sql`${subscriptions.subscriptionId} = ${stripeSub.id}`)
        .execute();

      if (!dbSub) {
        return res.status(404).json({ message: "Subscription not found in database" });
      }

      // Activate user's subscription
      await db
        .update(users)
        .set({
          subscriptionPlan: dbSub.planName,
          subscriptionStatus: stripeSub.status,
          currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
          paymentProcessor: "stripe",
        })
        .where(sql`${users.id} = ${userId}`)
        .execute();

      res.json({
        message: "Subscription synced successfully",
        plan: dbSub.planName,
        status: stripeSub.status,
        userId: userId
      });
    } catch (error: any) {
      console.error("Error syncing subscription:", error);
      res.status(500).json({ message: "Error syncing subscription: " + error.message });
    }
  });

  // Admin: Get all users pending approval
  app.get("/api/admin/pending-users", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const pendingUsers = await db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          subscriptionPlan: users.subscriptionPlan,
          subscriptionStatus: users.subscriptionStatus,
          currentPeriodEnd: users.currentPeriodEnd,
          userRole: users.userRole,
          approved: users.approved,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(sql`${users.approved} = false AND ${users.subscriptionPlan} IS NOT NULL`)
        .execute();

      res.json({ users: pendingUsers });
    } catch (error: any) {
      console.error("Error fetching pending users:", error);
      res.status(500).json({ message: "Error fetching pending users: " + error.message });
    }
  });

  // Admin: Approve a user
  app.post("/api/admin/approve-user", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      await db
        .update(users)
        .set({
          approved: true,
          approvedBy: user.id,
          approvedAt: new Date(),
        })
        .where(sql`${users.id} = ${userId}`)
        .execute();

      res.json({ message: "User approved successfully", userId });
    } catch (error: any) {
      console.error("Error approving user:", error);
      res.status(500).json({ message: "Error approving user: " + error.message });
    }
  });

  // Admin: Reject a user (removes subscription)
  app.post("/api/admin/reject-user", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      // Remove subscription and ensure not approved
      await db
        .update(users)
        .set({
          subscriptionPlan: null,
          subscriptionStatus: null,
          paymentProcessor: null,
          currentPeriodEnd: null,
          approved: false,
          approvedBy: null,
          approvedAt: null,
        })
        .where(sql`${users.id} = ${userId}`)
        .execute();

      res.json({ message: "User rejected successfully", userId });
    } catch (error: any) {
      console.error("Error rejecting user:", error);
      res.status(500).json({ message: "Error rejecting user: " + error.message });
    }
  });

  // Admin: Upgrade user subscription plan
  app.post("/api/admin/upgrade-subscription", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (!user || user.userRole !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { email, plan } = req.body;
      
      if (!email || !plan) {
        return res.status(400).json({ message: "Email and plan are required" });
      }

      const validPlans = ["basic", "family"];
      if (!validPlans.includes(plan.toLowerCase())) {
        return res.status(400).json({ message: `Invalid plan. Valid options: ${validPlans.join(", ")}` });
      }

      const targetUser = await db
        .select()
        .from(users)
        .where(sql`LOWER(${users.email}) = LOWER(${email})`)
        .limit(1);

      if (targetUser.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      await db
        .update(users)
        .set({
          subscriptionPlan: plan.toLowerCase(),
          subscriptionStatus: "active",
          approved: true,
          approvedBy: user.id,
          approvedAt: new Date(),
        })
        .where(sql`LOWER(${users.email}) = LOWER(${email})`)
        .execute();

      res.json({ 
        message: `User ${email} upgraded to ${plan} plan successfully`,
        user: {
          id: targetUser[0].id,
          email: targetUser[0].email,
          username: targetUser[0].username,
          newPlan: plan.toLowerCase()
        }
      });
    } catch (error: any) {
      console.error("Error upgrading user subscription:", error);
      res.status(500).json({ message: "Error upgrading subscription: " + error.message });
    }
  });

  // Admin: Get all payout requests
  app.get("/api/admin/payouts", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Only admins can view payouts
      if (!user || user.userRole !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.query;
      
      // Build query based on status filter
      const allPayouts = await db
        .select({
          id: payouts.id,
          userId: payouts.userId,
          username: users.username,
          email: users.email,
          amount: payouts.amount,
          status: payouts.status,
          paymentMethod: payouts.paymentMethod,
          paypalEmail: payouts.paypalEmail,
          bankName: payouts.bankName,
          processedBy: payouts.processedBy,
          processedAt: payouts.processedAt,
          failureReason: payouts.failureReason,
          transactionId: payouts.transactionId,
          adminNotes: payouts.adminNotes,
          createdAt: payouts.createdAt,
        })
        .from(payouts)
        .leftJoin(users, eq(payouts.userId, users.id))
        .where(status ? eq(payouts.status, status as string) : sql`1=1`)
        .orderBy(sql`${payouts.createdAt} DESC`);

      res.json(allPayouts);
    } catch (error: any) {
      console.error("Error fetching payouts:", error);
      res.status(500).json({ message: "Failed to fetch payouts" });
    }
  });

  // Admin: Approve payout
  app.post("/api/admin/payouts/approve", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Only admins can approve payouts
      if (!user || user.userRole !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { payoutId, transactionId, adminNotes } = req.body;

      if (!payoutId) {
        return res.status(400).json({ message: "Payout ID is required" });
      }

      // Update payout status to completed
      await db
        .update(payouts)
        .set({
          status: "completed",
          processedBy: user.id,
          processedAt: new Date(),
          transactionId: transactionId || null,
          adminNotes: adminNotes || null,
          updatedAt: new Date(),
        })
        .where(eq(payouts.id, parseInt(payoutId)));

      res.json({ 
        message: "Payout approved successfully",
        payoutId 
      });
    } catch (error: any) {
      console.error("Error approving payout:", error);
      res.status(500).json({ message: "Failed to approve payout" });
    }
  });

  // Admin: Reject payout
  app.post("/api/admin/payouts/reject", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Only admins can reject payouts
      if (!user || user.userRole !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { payoutId, failureReason, adminNotes } = req.body;

      if (!payoutId) {
        return res.status(400).json({ message: "Payout ID is required" });
      }

      // Update payout status to rejected
      await db
        .update(payouts)
        .set({
          status: "rejected",
          processedBy: user.id,
          processedAt: new Date(),
          failureReason: failureReason || "Rejected by admin",
          adminNotes: adminNotes || null,
          updatedAt: new Date(),
        })
        .where(eq(payouts.id, parseInt(payoutId)));

      res.json({ 
        message: "Payout rejected successfully",
        payoutId 
      });
    } catch (error: any) {
      console.error("Error rejecting payout:", error);
      res.status(500).json({ message: "Failed to reject payout" });
    }
  });

  // Admin: Reset user password
  app.post("/api/admin/reset-user-password", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { userId, newPassword } = req.body;
      
      if (!userId || !newPassword) {
        return res.status(400).json({ message: "userId and newPassword are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }

      // Get user to reset
      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Hash new password using the same method as registration
      const { hashPassword } = await import('./standalone-auth');
      const hashedPassword = await hashPassword(newPassword);

      // Update password
      await storage.updateUser(userId, {
        password: hashedPassword,
      });

      console.log(`[ADMIN] Password reset for user ${targetUser.username} by admin ${user.username}`);

      res.json({ 
        message: "Password reset successfully",
        username: targetUser.username,
      });
    } catch (error: any) {
      console.error("Error resetting user password:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Admin: Create test user with subscription (works in both dev and production)
  app.post("/api/admin/create-test-user", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.userRole !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { email, username, plan } = req.body;
      
      if (!email || !username || !plan) {
        return res.status(400).json({ message: "email, username, and plan are required" });
      }

      // Validate plan
      const validPlans = ['free', 'basic', 'family'];
      if (!validPlans.includes(plan)) {
        return res.status(400).json({ message: "Invalid plan. Must be: free, basic, or family" });
      }

      // Generate test user ID
      const testUserId = `user_${crypto.randomBytes(8).toString('hex')}`;
      const hashedPassword = await bcrypt.hash('TestPassword123!', 10);

      // Create user
      await db.insert(users).values({
        id: testUserId,
        username: username,
        email: email,
        password: hashedPassword,
        userRole: 'client',
        subscriptionPlan: plan,
        subscriptionStatus: 'active',
        paymentProcessor: 'test',
        stripeCustomerId: `cus_test_${username}`,
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        approved: false, // Requires admin approval
        createdAt: new Date(),
        updatedAt: new Date(),
      }).execute();

      // Create subscription record
      const planPrices: Record<string, number> = {
        free: 0.00,
        basic: 3.00,
        family: 9.99,
      };

      await db.insert(subscriptions).values({
        userId: testUserId,
        planName: plan,
        planPrice: planPrices[plan].toString(),
        paymentProcessor: 'test',
        subscriptionId: `sub_test_${username}`,
        customerId: `cus_test_${username}`,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).execute();

      res.json({
        success: true,
        message: "Test user created successfully",
        user: {
          id: testUserId,
          username: username,
          email: email,
          plan: plan,
          password: "TestPassword123!",
          status: "pending_approval",
        },
      });
    } catch (error: any) {
      console.error("Error creating test user:", error);
      res.status(500).json({ message: "Error creating test user: " + error.message });
    }
  });

  // MIGRATION ENDPOINT: Run database migration for approval system
  app.post("/api/admin/run-approval-migration", async (req, res) => {
    try {
      const { secret } = req.body;
      
      // Simple secret check to prevent unauthorized access
      if (secret !== "migrate-approval-system-2025") {
        return res.status(403).json({ message: "Invalid migration secret" });
      }

      const results: string[] = [];

      // Step 1: Add approval columns if they don't exist
      try {
        await db.execute(sql`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT false
        `);
        results.push("✅ Added 'approved' column");
      } catch (e: any) {
        results.push(`⚠️ approved column: ${e.message}`);
      }

      try {
        await db.execute(sql`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS approved_by VARCHAR
        `);
        results.push("✅ Added 'approved_by' column");
      } catch (e: any) {
        results.push(`⚠️ approved_by column: ${e.message}`);
      }

      try {
        await db.execute(sql`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP
        `);
        results.push("✅ Added 'approved_at' column");
      } catch (e: any) {
        results.push(`⚠️ approved_at column: ${e.message}`);
      }

      // Step 2: Set up admin user with premium subscription
      const adminEmail = 'felixames0808@gmail.com';
      const [adminUser] = await db
        .select()
        .from(users)
        .where(sql`${users.email} = ${adminEmail}`)
        .execute();

      if (adminUser) {
        await db
          .update(users)
          .set({
            approved: true,
            approvedAt: new Date(),
            subscriptionPlan: 'premium',
            subscriptionStatus: 'active',
            paymentProcessor: 'admin_override',
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          })
          .where(sql`${users.email} = ${adminEmail}`)
          .execute();
        
        results.push(`✅ Admin user (${adminEmail}) set as Premium with approval`);
      } else {
        results.push(`⚠️ Admin user (${adminEmail}) not found`);
      }

      res.json({
        success: true,
        message: "Migration completed successfully",
        results: results,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error("Migration error:", error);
      res.status(500).json({
        success: false,
        message: "Migration failed",
        error: error.message,
        stack: error.stack
      });
    }
  });

  // Admin User Management Endpoints
  app.get("/api/admin/all-users", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      if (user.userRole !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }

      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (error: any) {
      console.error("Error getting all users:", error);
      res.status(500).json({ message: "Error fetching users" });
    }
  });

  // Admin Messaging Endpoints
  app.post("/api/admin/send-message", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      if (user.userRole !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }

      const { recipientId, subject, message } = req.body;

      if (!recipientId || !subject || !message) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const newMessage = await storage.sendAdminMessage(user.id, recipientId, subject, message);
      res.json({ success: true, message: newMessage });
    } catch (error: any) {
      console.error("Error sending admin message:", error);
      res.status(500).json({ message: "Error sending message" });
    }
  });

  app.get("/api/admin/sent-messages", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      if (user.userRole !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }

      const messages = await storage.getAdminSentMessages(user.id);
      res.json(messages);
    } catch (error: any) {
      console.error("Error getting sent messages:", error);
      res.status(500).json({ message: "Error fetching messages" });
    }
  });

  // User Message Endpoints
  app.get("/api/messages/inbox", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const messages = await storage.getUserReceivedMessages(user.id);
      res.json(messages);
    } catch (error: any) {
      console.error("Error getting inbox messages:", error);
      res.status(500).json({ message: "Error fetching messages" });
    }
  });

  app.post("/api/messages/:id/mark-read", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const messageId = parseInt(req.params.id);

      await storage.markAdminMessageAsRead(messageId, user.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Error updating message" });
    }
  });

  app.get("/api/admin-messages/unread-count", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const count = await storage.getUnreadAdminMessageCount(user.id);
      res.json({ count });
    } catch (error: any) {
      console.error("Error getting unread admin message count:", error);
      res.status(500).json({ message: "Error fetching count" });
    }
  });

  // User reply to admin message endpoint
  app.post("/api/messages/reply", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const { originalMessageId, subject, message } = req.body;

      if (!subject || !message) {
        return res.status(400).json({ message: "Subject and message are required" });
      }

      // Get the admin user ID (the admin who will receive the reply)
      const adminUser = await storage.getUserByUsername("admin");
      if (!adminUser) {
        return res.status(500).json({ message: "Admin user not found" });
      }

      // Create a reply message where user is sender and admin is recipient
      const newMessage = await storage.sendAdminMessage(user.id, adminUser.id, subject, message);
      res.json({ success: true, message: newMessage });
    } catch (error: any) {
      console.error("Error sending reply:", error);
      res.status(500).json({ message: "Error sending reply" });
    }
  });

  // Get replies/messages sent by user (for user to see their sent messages)
  app.get("/api/messages/sent", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const messages = await storage.getAdminSentMessages(user.id);
      res.json(messages);
    } catch (error: any) {
      console.error("Error getting sent messages:", error);
      res.status(500).json({ message: "Error fetching sent messages" });
    }
  });

  // Security Questions endpoints
  app.post("/api/seed-security-questions", async (req, res) => {
    try {
      // Check if questions already exist
      const existing = await storage.getAllSecurityQuestions();
      if (existing.length > 0) {
        return res.json({ message: "Security questions already seeded", count: existing.length });
      }

      // Seed the 10 default questions
      const defaultQuestions = [
        "What was the name of your first pet?",
        "In what city were you born?",
        "What is your mother's maiden name?",
        "What was the name of your first school?",
        "What is your favorite book?",
        "What was the make of your first car?",
        "What is the name of the street you grew up on?",
        "What is your favorite food?",
        "What was your childhood nickname?",
        "What is the name of your favorite teacher?"
      ];

      await db.insert(securityQuestions).values(
        defaultQuestions.map((question, index) => ({
          id: index + 1,
          question,
          isActive: true,
        }))
      );

      res.json({ message: "Security questions seeded successfully", count: defaultQuestions.length });
    } catch (error: any) {
      console.error("Error seeding security questions:", error);
      res.status(500).json({ message: "Error seeding security questions", error: error.message });
    }
  });

  app.get("/api/security-questions", async (req, res) => {
    try {
      const questions = await storage.getAllSecurityQuestions();
      res.json(questions);
    } catch (error: any) {
      console.error("Error fetching security questions:", error);
      res.status(500).json({ message: "Error fetching security questions" });
    }
  });

  app.get("/api/security-questions/status", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const hasQuestions = await storage.hasSecurityQuestions(user.id);
      res.json({ hasSecurityQuestions: hasQuestions });
    } catch (error: any) {
      console.error("Error checking security questions status:", error);
      res.status(500).json({ message: "Error checking security questions status" });
    }
  });

  app.post("/api/security-questions/get-user-questions", async (req, res) => {
    try {
      const { identifier } = req.body;

      if (!identifier) {
        return res.status(400).json({ message: "Email or username is required" });
      }

      // Find user by email or username
      let user = await storage.getUserByEmail(identifier);
      if (!user) {
        user = await storage.getUserByUsername(identifier);
      }

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get user's security questions (without answers)
      const questions = await storage.getUserSecurityQuestionsForDisplay(user.id);
      
      if (questions.length === 0) {
        return res.status(404).json({ message: "No security questions set up for this account" });
      }

      res.json({ questions, userId: user.id });
    } catch (error: any) {
      console.error("Error fetching user security questions:", error);
      res.status(500).json({ message: "Error fetching security questions" });
    }
  });

  app.post("/api/security-answers", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const { answers } = req.body;

      if (!answers || !Array.isArray(answers) || answers.length !== 3) {
        return res.status(400).json({ message: "You must answer exactly 3 security questions" });
      }

      await storage.saveUserSecurityAnswers(user.id, answers);
      res.json({ message: "Security answers saved successfully" });
    } catch (error: any) {
      console.error("Error saving security answers:", error);
      res.status(500).json({ message: "Error saving security answers" });
    }
  });

  app.post("/api/security-answers/verify", async (req, res) => {
    try {
      const { identifier, answers } = req.body;

      if (!identifier || !answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: "Invalid request data" });
      }

      // Find user by email or username
      let user = await storage.getUserByEmail(identifier);
      if (!user) {
        user = await storage.getUserByUsername(identifier);
      }

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify answers
      const isValid = await storage.verifySecurityAnswers(user.id, answers);
      
      if (!isValid) {
        return res.status(401).json({ message: "Incorrect security answers" });
      }

      res.json({ 
        message: "Security answers verified successfully",
        userId: user.id,
        email: user.email
      });
    } catch (error: any) {
      console.error("Error verifying security answers:", error);
      res.status(500).json({ message: "Error verifying security answers" });
    }
  });

  // Download Complete Will as PDF
  app.get("/api/download/will-pdf", isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const PDFDocument = (await import('pdfkit')).default;

      // Fetch all user data
      const [user, willInstructions, beneficiaries, properties, emergencyContacts] = await Promise.all([
        storage.getUser(userId),
        storage.getWillInstructions(userId),
        storage.getBeneficiaries(userId),
        storage.getProperties(userId),
        storage.getEmergencyContacts(userId),
      ]);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create PDF
      const doc = new PDFDocument({ margin: 50 });
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Logwill-Estate-Plan-${new Date().toISOString().split('T')[0]}.pdf"`);
      
      doc.pipe(res);

      // Header
      doc.fontSize(24).font('Helvetica-Bold').text('LAST WILL AND TESTAMENT', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).font('Helvetica').text(`Generated by Logwill on ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown(2);

      // Personal Information
      doc.fontSize(16).font('Helvetica-Bold').text('Personal Information');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      doc.text(`Full Name: ${user.firstName || ''} ${user.lastName || ''}`);
      doc.text(`Email: ${user.email || ''}`);
      doc.text(`Phone: ${user.phone || 'Not provided'}`);
      doc.text(`Country: ${user.country || 'Not provided'}`);
      doc.moveDown(1.5);

      // Will Instructions
      doc.fontSize(16).font('Helvetica-Bold').text('Will Instructions');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (willInstructions?.content) {
        doc.text(willInstructions.content, { align: 'justify' });
        if (willInstructions.isSigned) {
          doc.moveDown(0.5);
          doc.font('Helvetica-Oblique').text(`Digitally signed on: ${willInstructions.signedAt ? new Date(willInstructions.signedAt).toLocaleDateString() : 'Unknown'}`);
        }
      } else {
        doc.text('No will instructions have been created yet.');
      }
      doc.moveDown(1.5);

      // Beneficiaries
      doc.fontSize(16).font('Helvetica-Bold').text('Beneficiaries');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (beneficiaries && beneficiaries.length > 0) {
        beneficiaries.forEach((b: any, index: number) => {
          doc.font('Helvetica-Bold').text(`${index + 1}. ${b.name}`);
          doc.font('Helvetica');
          doc.text(`   Relationship: ${b.relationship || 'Not specified'}`);
          doc.text(`   Email: ${b.email || 'Not provided'}`);
          doc.text(`   Phone: ${b.phone || 'Not provided'}`);
          if (b.percentage) doc.text(`   Share: ${b.percentage}%`);
          doc.moveDown(0.5);
        });
      } else {
        doc.text('No beneficiaries have been added yet.');
      }
      doc.moveDown(1);

      // Properties
      doc.fontSize(16).font('Helvetica-Bold').text('Properties & Assets');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (properties && properties.length > 0) {
        properties.forEach((p: any, index: number) => {
          doc.font('Helvetica-Bold').text(`${index + 1}. ${p.name}`);
          doc.font('Helvetica');
          doc.text(`   Type: ${p.type || 'Not specified'}`);
          doc.text(`   Address: ${p.address || 'Not provided'}`);
          if (p.estimatedValue) doc.text(`   Estimated Value: $${Number(p.estimatedValue).toLocaleString()}`);
          doc.moveDown(0.5);
        });
      } else {
        doc.text('No properties have been added yet.');
      }
      doc.moveDown(1);

      // Emergency Contacts
      doc.fontSize(16).font('Helvetica-Bold').text('Emergency Contacts');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (emergencyContacts && emergencyContacts.length > 0) {
        emergencyContacts.forEach((c: any, index: number) => {
          doc.font('Helvetica-Bold').text(`${index + 1}. ${c.name}`);
          doc.font('Helvetica');
          doc.text(`   Relationship: ${c.relationship || 'Not specified'}`);
          doc.text(`   Phone: ${c.phone || 'Not provided'}`);
          doc.text(`   Email: ${c.email || 'Not provided'}`);
          doc.moveDown(0.5);
        });
      } else {
        doc.text('No emergency contacts have been added yet.');
      }
      doc.moveDown(2);

      // Footer
      doc.fontSize(10).font('Helvetica-Oblique');
      doc.text('This document was generated by Logwill - Secure Estate Planning Platform', { align: 'center' });
      doc.text('For legal validity, please consult with a licensed attorney in your jurisdiction.', { align: 'center' });

      doc.end();
    } catch (error: any) {
      console.error("Error generating will PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Power of Attorney PDF download endpoint
  app.get("/api/download/power-of-attorney-template", (req, res) => {
    const pdfPath = path.join(import.meta.dirname, "..", "public", "power-of-attorney-template.pdf");
    
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({ message: "PDF template not found" });
    }
    
    res.download(pdfPath, "LogWill-Power-of-Attorney-Template.pdf");
  });

  // Diagnostic endpoint to check database and subscription setup
  app.get("/api/diagnostic/subscription-check", async (req, res) => {
    try {
      const dbPlans = await db.select().from(subscriptionLimits).execute();
      const planNames = dbPlans.map(p => p.planName);
      
      res.json({
        status: "ok",
        databaseConnected: true,
        plansConfigured: dbPlans.length,
        availablePlans: planNames,
        stripeConfigured: !!process.env.STRIPE_SECRET_KEY,
        webhookConfigured: !!process.env.STRIPE_WEBHOOK_SECRET,
        environment: process.env.NODE_ENV || "unknown",
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      res.status(500).json({
        status: "error",
        databaseConnected: false,
        error: error.message,
        environment: process.env.NODE_ENV || "unknown"
      });
    }
  });

  const httpServer = createServer(app);


  return httpServer;
}