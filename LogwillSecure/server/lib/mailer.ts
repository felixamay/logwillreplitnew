import { Resend } from 'resend';
import nodemailer from 'nodemailer';

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

interface SendMailResult {
  ok: true;
  id: string;
  provider: 'resend' | 'smtp';
}

let resend: Resend | null = null;
let smtpTransporter: nodemailer.Transporter | null = null;

// Initialize Resend if API key is available
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

// Initialize SMTP transporter if credentials are available
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendMail(options: SendMailOptions): Promise<SendMailResult> {
  const { to, subject, html, text } = options;
  const from = process.env.MAIL_FROM || 'Logwill <no-reply@logwill.com>';

  // Try Resend first
  if (resend) {
    try {
      console.log('Attempting to send email via Resend...');
      const result = await resend.emails.send({
        from,
        to,
        subject,
        html,
        text,
      });

      if (result.error) {
        throw new Error(`Resend error: ${result.error.message}`);
      }

      console.log('Email sent successfully via Resend:', result.data?.id);
      return {
        ok: true,
        id: result.data?.id || 'resend-success',
        provider: 'resend',
      };
    } catch (error) {
      console.error('Resend failed:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
      });
      
      // Fall through to SMTP if available
    }
  }

  // Try SMTP fallback
  if (smtpTransporter) {
    try {
      console.log('Attempting to send email via SMTP...');
      const result = await smtpTransporter.sendMail({
        from,
        to,
        subject,
        html,
        text,
      });

      console.log('Email sent successfully via SMTP:', result.messageId);
      return {
        ok: true,
        id: result.messageId,
        provider: 'smtp',
      };
    } catch (error) {
      console.error('SMTP failed:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // Both methods failed
  const errorMsg = !resend && !smtpTransporter 
    ? 'No email providers configured (missing RESEND_API_KEY and SMTP credentials)'
    : 'All email providers failed';
    
  throw new Error(`Email delivery failed: ${errorMsg}`);
}

// Development-only test endpoint
export async function sendTestMail(): Promise<SendMailResult> {
  const testEmail = process.env.TEST_EMAIL;
  if (!testEmail) {
    throw new Error('TEST_EMAIL environment variable not set');
  }

  return sendMail({
    to: testEmail,
    subject: 'Logwill Email Test',
    html: '<h1>Email Test</h1><p>If you received this, email configuration is working!</p>',
    text: 'Email Test\n\nIf you received this, email configuration is working!',
  });
}