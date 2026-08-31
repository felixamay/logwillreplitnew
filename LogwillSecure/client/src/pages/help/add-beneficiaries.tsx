import HelpArticle from "@/components/help-article";

export default function AddBeneficiariesHelp() {
  const content = (
    <>
      <h2>Adding Beneficiaries to Your Estate</h2>
      <p>
        Beneficiaries are the individuals or organizations who will receive your assets after your passing. Properly documenting your beneficiaries ensures a smooth estate distribution process.
      </p>

      <h3>Step 1: Access the Beneficiaries Page</h3>
      <p>
        From your dashboard, click on "Beneficiaries" in the sidebar navigation menu. This will take you to your beneficiaries management page.
      </p>

      <h3>Step 2: Add a New Beneficiary</h3>
      <p>
        Click the "Add Beneficiary" button to open the beneficiary form. You'll need to provide the following information:
      </p>
      <ul>
        <li><strong>Full Name:</strong> The beneficiary's complete legal name</li>
        <li><strong>Relationship:</strong> Their relationship to you (spouse, child, sibling, friend, organization, etc.)</li>
        <li><strong>Email Address:</strong> A valid email for contact purposes</li>
        <li><strong>Phone Number:</strong> Contact phone number</li>
        <li><strong>Address:</strong> Physical mailing address</li>
        <li><strong>Allocation Percentage:</strong> What percentage of your estate they will receive</li>
        <li><strong>Date of Birth:</strong> Beneficiary's date of birth (for identification purposes)</li>
      </ul>

      <h3>Step 3: Define Asset Allocation</h3>
      <p>
        Specify what percentage or specific assets each beneficiary should receive. You can:
      </p>
      <ul>
        <li>Assign percentage-based distributions (e.g., 50% to spouse, 25% to each child)</li>
        <li>Designate specific properties or assets to particular beneficiaries</li>
        <li>Create primary and contingent beneficiaries (backup beneficiaries)</li>
      </ul>

      <h3>Step 4: Add Multiple Beneficiaries</h3>
      <p>
        You can add as many beneficiaries as needed. The system will help you track total allocation percentages to ensure they add up to 100% if using percentage-based distribution.
      </p>

      <h3>Step 5: Update Beneficiary Information</h3>
      <p>
        Beneficiary information can be updated at any time by clicking the "Edit" button next to their name. Keep this information current to avoid distribution delays.
      </p>

      <h3>Best Practices</h3>
      <ul>
        <li><strong>Keep Information Current:</strong> Regularly update contact information and verify beneficiary details</li>
        <li><strong>Multiple Contact Methods:</strong> Provide both email and phone numbers for reliable communication</li>
        <li><strong>Clear Relationships:</strong> Accurately describe the relationship to avoid confusion</li>
        <li><strong>Backup Beneficiaries:</strong> Consider naming contingent beneficiaries in case primary beneficiaries predecease you</li>
        <li><strong>Review Regularly:</strong> Review beneficiary designations annually or after major life events</li>
      </ul>

      <h3>Types of Beneficiaries</h3>
      <ul>
        <li><strong>Primary Beneficiaries:</strong> First in line to receive assets</li>
        <li><strong>Contingent Beneficiaries:</strong> Receive assets if primary beneficiaries cannot</li>
        <li><strong>Per Stirpes:</strong> Distribution passes to beneficiary's descendants if they predecease you</li>
        <li><strong>Organizations:</strong> Charities or institutions can also be named as beneficiaries</li>
      </ul>

      <div className="bg-yellow-50 border-l-4 border-yellow-600 p-4 my-6">
        <p className="text-sm font-medium text-yellow-900">
          <strong>Important:</strong> If you remove or change beneficiaries, make sure to update your will instructions accordingly to reflect these changes. Inconsistencies between your will and beneficiary list can cause legal complications.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Adding Beneficiaries to Your Estate"
      category="Getting Started"
      content={content}
    />
  );
}
