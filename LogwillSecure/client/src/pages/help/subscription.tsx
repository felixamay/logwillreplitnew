import HelpArticle from "@/components/help-article";

export default function SubscriptionHelp() {
  const content = (
    <>
      <h2>Subscription Management</h2>
      <p>Manage your Logwill subscription, update payment methods, and understand billing details.</p>

      <h3>Viewing Your Subscription</h3>
      <ol>
        <li>Navigate to Settings → Subscription or Profile → Subscription</li>
        <li>View current plan details</li>
        <li>See renewal date and billing cycle</li>
        <li>Check included features</li>
      </ol>

      <h3>Subscription Plans</h3>
      <ul>
        <li><strong>Basic:</strong> Core estate planning features</li>
        <li><strong>Premium:</strong> Advanced features + priority support</li>
        <li><strong>Family:</strong> Multiple user accounts</li>
        <li><strong>Professional:</strong> For lawyers and estate planners</li>
      </ul>

      <h3>Upgrading Your Plan</h3>
      <ol>
        <li>Go to Subscription page</li>
        <li>Click "Upgrade Plan"</li>
        <li>Compare plan features</li>
        <li>Select desired plan</li>
        <li>Confirm upgrade</li>
        <li>Pay prorated difference for current period</li>
        <li>New features available immediately</li>
      </ol>

      <h3>Downgrading Your Plan</h3>
      <ol>
        <li>Go to Subscription page</li>
        <li>Click "Change Plan"</li>
        <li>Select lower-tier plan</li>
        <li>Review feature changes</li>
        <li>Confirm downgrade</li>
        <li>Change takes effect at next billing cycle</li>
        <li>Prorated credit applied to next bill</li>
      </ol>

      <h3>Payment Methods</h3>
      <ul>
        <li>Credit/debit cards (Visa, Mastercard, Amex)</li>
        <li>PayPal</li>
        <li>Bank transfer (annual plans only)</li>
      </ul>

      <h3>Updating Payment Information</h3>
      <ol>
        <li>Go to Subscription → Payment Methods</li>
        <li>Click "Add Payment Method" or "Update Card"</li>
        <li>Enter new payment details</li>
        <li>Set as default payment method</li>
        <li>Save changes</li>
        <li>Old method removed after successful charge</li>
      </ol>

      <h3>Billing and Invoices</h3>
      <ul>
        <li>View billing history</li>
        <li>Download invoices as PDF</li>
        <li>Update billing address</li>
        <li>Add tax ID/VAT number</li>
        <li>Invoices sent to email after each charge</li>
      </ul>

      <h3>Subscription Renewal</h3>
      <ul>
        <li>Auto-renewal enabled by default</li>
        <li>Charged on renewal date</li>
        <li>Email reminder 7 days before renewal</li>
        <li>Can disable auto-renewal anytime</li>
        <li>Access continues through paid period</li>
      </ul>

      <h3>Canceling Your Subscription</h3>
      <ol>
        <li>Go to Subscription page</li>
        <li>Click "Cancel Subscription"</li>
        <li>Select cancellation reason (helps us improve)</li>
        <li>Confirm cancellation</li>
        <li>Access continues until end of billing period</li>
        <li>Data preserved for 30 days after cancellation</li>
        <li>Can reactivate during this period</li>
      </ol>

      <h3>Refund Policy</h3>
      <ul>
        <li>30-day money-back guarantee for new subscribers</li>
        <li>Prorated refunds for annual plans (within 60 days)</li>
        <li>No refunds for partial months</li>
        <li>Contact support for refund requests</li>
      </ul>

      <h3>Billing Issues</h3>
      <p>If payment fails:</p>
      <ul>
        <li>Email notification sent immediately</li>
        <li>Retry attempted after 3 days</li>
        <li>Update payment method to avoid service interruption</li>
        <li>Account suspended after 10 days of failed payments</li>
        <li>Data preserved for 30 days after suspension</li>
      </ul>
    </>
  );

  return <HelpArticle title="Subscription Management" category="Account Settings" content={content} />;
}
