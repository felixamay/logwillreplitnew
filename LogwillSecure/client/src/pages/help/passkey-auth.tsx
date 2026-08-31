import HelpArticle from "@/components/help-article";

export default function PasskeyAuthHelp() {
  const content = (
    <>
      <h2>WebAuthn Passkey Authentication</h2>
      <p>
        Passkey authentication (WebAuthn) is a passwordless login method that uses biometric authentication (fingerprint, Face ID) or security keys to access your Logwill account. It's more secure and convenient than traditional passwords.
      </p>

      <h3>What Are Passkeys?</h3>
      <p>
        Passkeys are a modern authentication method that:
      </p>
      <ul>
        <li>Eliminates the need to remember passwords</li>
        <li>Uses your device's built-in security (fingerprint, Face ID, Windows Hello)</li>
        <li>Protects against phishing and password theft</li>
        <li>Provides faster, more secure login</li>
        <li>Works across all your devices (synced via iCloud, Google Password Manager, etc.)</li>
      </ul>

      <h3>Supported Devices & Methods</h3>
      <p>Passkeys work with:</p>
      <ul>
        <li><strong>iOS/iPadOS:</strong> Face ID or Touch ID</li>
        <li><strong>Android:</strong> Fingerprint or face unlock</li>
        <li><strong>macOS:</strong> Touch ID or password</li>
        <li><strong>Windows:</strong> Windows Hello (fingerprint, face, or PIN)</li>
        <li><strong>Security Keys:</strong> YubiKey, Titan Key, or other FIDO2 devices</li>
      </ul>

      <h3>How to Set Up Passkeys</h3>

      <h4>Step 1: Navigate to Security Center</h4>
      <p>
        From your dashboard, click "Security Center" in the sidebar or go to Settings → Security.
      </p>

      <h4>Step 2: Register Your Passkey</h4>
      <ol>
        <li>Find the "Passkey Authentication" or "WebAuthn" section</li>
        <li>Click "Register Passkey" or "Add Passkey"</li>
        <li>Your browser will prompt you to use your device's authentication</li>
      </ol>

      <h4>Step 3: Authenticate with Your Device</h4>
      <p>Depending on your device, you'll be prompted to:</p>
      <ul>
        <li><strong>iPhone/iPad:</strong> Confirm with Face ID or Touch ID</li>
        <li><strong>Android:</strong> Use fingerprint or face unlock</li>
        <li><strong>Mac:</strong> Use Touch ID or enter your Mac password</li>
        <li><strong>Windows:</strong> Use Windows Hello (fingerprint, face, or PIN)</li>
        <li><strong>Security Key:</strong> Insert and touch your physical security key</li>
      </ul>

      <h4>Step 4: Name Your Passkey</h4>
      <p>
        Give your passkey a recognizable name (e.g., "iPhone 15", "MacBook Pro", "YubiKey") so you can identify it later.
      </p>

      <h4>Step 5: Confirmation</h4>
      <p>
        You'll see a confirmation that your passkey has been successfully registered. You can now use it to log in.
      </p>

      <h3>Logging In with Passkeys</h3>
      <ol>
        <li>Go to the Logwill login page</li>
        <li>Click "Sign in with Passkey" or similar option</li>
        <li>Select which passkey to use (if you have multiple)</li>
        <li>Authenticate with your device (fingerprint, Face ID, etc.)</li>
        <li>You're logged in - no password needed!</li>
      </ol>

      <h3>Managing Multiple Passkeys</h3>
      <p>You can register multiple passkeys for different devices:</p>
      <ul>
        <li>Your iPhone for mobile access</li>
        <li>Your laptop for desktop use</li>
        <li>A security key as a backup</li>
        <li>Your tablet for convenient access</li>
      </ul>
      <p>
        All passkeys are listed in your Security Center where you can view, rename, or remove them.
      </p>

      <h3>Passkey vs. 2FA</h3>
      <p>Understanding the difference:</p>
      <ul>
        <li><strong>Passkey:</strong> Replaces your password entirely - just use biometrics to log in</li>
        <li><strong>2FA:</strong> Adds a second step after your password - password + authenticator code</li>
        <li>You can use both together for maximum security</li>
        <li>If both are enabled, you can choose which method to use at login</li>
      </ul>

      <h3>Security Benefits</h3>
      <ul>
        <li><strong>Phishing-Proof:</strong> Passkeys can't be stolen via fake websites</li>
        <li><strong>Unique Per Site:</strong> Each website gets a unique cryptographic key</li>
        <li><strong>No Server Breach Risk:</strong> Your biometric data never leaves your device</li>
        <li><strong>Can't Be Guessed:</strong> No passwords to crack or guess</li>
        <li><strong>Device Bound:</strong> Works only on your registered devices</li>
      </ul>

      <h3>Troubleshooting</h3>
      <p><strong>Passkey registration fails:</strong></p>
      <ul>
        <li>Ensure your browser supports WebAuthn (Chrome, Safari, Edge, Firefox)</li>
        <li>Check that your device has biometric capabilities enabled</li>
        <li>Try using a different device or security key</li>
      </ul>

      <p><strong>Can't log in with passkey:</strong></p>
      <ul>
        <li>Make sure you're using the same device where you registered the passkey</li>
        <li>Check that your browser allows WebAuthn for the site</li>
        <li>Use a backup authentication method (password, 2FA) if needed</li>
      </ul>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 my-6">
        <p className="text-sm font-medium text-blue-900">
          <strong>Pro Tip:</strong> Register passkeys on multiple devices so you can always access your account even if one device is unavailable. Consider keeping a security key (YubiKey) as a backup authentication method.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="WebAuthn Passkey Authentication"
      category="Security & Privacy"
      content={content}
    />
  );
}
