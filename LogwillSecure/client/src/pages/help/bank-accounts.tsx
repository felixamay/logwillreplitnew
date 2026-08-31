import HelpArticle from "@/components/help-article";

export default function BankAccountsHelp() {
  const content = (
    <>
      <h2>Adding Bank Accounts</h2>
      <p>
        Track your banking assets by adding bank accounts to your Logwill financial portfolio. This helps calculate your total estate value and ensures proper asset distribution to beneficiaries.
      </p>

      <h3>Why Add Bank Accounts?</h3>
      <ul>
        <li>Calculate accurate total estate valuation</li>
        <li>Ensure all financial assets are accounted for</li>
        <li>Provide beneficiaries with complete asset information</li>
        <li>Track estate value changes over time</li>
        <li>Generate comprehensive financial reports</li>
      </ul>

      <h3>How to Add a Bank Account</h3>
      
      <h4>Step 1: Navigate to Bank Accounts</h4>
      <p>From your dashboard, click on "Bank Accounts" in the sidebar or access it through Financial Portfolio → Bank Accounts.</p>

      <h4>Step 2: Click "Add Bank Account"</h4>
      <p>Select the "Add Bank Account" button to open the account form.</p>

      <h4>Step 3: Enter Account Information</h4>
      <ul>
        <li><strong>Bank Name:</strong> The name of your financial institution</li>
        <li><strong>Account Type:</strong> Checking, Savings, Money Market, CD, etc.</li>
        <li><strong>Account Number:</strong> Last 4 digits for identification (stored encrypted)</li>
        <li><strong>Current Balance:</strong> The account's current balance</li>
        <li><strong>Account Holder Name:</strong> Primary account holder</li>
        <li><strong>Joint Account:</strong> Indicate if it's a joint account</li>
        <li><strong>Notes:</strong> Any additional information or special instructions</li>
      </ul>

      <h4>Step 4: Save the Account</h4>
      <p>Click "Save" to add the account to your portfolio. It will immediately appear in your financial overview.</p>

      <h3>Account Types Explained</h3>
      <ul>
        <li><strong>Checking Account:</strong> Day-to-day transaction accounts</li>
        <li><strong>Savings Account:</strong> Interest-bearing savings</li>
        <li><strong>Money Market:</strong> Higher-yield savings accounts</li>
        <li><strong>Certificate of Deposit (CD):</strong> Fixed-term deposits</li>
        <li><strong>Business Account:</strong> Business banking accounts</li>
      </ul>

      <h3>Managing Your Bank Accounts</h3>
      
      <h4>Update Balances</h4>
      <ul>
        <li>Click "Edit" next to any account</li>
        <li>Update the current balance</li>
        <li>Balances are timestamped for historical tracking</li>
        <li>Consider updating monthly or quarterly</li>
      </ul>

      <h4>View Account Details</h4>
      <ul>
        <li>Click on an account to view full details</li>
        <li>See balance history and changes over time</li>
        <li>View associated beneficiaries</li>
        <li>Access account notes and special instructions</li>
      </ul>

      <h4>Delete Accounts</h4>
      <ul>
        <li>Only delete closed accounts</li>
        <li>Confirm deletion to prevent accidental removal</li>
        <li>Deleted accounts are removed from estate calculations</li>
      </ul>

      <h3>Security & Privacy</h3>
      <ul>
        <li><strong>Encrypted Storage:</strong> All account information is AES-256 encrypted</li>
        <li><strong>Partial Numbers Only:</strong> We recommend storing only last 4 digits</li>
        <li><strong>No Bank Login:</strong> We never ask for online banking credentials</li>
        <li><strong>Manual Entry Only:</strong> You control what information to include</li>
        <li><strong>Access Logging:</strong> All access to account data is logged</li>
      </ul>

      <h3>Joint Accounts</h3>
      <p>For joint bank accounts:</p>
      <ul>
        <li>Mark the account as "Joint Account"</li>
        <li>Note the co-owner in the account details</li>
        <li>Be aware that joint accounts may pass outside your will</li>
        <li>Consult with an attorney about joint account inheritance</li>
        <li>Consider right of survivorship implications</li>
      </ul>

      <h3>Beneficiary Designations</h3>
      <ul>
        <li>Some bank accounts have direct beneficiary designations (POD/TOD)</li>
        <li>These override will instructions</li>
        <li>Note any existing beneficiary designations</li>
        <li>Keep Logwill records consistent with bank records</li>
        <li>Update both when making changes</li>
      </ul>

      <h3>Best Practices</h3>
      <ul>
        <li>Update balances at least quarterly</li>
        <li>Include all accounts, even small balances</li>
        <li>Document account access information separately</li>
        <li>Inform your executor where to find account details</li>
        <li>Keep track of online banking credentials (separately)</li>
        <li>Note any automatic payments or deposits</li>
      </ul>

      <h3>Integration with Estate Planning</h3>
      <ul>
        <li>Bank accounts contribute to total estate value</li>
        <li>Used in tax planning calculations</li>
        <li>Helps determine federal estate tax liability</li>
        <li>Assists in equitable beneficiary distributions</li>
        <li>Provides complete financial picture for executors</li>
      </ul>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 my-6">
        <p className="text-sm font-medium text-blue-900">
          <strong>Privacy Note:</strong> Logwill never connects directly to your bank or requires your online banking credentials. All information is manually entered by you and stored with bank-level encryption. You control what details to include.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Adding Bank Accounts"
      category="Financial Assets"
      content={content}
    />
  );
}
