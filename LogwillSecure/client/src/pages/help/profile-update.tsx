import HelpArticle from "@/components/help-article";

export default function ProfileUpdateHelp() {
  const content = (
    <>
      <h2>Updating Profile Information</h2>
      <p>Keep your personal information current to ensure smooth estate management and proper communication with beneficiaries.</p>

      <h3>Accessing Your Profile</h3>
      <ol>
        <li>Click on your profile icon/name in the top navigation</li>
        <li>Select "Profile" from the dropdown menu</li>
        <li>Or navigate to Settings → Profile</li>
      </ol>

      <h3>Profile Information You Can Update</h3>
      <ul>
        <li><strong>Personal Details:</strong> First name, last name, date of birth</li>
        <li><strong>Contact Information:</strong> Email address, phone number</li>
        <li><strong>Address:</strong> Residential address (important for jurisdictional requirements)</li>
        <li><strong>Profile Photo:</strong> Upload or change your profile image</li>
        <li><strong>Emergency Contacts:</strong> Quick access to emergency contact management</li>
      </ul>

      <h3>Updating Email Address</h3>
      <ol>
        <li>Go to your Profile page</li>
        <li>Click "Edit" next to email address</li>
        <li>Enter new email address</li>
        <li>Verify new email through confirmation link</li>
        <li>Old email remains active until new one is verified</li>
      </ol>

      <h3>Changing Your Password</h3>
      <ol>
        <li>Navigate to Settings → Security</li>
        <li>Click "Change Password"</li>
        <li>Enter current password</li>
        <li>Enter new password (must meet security requirements)</li>
        <li>Confirm new password</li>
        <li>Save changes</li>
      </ol>

      <h3>Profile Photo Guidelines</h3>
      <ul>
        <li>Supported formats: JPG, PNG</li>
        <li>Maximum file size: 5MB</li>
        <li>Recommended size: 400x400 pixels</li>
        <li>Use a clear, professional photo</li>
      </ul>

      <h3>Why Keep Information Current</h3>
      <ul>
        <li><strong>Legal Validity:</strong> Accurate information ensures proper legal documentation</li>
        <li><strong>Communication:</strong> Correct contact details for important notifications</li>
        <li><strong>Jurisdiction:</strong> Address determines applicable laws for your estate</li>
        <li><strong>Executor Access:</strong> Helps executors contact beneficiaries and authorities</li>
      </ul>

      <h3>Important Updates to Make</h3>
      <ul>
        <li>Change of address (especially moving to different state/country)</li>
        <li>New phone number or email</li>
        <li>Marital status changes (update name if applicable)</li>
        <li>Significant life events</li>
      </ul>
    </>
  );

  return <HelpArticle title="Updating Profile Information" category="Account Settings" content={content} />;
}
