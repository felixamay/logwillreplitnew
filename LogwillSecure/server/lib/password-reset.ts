import { randomBytes, createHash } from 'crypto';

export interface ResetTokenData {
  token: string; // Raw token to send to user
  hash: string;  // SHA-256 hash to store in database
  expiresAt: Date;
}

export function createResetToken(): ResetTokenData {
  // Generate 32-byte random token
  const token = randomBytes(32).toString('hex');
  
  // Create SHA-256 hash for database storage
  const hash = createHash('sha256').update(token).digest('hex');
  
  // Set expiry to 30 minutes from now
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  
  return { token, hash, expiresAt };
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function isTokenExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt;
}

export function generatePasswordResetEmail(resetUrl: string, userName?: string): { html: string; text: string } {
  const greeting = userName ? `Hi ${userName}` : 'Hello';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Reset Your Logwill Password</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .header { background: linear-gradient(135deg, #4F46E5 0%, #1E40AF 100%); padding: 40px 30px; text-align: center; }
        .logo { color: white; font-size: 24px; font-weight: bold; letter-spacing: -0.01em; }
        .content { padding: 40px 30px; }
        .button { display: inline-block; background: linear-gradient(135deg, #4F46E5 0%, #1E40AF 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .footer { padding: 30px; text-align: center; color: #64748b; font-size: 14px; border-top: 1px solid #e2e8f0; }
        .warning { background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 16px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Logwill</div>
        </div>
        <div class="content">
          <h1 style="color: #1e293b; margin-bottom: 16px;">Reset Your Password</h1>
          <p style="color: #475569; line-height: 1.6; margin-bottom: 24px;">${greeting},</p>
          <p style="color: #475569; line-height: 1.6; margin-bottom: 24px;">
            We received a request to reset your password for your Logwill account. Click the button below to create a new password:
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" class="button">Reset My Password</a>
          </div>
          <div class="warning">
            <p style="margin: 0; color: #92400e; font-size: 14px;">
              <strong>Security Notice:</strong> This link will expire in 30 minutes. If you didn't request this password reset, please ignore this email.
            </p>
          </div>
          <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${resetUrl}" style="color: #4F46E5; word-break: break-all;">${resetUrl}</a>
          </p>
        </div>
        <div class="footer">
          <p>This email was sent by Logwill. If you have questions, contact our support team.</p>
          <p>&copy; ${new Date().getFullYear()} Logwill. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Reset Your Logwill Password

${greeting},

We received a request to reset your password for your Logwill account.

To reset your password, click this link:
${resetUrl}

SECURITY NOTICE: This link will expire in 30 minutes. If you didn't request this password reset, please ignore this email.

If you have any questions, contact our support team.

© ${new Date().getFullYear()} Logwill. All rights reserved.
  `.trim();

  return { html, text };
}