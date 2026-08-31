import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

class AuthService {
  async getMfaSettings(userId: string): Promise<any> {
    // Get user settings from database
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    

    
    return {
      isTwoFactorEnabled: user?.twoFactorEnabled || false,
      isFaceRecognitionEnabled: user?.faceRecognitionEnabled || false,
      isFingerprintEnabled: user?.fingerprintEnabled || false,
      lastMfaUpdate: user?.updatedAt?.toISOString(),
    };
  }

  async enableTwoFactor(userId: string): Promise<{ secret: string; qrCode: string }> {
    // Generate a secret for the user
    const secret = speakeasy.generateSecret({
      name: `Logwill (${userId})`,
      issuer: "Logwill Estate Planning",
      length: 32
    });

    // Create QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url as string);

    // Store the secret in user table (simplified approach)
    await db.update(users)
      .set({
        twoFactorSecret: secret.base32,
        twoFactorEnabled: false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
    };
  }

  async verifyTotpToken(userId: string, token: string): Promise<boolean> {
    // Get the user's secret
    const [user] = await db.select().from(users)
      .where(eq(users.id, userId));

    if (!user || !user.twoFactorSecret) {
      throw new Error("Two-factor authentication not set up");
    }

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: token,
      window: 2, // Allow for time drift
    });

    if (verified) {
      // Enable 2FA after successful verification
      await db.update(users)
        .set({ 
          twoFactorEnabled: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // Create security alert
      await this.createSecurityAlert(userId, "Two-factor authentication enabled", "success");
    }

    return verified;
  }

  async enableBiometric(userId: string, biometricType: 'face' | 'fingerprint', biometricData: string): Promise<void> {
    const updateData: any = { updatedAt: new Date() };
    
    switch (biometricType) {
      case 'face':
        updateData.faceRecognitionEnabled = true;
        updateData.faceRecognitionData = Buffer.from(biometricData).toString('base64');
        break;
      case 'fingerprint':
        updateData.fingerprintEnabled = true;
        updateData.fingerprintData = Buffer.from(biometricData).toString('base64');
        break;
      default:
        throw new Error('Invalid biometric type');
    }

    await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId));

    // Create security alert
    await this.createSecurityAlert(userId, `${biometricType} authentication enabled`, "success");
  }

  async getSecurityAlerts(userId: string): Promise<any[]> {
    // For now, return mock security alerts since we haven't implemented the full security alerts table
    return [
      {
        id: 1,
        message: "Account created successfully",
        alertType: "success",
        createdAt: new Date(),
        ipAddress: "192.168.1.1"
      }
    ];
  }

  async revokeSession(sessionId: string): Promise<void> {
    // Implementation for session revocation
    // In a real implementation, this would invalidate the session in the session store
    console.log(`Revoking session: ${sessionId}`);
  }

  private async createSecurityAlert(userId: string, message: string, type: string): Promise<void> {
    // For now, just log the security alert
    console.log(`Security Alert for ${userId}: ${message} (${type})`);
  }
}

export const authService = new AuthService();