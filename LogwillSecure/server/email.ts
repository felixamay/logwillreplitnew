import nodemailer from 'nodemailer';

// Email configuration
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || 'support@logwill.com';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@logwill.com';

// Create Gmail transporter
const createGmailTransporter = () => {
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    console.warn("Gmail credentials not found. Email functionality will be disabled.");
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
  });
};

interface EmailParams {
  to: string;
  from?: string;
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  const transporter = createGmailTransporter();
  
  if (!transporter) {
    console.log('Email would be sent (Gmail not configured):', params);
    return false;
  }

  try {
    const mailOptions = {
      from: params.from || `"Logwill" <${GMAIL_USER}>`,
      to: params.to,
      subject: params.subject,
      replyTo: params.replyTo || SUPPORT_EMAIL,
      text: params.text,
      html: params.html,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully to:', params.to, 'MessageId:', result.messageId);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
}

// Password reset email
export async function sendPasswordResetEmail(userEmail: string, resetToken: string, userName?: string): Promise<boolean> {
  const currentDomain = process.env.REPLIT_DEPLOYMENT === '1' ? 
    'https://logwill.com' : 
    (process.env.REPLIT_DOMAINS ? 
      `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 
      'https://logwill.com');
  const resetUrl = `${currentDomain}/reset-password?token=${resetToken}`;
  
  const subject = 'Reset Your Logwill Password';
  const text = `
Hello ${userName || 'there'},

You requested a password reset for your Logwill account.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour for security reasons.

If you didn't request this reset, please ignore this email or contact our support team.

Best regards,
The Logwill Team
`;

  const html = `
    <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
      <div style="background: linear-gradient(135deg, #3b82f6, #06b6d4); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">Logwill</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">Secure Legacy Platform</p>
      </div>
      
      <div style="padding: 30px; background: #f8fafc;">
        <h2 style="color: #1e293b; margin-bottom: 20px;">Password Reset Request</h2>
        
        <p style="color: #475569; line-height: 1.6;">Hello ${userName || 'there'},</p>
        
        <p style="color: #475569; line-height: 1.6;">
          You requested a password reset for your Logwill account. Click the button below to create a new password:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background: linear-gradient(135deg, #3b82f6, #06b6d4); 
                    color: white; 
                    padding: 12px 30px; 
                    text-decoration: none; 
                    border-radius: 6px; 
                    font-weight: 600;
                    display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
          This link will expire in 1 hour for security reasons. If you didn't request this reset, 
          please ignore this email or contact our support team at ${SUPPORT_EMAIL}.
        </p>
        
        <div style="border-top: 1px solid #e2e8f0; margin-top: 30px; padding-top: 20px;">
          <p style="color: #64748b; font-size: 12px; margin: 0;">
            Best regards,<br>
            The Logwill Team<br>
            <a href="mailto:${SUPPORT_EMAIL}" style="color: #3b82f6;">${SUPPORT_EMAIL}</a>
          </p>
        </div>
      </div>
    </div>
  `;

  return await sendEmail({
    to: userEmail,
    subject,
    text,
    html,
    replyTo: SUPPORT_EMAIL
  });
}

// Support contact email - sends to your Gmail account
export async function sendSupportEmail(userEmail: string, userName: string, subject: string, message: string): Promise<boolean> {
  const emailSubject = `Support Request: ${subject}`;
  
  const text = `
New support request from ${userName} (${userEmail}):

Subject: ${subject}

Message:
${message}

---
This email was sent from the Logwill platform.
`;

  const html = `
    <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
      <div style="background: linear-gradient(135deg, #3b82f6, #06b6d4); padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">Logwill Support Request</h1>
      </div>
      
      <div style="padding: 30px; background: #f8fafc;">
        <h2 style="color: #1e293b; margin-bottom: 20px;">New Support Request</h2>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <p><strong>From:</strong> ${userName}</p>
          <p><strong>Email:</strong> ${userEmail}</p>
          <p><strong>Subject:</strong> ${subject}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px;">
          <h3 style="margin-top: 0;">Message:</h3>
          <p style="line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #e0f2fe; border-radius: 6px;">
          <p style="margin: 0; font-size: 14px; color: #0277bd;">
            Reply to this email to respond directly to ${userName}.
          </p>
        </div>
      </div>
    </div>
  `;

  // Send to your Gmail account (GMAIL_USER) so you receive the support requests
  const destinationEmail = GMAIL_USER || SUPPORT_EMAIL;
  
  return await sendEmail({
    to: destinationEmail,
    subject: emailSubject,
    text,
    html,
    replyTo: userEmail  // Reply goes back to the customer
  });
}

// Welcome email for new users
export async function sendWelcomeEmail(userEmail: string, userName: string): Promise<boolean> {
  const subject = 'Welcome to Logwill - Your Secure Estate Planning Journey Begins';
  
  const text = `
Welcome to Logwill, ${userName}!

Thank you for joining our secure estate planning platform. You've taken an important step in protecting your family's future.

Here's what you can do next:
1. Complete your profile information
2. Create your first will instruction
3. Add beneficiaries and emergency contacts
4. Upload important documents
5. Enable biometric security features

If you need any help getting started, don't hesitate to contact our support team at ${SUPPORT_EMAIL}.

Best regards,
The Logwill Team
`;

  const html = `
    <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
      <div style="background: linear-gradient(135deg, #3b82f6, #06b6d4); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">Welcome to Logwill</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">Secure Legacy Platform</p>
      </div>
      
      <div style="padding: 30px; background: #f8fafc;">
        <h2 style="color: #1e293b; margin-bottom: 20px;">Welcome, ${userName}!</h2>
        
        <p style="color: #475569; line-height: 1.6;">
          Thank you for joining our secure estate planning platform. You've taken an important step in protecting your family's future.
        </p>
        
        <div style="background: white; padding: 25px; border-radius: 8px; margin: 25px 0;">
          <h3 style="color: #1e293b; margin-top: 0;">Get Started with These Steps:</h3>
          <ol style="color: #475569; line-height: 1.8;">
            <li>Complete your profile information</li>
            <li>Create your first will instruction</li>
            <li>Add beneficiaries and emergency contacts</li>
            <li>Upload important documents</li>
            <li>Enable biometric security features</li>
          </ol>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://logwill.com" 
             style="background: linear-gradient(135deg, #3b82f6, #06b6d4); 
                    color: white; 
                    padding: 12px 30px; 
                    text-decoration: none; 
                    border-radius: 6px; 
                    font-weight: 600;
                    display: inline-block;">
            Access Your Dashboard
          </a>
        </div>
        
        <div style="border-top: 1px solid #e2e8f0; margin-top: 30px; padding-top: 20px;">
          <p style="color: #64748b; font-size: 14px; margin: 0;">
            Need help? Contact our support team at 
            <a href="mailto:${SUPPORT_EMAIL}" style="color: #3b82f6;">${SUPPORT_EMAIL}</a>
          </p>
        </div>
      </div>
    </div>
  `;

  return await sendEmail({
    to: userEmail,
    subject,
    text,
    html,
    replyTo: SUPPORT_EMAIL
  });
}

export const EMAIL_CONFIG = {
  ADMIN_EMAIL,
  SUPPORT_EMAIL,
  GMAIL_USER
};
