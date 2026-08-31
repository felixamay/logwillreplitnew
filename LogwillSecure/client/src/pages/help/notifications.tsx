import HelpArticle from "@/components/help-article";

export default function NotificationsHelp() {
  const content = (
    <>
      <h2>Notification Preferences</h2>
      <p>Control how and when Logwill communicates with you. Customize notifications to stay informed without being overwhelmed.</p>

      <h3>Types of Notifications</h3>
      <ul>
        <li><strong>Security Alerts:</strong> Login attempts, password changes, 2FA events</li>
        <li><strong>Document Updates:</strong> Changes to will, beneficiaries, properties</li>
        <li><strong>System Updates:</strong> New features, maintenance schedules</li>
        <li><strong>Reminders:</strong> Review will, update asset values, renew subscription</li>
        <li><strong>Messages:</strong> Communication from assigned lawyers or support</li>
      </ul>

      <h3>Notification Channels</h3>
      <ul>
        <li><strong>Email:</strong> Detailed notifications to your registered email</li>
        <li><strong>In-App:</strong> Notifications within Logwill dashboard</li>
        <li><strong>Push Notifications:</strong> Mobile app alerts (if available)</li>
        <li><strong>SMS:</strong> Critical security alerts via text message</li>
      </ul>

      <h3>Managing Notification Settings</h3>
      <ol>
        <li>Go to Settings → Notifications</li>
        <li>View all notification categories</li>
        <li>Toggle individual notification types on/off</li>
        <li>Choose preferred delivery channel for each type</li>
        <li>Set notification frequency (immediate, daily digest, weekly summary)</li>
        <li>Save your preferences</li>
      </ol>

      <h3>Security Notifications (Cannot Disable)</h3>
      <p>For your protection, these notifications are always sent:</p>
      <ul>
        <li>Login from new device or location</li>
        <li>Password change</li>
        <li>2FA enabled/disabled</li>
        <li>Passkey added or removed</li>
        <li>Failed login attempts</li>
        <li>Account deletion request</li>
      </ul>

      <h3>Recommended Settings</h3>
      <ul>
        <li><strong>Security Alerts:</strong> Email + SMS (critical)</li>
        <li><strong>Document Changes:</strong> Email (immediate)</li>
        <li><strong>Messages:</strong> Email + In-app (immediate)</li>
        <li><strong>Reminders:</strong> Email (weekly digest)</li>
        <li><strong>System Updates:</strong> Email (monthly summary)</li>
      </ul>

      <h3>Quiet Hours</h3>
      <ul>
        <li>Set time windows to pause non-critical notifications</li>
        <li>Security alerts still sent during quiet hours</li>
        <li>Customize by day of week</li>
        <li>Useful for work-life balance</li>
      </ul>

      <h3>Unsubscribe Options</h3>
      <ul>
        <li>Marketing emails: Can fully unsubscribe</li>
        <li>Service updates: Can reduce frequency</li>
        <li>Transactional emails: Cannot disable (account security)</li>
        <li>Use "Unsubscribe" link at bottom of emails</li>
      </ul>
    </>
  );

  return <HelpArticle title="Notification Preferences" category="Account Settings" content={content} />;
}
