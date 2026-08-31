import HelpArticle from "@/components/help-article";

export default function SecurityMeasuresHelp() {
  const content = (
    <>
      <h2>Understanding Our Security Measures</h2>
      <p>
        Logwill employs military-grade security to protect your most sensitive estate planning information. Here's a comprehensive overview of our security infrastructure.
      </p>

      <h3>Encryption Standards</h3>
      <h4>Data at Rest</h4>
      <ul>
        <li><strong>AES-256 Encryption:</strong> All stored data is encrypted using industry-standard AES-256 bit encryption</li>
        <li><strong>Encrypted Databases:</strong> Your documents and personal information are stored in encrypted databases</li>
        <li><strong>Encrypted Backups:</strong> All backup systems maintain the same encryption standards</li>
      </ul>

      <h4>Data in Transit</h4>
      <ul>
        <li><strong>TLS 1.3:</strong> All data transmission uses the latest TLS encryption protocol</li>
        <li><strong>HTTPS Only:</strong> All connections are secured via HTTPS</li>
        <li><strong>Certificate Pinning:</strong> Protection against man-in-the-middle attacks</li>
      </ul>

      <h3>Authentication Security</h3>
      <ul>
        <li><strong>Password Hashing:</strong> Passwords are hashed using bcrypt with salt</li>
        <li><strong>Two-Factor Authentication:</strong> TOTP-based 2FA using industry-standard algorithms</li>
        <li><strong>WebAuthn/Passkeys:</strong> FIDO2-compliant biometric authentication</li>
        <li><strong>Session Management:</strong> Secure, time-limited sessions with automatic expiration</li>
        <li><strong>Device Verification:</strong> Optional device recognition and verification</li>
      </ul>

      <h3>Infrastructure Security</h3>
      <ul>
        <li><strong>Isolated Environments:</strong> Production data kept separate from development</li>
        <li><strong>Regular Security Audits:</strong> Quarterly third-party security assessments</li>
        <li><strong>Penetration Testing:</strong> Annual penetration tests by security experts</li>
        <li><strong>Vulnerability Scanning:</strong> Continuous automated vulnerability detection</li>
        <li><strong>DDoS Protection:</strong> Protection against distributed denial-of-service attacks</li>
      </ul>

      <h3>Access Control</h3>
      <ul>
        <li><strong>Role-Based Access:</strong> Users have access only to their own data</li>
        <li><strong>Granular Permissions:</strong> Fine-grained control over who can access what</li>
        <li><strong>Admin Oversight:</strong> All administrative actions are logged and monitored</li>
        <li><strong>IP Restrictions:</strong> Optional IP whitelisting for enhanced security</li>
      </ul>

      <h3>Audit Trail & Logging</h3>
      <ul>
        <li><strong>Comprehensive Logging:</strong> All actions are timestamped and logged</li>
        <li><strong>Immutable Records:</strong> Logs cannot be altered or deleted</li>
        <li><strong>Access History:</strong> Complete record of who accessed what and when</li>
        <li><strong>Change Tracking:</strong> Version control for all document modifications</li>
        <li><strong>Legal Compliance:</strong> Audit trails suitable for court proceedings</li>
      </ul>

      <h3>Compliance & Certifications</h3>
      <ul>
        <li><strong>SOC 2 Type II Compliant:</strong> Audited security controls and processes</li>
        <li><strong>GDPR Compliant:</strong> European data protection standards</li>
        <li><strong>CCPA Compliant:</strong> California Consumer Privacy Act adherence</li>
        <li><strong>HIPAA Ready:</strong> Medical information protection capabilities</li>
      </ul>

      <h3>Data Privacy</h3>
      <ul>
        <li><strong>Zero-Knowledge Architecture:</strong> Your data is encrypted before reaching our servers</li>
        <li><strong>No Data Selling:</strong> We never sell or share your personal information</li>
        <li><strong>Minimal Data Collection:</strong> We only collect what's necessary</li>
        <li><strong>Right to Deletion:</strong> You can request complete data deletion at any time</li>
        <li><strong>Data Portability:</strong> Export your data in standard formats</li>
      </ul>

      <h3>Physical Security</h3>
      <ul>
        <li><strong>Secure Data Centers:</strong> Tier III+ certified facilities</li>
        <li><strong>24/7 Monitoring:</strong> Round-the-clock security personnel</li>
        <li><strong>Biometric Access:</strong> Physical access requires biometric verification</li>
        <li><strong>Redundant Systems:</strong> Multiple backup systems and failovers</li>
        <li><strong>Disaster Recovery:</strong> Geographic redundancy and backup locations</li>
      </ul>

      <h3>Incident Response</h3>
      <ul>
        <li><strong>24/7 Security Team:</strong> Dedicated team monitoring for threats</li>
        <li><strong>Rapid Response:</strong> Immediate action on detected threats</li>
        <li><strong>User Notification:</strong> Prompt notification of any security incidents</li>
        <li><strong>Forensic Analysis:</strong> Thorough investigation of all incidents</li>
      </ul>

      <h3>Your Role in Security</h3>
      <p>While we provide robust security, you play a crucial role:</p>
      <ul>
        <li>Use a strong, unique password</li>
        <li>Enable two-factor authentication</li>
        <li>Keep your devices secure and updated</li>
        <li>Never share your login credentials</li>
        <li>Report suspicious activity immediately</li>
        <li>Review your security settings regularly</li>
        <li>Log out when using shared devices</li>
      </ul>

      <div className="bg-green-50 border-l-4 border-green-600 p-4 my-6">
        <p className="text-sm font-medium text-green-900">
          <strong>Security Commitment:</strong> Your estate planning information deserves the highest level of protection. We continuously update our security measures to stay ahead of emerging threats and maintain your trust.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Understanding Our Security Measures"
      category="Security & Privacy"
      content={content}
    />
  );
}
