import HelpArticle from "@/components/help-article";

export default function CryptoWalletsHelp() {
  const content = (
    <>
      <h2>Cryptocurrency Wallet Management</h2>
      <p>Add and track your cryptocurrency holdings as part of your estate planning. Logwill helps you document digital assets for proper inheritance.</p>

      <h3>Adding a Cryptocurrency Wallet</h3>
      <ol>
        <li>Navigate to Cryptocurrency from your dashboard</li>
        <li>Click "Add Cryptocurrency Wallet"</li>
        <li>Enter wallet details: Type (Bitcoin, Ethereum, etc.), Platform/Exchange, Wallet Address (last 6 characters), Current Value</li>
        <li>Add access notes (NOT private keys - store those securely elsewhere)</li>
        <li>Save to add to your portfolio</li>
      </ol>

      <h3>Security Best Practices</h3>
      <ul>
        <li><strong>NEVER store private keys or seed phrases in Logwill</strong></li>
        <li>Store recovery information in a secure hardware wallet or safety deposit box</li>
        <li>Provide only enough information for beneficiaries to locate assets</li>
        <li>Consider using a crypto inheritance service for secure key transfer</li>
      </ul>

      <h3>Information to Include</h3>
      <ul>
        <li>Cryptocurrency type and blockchain</li>
        <li>Exchange or wallet platform name</li>
        <li>Partial wallet address for identification</li>
        <li>Current approximate value</li>
        <li>Instructions on how to access (general guidance only)</li>
        <li>Location of private keys (e.g., "in safety deposit box")</li>
      </ul>

      <h3>Inheritance Planning for Crypto</h3>
      <ul>
        <li>Document all cryptocurrency holdings clearly</li>
        <li>Create detailed access instructions for executors</li>
        <li>Consider multi-signature wallets for inheritance</li>
        <li>Name a crypto-savvy executor if possible</li>
        <li>Update values regularly as crypto is volatile</li>
      </ul>
    </>
  );

  return <HelpArticle title="Cryptocurrency Wallet Management" category="Financial Assets" content={content} />;
}
