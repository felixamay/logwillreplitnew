import HelpArticle from "@/components/help-article";

export default function WillInstructionsHelp() {
  const content = (
    <>
      <h2>Understanding Will Instructions</h2>
      <p>
        Will instructions are the core of your estate plan. They contain your explicit wishes regarding asset distribution, executor appointments, and special provisions. Understanding how to write clear, legally valid will instructions is essential.
      </p>

      <h3>What Are Will Instructions?</h3>
      <p>
        Will instructions are the written directives that specify:
      </p>
      <ul>
        <li>How your assets should be distributed after your death</li>
        <li>Who should execute your estate (executor/personal representative)</li>
        <li>Guardian appointments for minor children</li>
        <li>Specific bequests of personal property or sentimental items</li>
        <li>Funeral and burial preferences</li>
        <li>Any special conditions or trusts</li>
      </ul>

      <h3>Key Components of Will Instructions</h3>

      <h4>1. Opening Declaration</h4>
      <p>Begin your will with a clear statement of your identity and intent:</p>
      <div className="bg-gray-100 p-4 rounded my-4">
        <p className="text-sm font-mono">
          "I, [Your Full Legal Name], of [Your Address], being of sound mind and legal age, do hereby declare this to be my Last Will and Testament."
        </p>
      </div>

      <h4>2. Revocation of Prior Wills</h4>
      <p>State that this will supersedes all previous wills:</p>
      <div className="bg-gray-100 p-4 rounded my-4">
        <p className="text-sm font-mono">
          "I hereby revoke all prior wills and codicils that I have previously made."
        </p>
      </div>

      <h4>3. Executor Appointment</h4>
      <p>Name the person who will manage your estate:</p>
      <div className="bg-gray-100 p-4 rounded my-4">
        <p className="text-sm font-mono">
          "I appoint [Executor's Full Name] as the executor of this will. If they are unable or unwilling to serve, I appoint [Alternate Executor's Name] as alternate executor."
        </p>
      </div>

      <h4>4. Asset Distribution</h4>
      <p>Clearly state how your assets should be divided:</p>
      <ul>
        <li>Specific bequests (individual items to specific people)</li>
        <li>Percentage-based distributions</li>
        <li>Residuary clause (what happens to remaining assets)</li>
      </ul>

      <h4>5. Guardian Appointments (if applicable)</h4>
      <p>If you have minor children, appoint guardians:</p>
      <div className="bg-gray-100 p-4 rounded my-4">
        <p className="text-sm font-mono">
          "I appoint [Guardian's Name] as guardian for my minor children. If they cannot serve, I appoint [Alternate Guardian's Name]."
        </p>
      </div>

      <h3>Writing Tips for Clear Instructions</h3>
      <ul>
        <li><strong>Be Specific:</strong> Use full legal names and precise descriptions</li>
        <li><strong>Use Clear Language:</strong> Avoid ambiguous terms or confusing phrasing</li>
        <li><strong>Update Regularly:</strong> Review and update your will after major life changes</li>
        <li><strong>Be Comprehensive:</strong> Include all assets and beneficiaries</li>
        <li><strong>Consider Contingencies:</strong> Plan for scenarios where beneficiaries predecease you</li>
        <li><strong>Professional Review:</strong> Consider having an attorney review your will</li>
      </ul>

      <h3>Legal Requirements</h3>
      <p>For your will instructions to be legally valid:</p>
      <ul>
        <li>You must be of legal age (18+ in most jurisdictions)</li>
        <li>You must be of sound mind and not under duress</li>
        <li>The will must be properly witnessed (requirements vary by jurisdiction)</li>
        <li>Digital signatures must comply with electronic signature laws</li>
        <li>The document must clearly express your testamentary intent</li>
      </ul>

      <h3>Logwill's Digital Features</h3>
      <p>Logwill enhances traditional will instructions with:</p>
      <ul>
        <li><strong>Timestamping:</strong> Every save is timestamped for verification</li>
        <li><strong>Version Control:</strong> Track all changes and updates</li>
        <li><strong>Digital Signatures:</strong> Legally binding electronic signatures</li>
        <li><strong>Witness Validation:</strong> Streamlined witness and notary verification</li>
        <li><strong>Secure Storage:</strong> Encrypted, tamper-proof storage</li>
        <li><strong>Audit Trail:</strong> Complete history of all modifications</li>
      </ul>

      <h3>Common Mistakes to Avoid</h3>
      <ul>
        <li>Forgetting to update will after major life events</li>
        <li>Using vague or ambiguous language</li>
        <li>Not accounting for all assets</li>
        <li>Failing to name alternate beneficiaries or executors</li>
        <li>Inconsistencies between will and beneficiary designations</li>
        <li>Not properly executing the will (signatures, witnesses)</li>
      </ul>

      <div className="bg-purple-50 border-l-4 border-purple-600 p-4 my-6">
        <p className="text-sm font-medium text-purple-900">
          <strong>Legal Advice:</strong> While Logwill provides the tools to create and store your will, we recommend consulting with a licensed attorney in your jurisdiction to ensure your will meets all legal requirements and accurately reflects your wishes.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Understanding Will Instructions"
      category="Getting Started"
      content={content}
    />
  );
}
