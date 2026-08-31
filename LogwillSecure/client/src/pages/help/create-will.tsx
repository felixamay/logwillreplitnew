import HelpArticle from "@/components/help-article";

export default function CreateWillHelp() {
  const content = (
    <>
      <h2>How to Create Your First Will</h2>
      <p>
        Creating your digital will with Logwill is a straightforward process that ensures your wishes are properly documented and legally binding. Follow these steps to create your first will.
      </p>

      <h3>Step 1: Navigate to Will Instructions</h3>
      <p>
        From your dashboard, click on "Will Instructions" in the sidebar menu or select the "Manage Will" button on your dashboard overview card.
      </p>

      <h3>Step 2: Write Your Will Instructions</h3>
      <p>
        In the will instructions page, you'll find a text editor where you can write your complete will. Include:
      </p>
      <ul>
        <li><strong>Asset Distribution:</strong> Clearly state how you want your assets divided among beneficiaries</li>
        <li><strong>Specific Bequests:</strong> List any specific items you want to leave to particular individuals</li>
        <li><strong>Executor Information:</strong> Name the person who will execute your will</li>
        <li><strong>Guardian Appointments:</strong> If applicable, designate guardians for minor children</li>
        <li><strong>Special Instructions:</strong> Include any additional wishes or conditions</li>
      </ul>

      <h3>Step 3: Add Beneficiaries</h3>
      <p>
        Before finalizing your will, make sure you've added all beneficiaries in the Beneficiaries section. This ensures proper asset distribution and provides complete contact information for each beneficiary.
      </p>

      <h3>Step 4: Review and Save</h3>
      <p>
        Carefully review all your will instructions for accuracy and completeness. Click the "Save Will Instructions" button to store your document securely.
      </p>

      <h3>Step 5: Digital Signature</h3>
      <p>
        Once your will is complete, navigate to the Digital Signature page to sign your will. This creates a legally binding, timestamped signature that validates your will. You can access this from the dashboard or through Settings → Digital Signature.
      </p>

      <h3>Step 6: Witness Validation</h3>
      <p>
        After signing, you may need to have your will validated by approved witnesses or a notary, depending on your jurisdiction's requirements. Logwill will guide you through this process and maintain all verification records.
      </p>

      <h3>Important Notes</h3>
      <ul>
        <li>Your will is automatically saved and encrypted with military-grade security</li>
        <li>You can update your will at any time by revisiting the Will Instructions page</li>
        <li>All changes are timestamped and logged in an audit trail</li>
        <li>Consider consulting with a legal professional to ensure your will meets all jurisdictional requirements</li>
      </ul>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 my-6">
        <p className="text-sm font-medium text-blue-900">
          <strong>Pro Tip:</strong> Update your will whenever you experience major life changes such as marriage, divorce, birth of children, acquisition of significant assets, or changes in your wishes.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="How to Create Your First Will"
      category="Getting Started"
      content={content}
    />
  );
}
