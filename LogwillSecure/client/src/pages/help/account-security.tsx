import HelpArticle from "@/components/help-article";

export default function AccountSecurityHelp() {
  const content = (
    <>
      <h2>Account Security Settings</h2>
      <p>Comprehensive guide to protecting your Logwill account with advanced security settings and best practices.</p>

      <h3>Accessing Security Settings</h3>
      <ol>
        <li>Click on your profile in the top navigation</li>
        <li>Select "Security Center" or "Settings"</li>
        <li>Navigate to the Security tab</li>
      </ol>

      <h3>Essential Security Settings</h3>
      
      <h4>Password Security</h4>
      <ul>
        <li><strong>Strong Password:</strong> Minimum 12 characters, mix of uppercase, lowercase, numbers, symbols</li>
        <li><strong>Unique Password:</strong> Don't reuse passwords from other sites</li>
        <li><strong>Password Manager:</strong> Consider using 1Password, LastPass, or Bitwarden</li>
        <li><strong>Regular Updates:</strong> Change password every 6-12 months</li>
      </ul>

      <h4>Two-Factor Authentication (2FA)</h4>
      <ul>
        <li>Adds second layer of security</li>
        <li>Use authenticator app (Google Authenticator, Authy)</li>
        <li>Save backup codes securely</li>
        <li>Required for sensitive operations</li>
      </ul>

      <h4>Passkey/WebAuthn</h4>
      <ul>
        <li>Passwordless login with biometrics</li>
        <li>More secure than passwords</li>
        <li>Faster login process</li>
        <li>Register multiple devices</li>
      </ul>

      <h3>Session Management</h3>
      <ul>
        <li><strong>Active Sessions:</strong> View all logged-in devices</li>
        <li><strong>End Session:</strong> Remotely log out from devices</li>
        <li><strong>Session Timeout:</strong> Auto-logout after inactivity</li>
        <li><strong>Remember Device:</strong> Skip 2FA on trusted devices</li>
      </ul>

      <h3>Login History & Activity</h3>
      <ul>
        <li>View recent login attempts</li>
        <li>See device and location information</li>
        <li>Identify suspicious activity</li>
        <li>Export login history for records</li>
      </ul>

      <h3>Security Alerts</h3>
      <p>Automatic alerts for:</p>
      <ul>
        <li>Login from new device or location</li>
        <li>Password changes</li>
        <li>Security settings modifications</li>
        <li>Failed login attempts</li>
        <li>Unusual account activity</li>
      </ul>

      <h3>Trusted Devices</h3>
      <ul>
        <li>Mark frequently used devices as trusted</li>
        <li>Skip 2FA on trusted devices (optional)</li>
        <li>Review and remove old trusted devices</li>
        <li>Automatically expire after 90 days of inactivity</li>
      </ul>

      <h3>IP Whitelisting (Advanced)</h3>
      <ul>
        <li>Restrict account access to specific IP addresses</li>
        <li>Useful for fixed office or home IP</li>
        <li>Prevents access from other locations</li>
        <li>Emergency bypass available through support</li>
      </ul>

      <h3>Email Security</h3>
      <ul>
        <li><strong>Verified Email:</strong> Confirm your email address</li>
        <li><strong>Email Changes:</strong> Require password confirmation</li>
        <li><strong>Login Notifications:</strong> Email alerts for new logins</li>
        <li><strong>Backup Email:</strong> Add recovery email address</li>
      </ul>

      <h3>Account Recovery</h3>
      <ul>
        <li><strong>Recovery Email:</strong> Separate email for password resets</li>
        <li><strong>Phone Number:</strong> SMS verification for account recovery</li>
        <li><strong>Security Questions:</strong> Backup authentication method</li>
        <li><strong>2FA Backup Codes:</strong> Keep in secure location</li>
      </ul>

      <h3>Data Access Controls</h3>
      <ul>
        <li>Review authorized applications</li>
        <li>Revoke third-party access</li>
        <li>Check API token usage</li>
        <li>Audit sharing permissions</li>
      </ul>

      <h3>Security Checklist</h3>
      <p>Complete these steps for maximum security:</p>
      <ol>
        <li>✓ Enable two-factor authentication</li>
        <li>✓ Set up passkey/biometric login</li>
        <li>✓ Use a strong, unique password</li>
        <li>✓ Verify your email address</li>
        <li>✓ Add recovery phone number</li>
        <li>✓ Save 2FA backup codes securely</li>
        <li>✓ Review active sessions regularly</li>
        <li>✓ Check login history monthly</li>
        <li>✓ Remove old trusted devices</li>
        <li>✓ Enable security alerts</li>
      </ol>

      <h3>What To Do If Compromised</h3>
      <p>If you suspect unauthorized access:</p>
      <ol>
        <li><strong>Immediately</strong> change your password</li>
        <li>End all active sessions</li>
        <li>Review recent account activity</li>
        <li>Enable or reset 2FA</li>
        <li>Contact support immediately</li>
        <li>Check for unauthorized changes to beneficiaries or documents</li>
      </ol>

      <div className="bg-red-50 border-l-4 border-red-600 p-4 my-6">
        <p className="text-sm font-medium text-red-900">
          <strong>Security Emergency:</strong> If you believe your account has been compromised, contact support@logwill.com immediately. Include "SECURITY EMERGENCY" in the subject line for priority response.
        </p>
      </div>
    </>
  );

  return <HelpArticle title="Account Security Settings" category="Account Settings" content={content} />;
}
