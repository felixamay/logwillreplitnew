import HelpArticle from "@/components/help-article";

export default function UploadDocumentsHelp() {
  const content = (
    <>
      <h2>Uploading Important Documents</h2>
      <p>
        Logwill allows you to securely store all your important estate planning documents in one centralized, encrypted location. This ensures your beneficiaries and executors can access crucial information when needed.
      </p>

      <h3>Step 1: Navigate to Documents</h3>
      <p>
        From your dashboard, click on "Documents" in the sidebar menu to access your document management center.
      </p>

      <h3>Step 2: Upload Documents</h3>
      <p>
        Click the "Upload Document" button and follow these steps:
      </p>
      <ol>
        <li>Select the document file from your computer</li>
        <li>Choose a document category (Will, Property Deed, Insurance Policy, etc.)</li>
        <li>Add a descriptive title for easy identification</li>
        <li>Optionally add notes or descriptions</li>
        <li>Click "Upload" to save the document securely</li>
      </ol>

      <h3>Supported Document Types</h3>
      <p>Logwill supports the following file formats:</p>
      <ul>
        <li><strong>PDFs:</strong> .pdf files (recommended for legal documents)</li>
        <li><strong>Images:</strong> .jpg, .jpeg, .png (for scanned documents or photos)</li>
        <li><strong>Documents:</strong> .doc, .docx, .txt (for text-based files)</li>
      </ul>

      <h3>Document Categories</h3>
      <p>Organize your documents into these categories for easy retrieval:</p>
      <ul>
        <li><strong>Will & Testament:</strong> Your signed will and related documents</li>
        <li><strong>Property Deeds:</strong> Real estate ownership documents</li>
        <li><strong>Insurance Policies:</strong> Life, health, property insurance documents</li>
        <li><strong>Financial Records:</strong> Bank statements, investment records</li>
        <li><strong>Tax Documents:</strong> Tax returns and related filings</li>
        <li><strong>Medical Records:</strong> Important health information and directives</li>
        <li><strong>Legal Agreements:</strong> Contracts, trusts, power of attorney</li>
        <li><strong>Identification:</strong> Passport, driver's license, birth certificate copies</li>
        <li><strong>Other:</strong> Any additional important documents</li>
      </ul>

      <h3>Security & Storage</h3>
      <ul>
        <li>All documents are encrypted with AES-256 encryption</li>
        <li>Files are stored securely on protected servers</li>
        <li>Maximum file size: 10MB per document</li>
        <li>Only you and authorized parties can access your documents</li>
        <li>All document access is logged for security</li>
      </ul>

      <h3>Managing Your Documents</h3>
      <p>After uploading, you can:</p>
      <ul>
        <li><strong>View:</strong> Preview documents directly in your browser</li>
        <li><strong>Download:</strong> Save copies to your local device</li>
        <li><strong>Update:</strong> Replace documents with newer versions</li>
        <li><strong>Delete:</strong> Remove outdated or unnecessary documents</li>
        <li><strong>Share:</strong> Grant access to specific beneficiaries or executors</li>
      </ul>

      <h3>Best Practices</h3>
      <ul>
        <li>Upload high-quality scans of important physical documents</li>
        <li>Use descriptive titles and add relevant notes</li>
        <li>Keep documents organized by category</li>
        <li>Regularly update documents when they change</li>
        <li>Remove outdated versions to avoid confusion</li>
        <li>Verify that uploaded documents are readable and complete</li>
      </ul>

      <div className="bg-green-50 border-l-4 border-green-600 p-4 my-6">
        <p className="text-sm font-medium text-green-900">
          <strong>Security Note:</strong> Logwill uses bank-level encryption to protect your documents. Your files are encrypted both in transit and at rest, ensuring maximum security for your sensitive information.
        </p>
      </div>
    </>
  );

  return (
    <HelpArticle
      title="Uploading Important Documents"
      category="Getting Started"
      content={content}
    />
  );
}
