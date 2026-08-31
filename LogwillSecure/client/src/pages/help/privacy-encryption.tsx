import HelpArticle from "@/components/help-article";

export default function PrivacyEncryptionHelp() {
  const content = (
    <>
      <h2>Data Privacy and Encryption</h2>
      <p>
        Your privacy is fundamental to our mission. This guide explains how we protect your personal information and maintain the confidentiality of your estate planning documents.
      </p>

      <h3>How Your Data Is Encrypted</h3>
      
      <h4>End-to-End Encryption</h4>
      <p>All your sensitive data is encrypted using multiple layers of protection:</p>
      <ul>
        <li><strong>Client-Side Encryption:</strong> Data is encrypted on your device before transmission</li>
        <li><strong>Transport Layer Security:</strong> TLS 1.3 encryption during transmission</li>
        <li><strong>Server-Side Encryption:</strong> AES-256 encryption for stored data</li>
        <li><strong>Key Management:</strong> Encryption keys are managed separately from data</li>
      </ul>

      <h4>What Gets Encrypted</h4>
      <ul>
        <li>Will instructions and testamentary documents</li>
        <li>Beneficiary personal information</li>
        <li>Property and asset details</li>
        <li>Financial portfolio data</li>
        <li>Uploaded documents (PDFs, images, files)</li>
        <li>Medical vault information</li>
        <li>Personal messages and communications</li>
        <li>Digital signatures and authentication data</li>
      </ul>

      <h3>Privacy Principles</h3>
      
      <h4>Data Minimization</h4>
      <p>We only collect information that's essential for providing our services:</p>
      <ul>
        <li>Account credentials (email, username)</li>
        <li>Profile information (name, contact details)</li>
        <li>Estate planning data (wills, beneficiaries, assets)</li>
        <li>Security information (2FA settings, login history)</li>
        <li>Usage analytics (anonymized, for service improvement)</li>
      </ul>

      <h4>Purpose Limitation</h4>
      <p>Your data is used only for:</p>
      <ul>
        <li>Providing estate planning services</li>
        <li>Account authentication and security</li>
        <li>Communicating service updates</li>
        <li>Legal compliance and fraud prevention</li>
        <li>Improving user experience (with anonymized data)</li>
      </ul>

      <h4>No Third-Party Sharing</h4>
      <p>We never sell, rent, or share your personal data with third parties, except:</p>
      <ul>
        <li><strong>Legal Requirements:</strong> When required by law or court order</li>
        <li><strong>Service Providers:</strong> Essential infrastructure partners (all under strict NDAs)</li>
        <li><strong>With Your Consent:</strong> Only when you explicitly authorize sharing</li>
      </ul>

      <h3>Your Privacy Rights</h3>
      
      <h4>Access Your Data</h4>
      <ul>
        <li>View all personal information we have about you</li>
        <li>Download your complete data archive</li>
        <li>Request detailed privacy reports</li>
      </ul>

      <h4>Control Your Data</h4>
      <ul>
        <li><strong>Update:</strong> Modify your personal information anytime</li>
        <li><strong>Delete:</strong> Request permanent deletion of your account and data</li>
        <li><strong>Export:</strong> Download your data in portable formats</li>
        <li><strong>Opt-Out:</strong> Control marketing and non-essential communications</li>
      </ul>

      <h4>Data Portability</h4>
      <p>You have the right to:</p>
      <ul>
        <li>Export your estate planning documents</li>
        <li>Download all uploaded files</li>
        <li>Receive data in machine-readable formats (JSON, CSV)</li>
        <li>Transfer data to another service provider</li>
      </ul>

      <h3>Data Retention</h3>
      
      <h4>Active Accounts</h4>
      <ul>
        <li>Data retained as long as your account is active</li>
        <li>Regular backups maintained for disaster recovery</li>
        <li>Version history kept for audit trail purposes</li>
      </ul>

      <h4>Account Deletion</h4>
      <p>When you delete your account:</p>
      <ul>
        <li><strong>Immediate:</strong> Account access is immediately revoked</li>
        <li><strong>30 Days:</strong> Data marked for deletion, recoverable during grace period</li>
        <li><strong>After 30 Days:</strong> Permanent deletion from all systems and backups</li>
        <li><strong>Legal Hold:</strong> Some data may be retained if required by law</li>
      </ul>

      <h4>Inactive Accounts</h4>
      <ul>
        <li>Email notifications before any action</li>
        <li>90 days notice before data deletion</li>
        <li>Option to reactivate before deletion</li>
      </ul>

      <h3>Cookie and Tracking Policy</h3>
      
      <h4>Essential Cookies</h4>
      <ul>
        <li>Authentication and session management</li>
        <li>Security and fraud prevention</li>
        <li>User preference storage</li>
      </ul>

      <h4>Analytics Cookies (Optional)</h4>
      <ul>
        <li>Anonymized usage statistics</li>
        <li>Performance monitoring</li>
        <li>Feature usage analysis</li>
        <li>Can be disabled in settings</li>
      </ul>

      <h4>No Advertising Trackers</h4>
      <p>We do not use:</p>
      <ul>
        <li>Third-party advertising cookies</li>
        <li>Cross-site tracking</li>
        <li>Behavioral profiling for ads</li>
        <li>Data brokers or ad networks</li>
      </ul>

      <h3>Children's Privacy</h3>
      <ul>
        <li>Our services are not intended for users under 18</li>
        <li>We do not knowingly collect data from minors</li>
        <li>Parent/guardian consent required for accounts involving minors</li>
        <li>Immediate deletion if underage use is discovered</li>
      </ul>

      <h3>International Data Transfers</h3>
      <ul>
        <li>Data stored in secure facilities within your region when possible</li>
        <li>Standard Contractual Clauses for international transfers</li>
        <li>GDPR-compliant data processing agreements</li>
        <li>Right to object to international transfers</li>
      </ul>

      <h3>Breach Notification</h3>
      <p>In the unlikely event of a data breach:</p>
      <ul>
        <li><strong>Immediate Response:</strong> Security team activates incident response</li>
        <li><strong>Investigation:</strong> Thorough forensic analysis</li>
        <li><strong>User Notification:</strong> Email notification within 72 hours</li>
        <li><strong>Regulatory Reporting:</strong> Compliance with all notification laws</li>
        <li><strong>Remediation:</strong> Steps taken to prevent future incidents</li>
      </ul>

      <h3>How to Exercise Your Privacy Rights</h3>
      <ol>
        <li>Log in to your account</li>
        <li>Go to Settings → Privacy</li>
        <li>Select your desired action (export, delete, update)</li>
        <li>Confirm your request</li>
        <li>Receive confirmation email</li>
      </ol>
      <p>Or contact our privacy team at: <a href="mailto:privacy@logwill.com" className="text-blue-600">privacy@logwill.com</a></p>

      <div className="bg-purple-50 border-l-4 border-purple-600 p-4 my-6">
        <p className="text-sm font-medium text-purple-900">
          <strong>Privacy First:</strong> Your trust is our most valuable asset. We're committed to transparency about how we handle your data and will never compromise your privacy for profit. Questions? Contact our privacy team anytime.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Data Privacy and Encryption"
      category="Security & Privacy"
      content={content}
    />
  );
}
