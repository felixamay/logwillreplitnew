import HelpArticle from "@/components/help-article";

export default function TwoFactorAuthHelp() {
  const content = (
    <>
      <h2>Two-Factor Authentication Setup</h2>
      <p>
        Two-factor authentication (2FA) adds an extra layer of security to your Logwill account by requiring both your password and a time-based code from an authenticator app.
      </p>

      <h3>Why Enable 2FA?</h3>
      <ul>
        <li>Protects your estate planning documents from unauthorized access</li>
        <li>Prevents account takeover even if your password is compromised</li>
        <li>Provides peace of mind that your sensitive information is secure</li>
        <li>Required for accessing certain high-security features</li>
      </ul>

      <h3>Step-by-Step Setup Guide</h3>

      <h4>Step 1: Install an Authenticator App</h4>
      <p>Download one of these recommended authenticator apps on your smartphone:</p>
      <ul>
        <li><strong>Google Authenticator</strong> (iOS/Android)</li>
        <li><strong>Authy</strong> (iOS/Android/Desktop)</li>
        <li><strong>Microsoft Authenticator</strong> (iOS/Android)</li>
        <li><strong>1Password</strong> (if you use their password manager)</li>
      </ul>

      <h4>Step 2: Access Security Center</h4>
      <p>
        Navigate to your dashboard and click on "Security Center" in the sidebar menu, or access it through Settings → Security.
      </p>

      <h4>Step 3: Enable Two-Factor Authentication</h4>
      <ol>
        <li>In the Security Center, locate the "Two-Factor Authentication" section</li>
        <li>Click the "Enable 2FA" button</li>
        <li>You'll see a QR code displayed on your screen</li>
      </ol>

      <h4>Step 4: Scan the QR Code</h4>
      <ol>
        <li>Open your authenticator app</li>
        <li>Select "Add Account" or "Scan QR Code"</li>
        <li>Point your phone camera at the QR code on your computer screen</li>
        <li>The app will automatically add your Logwill account</li>
      </ol>

      <h4>Step 5: Save Backup Codes</h4>
      <p>
        After scanning the QR code, Logwill will display backup recovery codes. These are critical:
      </p>
      <ul>
        <li><strong>Save them securely</strong> - Download and store in a safe place</li>
        <li><strong>Print a copy</strong> - Keep physical backup in secure location</li>
        <li><strong>Don't share</strong> - Treat these like passwords</li>
        <li><strong>Use for recovery</strong> - If you lose your phone, these codes will let you access your account</li>
      </ul>

      <h4>Step 6: Verify Setup</h4>
      <ol>
        <li>Enter the 6-digit code from your authenticator app</li>
        <li>Click "Verify and Enable"</li>
        <li>You'll see a confirmation that 2FA is now active</li>
      </ol>

      <h3>Using 2FA for Login</h3>
      <p>Once enabled, logging in requires two steps:</p>
      <ol>
        <li>Enter your email and password as usual</li>
        <li>Open your authenticator app and enter the current 6-digit code</li>
        <li>The code refreshes every 30 seconds - use the current one displayed</li>
      </ol>

      <h3>What If I Lose My Phone?</h3>
      <p>If you lose access to your authenticator app:</p>
      <ol>
        <li>Use one of your backup recovery codes to log in</li>
        <li>Immediately go to Security Center</li>
        <li>Disable and re-enable 2FA with your new device</li>
        <li>Generate new backup codes</li>
      </ol>

      <h3>Disabling 2FA</h3>
      <p>To disable two-factor authentication:</p>
      <ol>
        <li>Go to Security Center</li>
        <li>Locate the 2FA section</li>
        <li>Click "Disable 2FA"</li>
        <li>Enter your current 2FA code to confirm</li>
      </ol>

      <h3>Best Practices</h3>
      <ul>
        <li>Enable 2FA immediately after creating your account</li>
        <li>Keep your backup codes in multiple secure locations</li>
        <li>Use Authy if you want cloud backup of your codes</li>
        <li>Don't disable 2FA unless absolutely necessary</li>
        <li>Update backup codes if you reset 2FA</li>
      </ul>

      <div className="bg-red-50 border-l-4 border-red-600 p-4 my-6">
        <p className="text-sm font-medium text-red-900">
          <strong>Security Warning:</strong> Without your backup codes, losing access to your authenticator app means you cannot access your account. Always save and securely store your backup recovery codes.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Two-Factor Authentication Setup"
      category="Security & Privacy"
      content={content}
    />
  );
}
