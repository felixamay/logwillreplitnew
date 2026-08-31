# Email Configuration for Logwill

This document explains how to set up email functionality for password resets and notifications in Logwill.

## Environment Variables

Add these environment variables to your `.env` file or Replit Secrets:

### Required for Resend (Primary)
```bash
RESEND_API_KEY=re_your_api_key_here
MAIL_FROM="Logwill <no-reply@yourdomain.com>"
```

### Optional SMTP Fallback
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Application Settings
```bash
APP_BASE_URL=https://your-domain.com
TEST_EMAIL=your-test-email@example.com  # For dev testing only
```

## Resend Setup (Recommended)

1. **Sign up for Resend**: Visit [resend.com](https://resend.com) and create an account
2. **Get API Key**: Go to API Keys and create a new key
3. **Verify Domain**: Add your domain and verify it with DNS records
4. **Set MAIL_FROM**: Must use a verified domain/sender

### DNS Records for Domain Verification
You'll need to add these DNS records to your domain:

**SPF Record (TXT)**:
```
v=spf1 include:_spf.resend.com ~all
```

**DKIM Record (TXT)**:
```
(Provided by Resend after domain setup)
```

## SMTP Fallback Setup (Gmail Example)

1. **Enable 2FA**: Required for Gmail app passwords
2. **Generate App Password**: 
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a 16-character password
3. **Set Environment Variables**:
   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-character-app-password
   ```

## Testing Email Configuration

In development mode, you can test email configuration:

```bash
GET /api/_mail-test
```

This endpoint will:
- Try sending a test email to `TEST_EMAIL`
- Show which provider succeeded (Resend or SMTP)
- Return detailed error messages for debugging

## Common Errors and Solutions

### Resend Errors

**401 Unauthorized**
- Check that `RESEND_API_KEY` is correct
- Verify the API key hasn't expired

**403 Forbidden / Unverified Sender**
- Ensure your domain is verified in Resend
- Check that `MAIL_FROM` uses the verified domain
- Example: `MAIL_FROM="Logwill <no-reply@yourverifieddomain.com>"`

**422 Invalid Recipient**
- Check the recipient email format
- Ensure the email address is valid

### SMTP Errors

**535 Authentication Failed**
- Verify SMTP credentials are correct
- For Gmail: ensure 2FA is enabled and you're using an app password
- Check that the app password is 16 characters (no spaces)

**Connection Timeout**
- Check SMTP_HOST and SMTP_PORT settings
- Verify firewall/network allows SMTP connections

## Email Flow

### Password Reset Process

1. **User requests reset**: POST `/api/forgot-password` with email
2. **System generates token**: 32-byte random token, SHA-256 hashed for storage
3. **Email sent**: Professional HTML + text email with reset link
4. **User clicks link**: Redirected to `/reset-password?token=...&email=...`
5. **Password reset**: POST `/api/reset-password` with token and new password
6. **Token cleanup**: Hash cleared from database after successful reset

### Security Features

- **Rate limiting**: 5 requests per hour per IP+email combination
- **Token expiry**: 30-minute expiration for reset tokens
- **Secure hashing**: SHA-256 hashed tokens stored in database
- **No enumeration**: Same response whether email exists or not
- **Debug logging**: Detailed logs for troubleshooting (dev only)

## Production Checklist

- [ ] Domain verified in Resend
- [ ] SPF and DKIM records configured
- [ ] `MAIL_FROM` uses verified domain
- [ ] `APP_BASE_URL` points to production domain
- [ ] Test password reset flow end-to-end
- [ ] Monitor email delivery logs
- [ ] Set up alerts for email failures

## Support

If you encounter issues:
1. Check the server logs for detailed error messages
2. Use `/api/_mail-test` to isolate configuration issues
3. Verify DNS records are propagated (can take up to 48 hours)
4. Contact Resend support for domain verification issues