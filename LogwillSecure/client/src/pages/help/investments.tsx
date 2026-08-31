import HelpArticle from "@/components/help-article";

export default function InvestmentsHelp() {
  const content = (
    <>
      <h2>Investment Holdings Tracking</h2>
      <p>Track stocks, bonds, mutual funds, and other investments to maintain an accurate picture of your total estate value.</p>

      <h3>Adding Investment Holdings</h3>
      <ol>
        <li>Go to Investments from your dashboard</li>
        <li>Click "Add Investment"</li>
        <li>Select investment type: Stocks, Bonds, Mutual Funds, ETFs, REITs, etc.</li>
        <li>Enter ticker symbol or fund name</li>
        <li>Add number of shares/units and current value</li>
        <li>Include brokerage account information</li>
        <li>Save the investment</li>
      </ol>

      <h3>Investment Types</h3>
      <ul>
        <li><strong>Stocks:</strong> Individual company shares</li>
        <li><strong>Bonds:</strong> Government or corporate bonds</li>
        <li><strong>Mutual Funds:</strong> Professionally managed investment funds</li>
        <li><strong>ETFs:</strong> Exchange-traded funds</li>
        <li><strong>REITs:</strong> Real estate investment trusts</li>
        <li><strong>Commodities:</strong> Gold, silver, other commodities</li>
        <li><strong>Alternative Investments:</strong> Private equity, hedge funds, etc.</li>
      </ul>

      <h3>Brokerage Account Information</h3>
      <ul>
        <li>Name of brokerage firm</li>
        <li>Account type (Individual, Joint, IRA, 401(k), etc.)</li>
        <li>Account number (last 4 digits)</li>
        <li>Beneficiary designations (if applicable)</li>
        <li>Contact information for the firm</li>
      </ul>

      <h3>Retirement Accounts</h3>
      <p>Special considerations for retirement investments:</p>
      <ul>
        <li><strong>Beneficiary Designations:</strong> These override your will</li>
        <li><strong>Keep Updated:</strong> Ensure designations match your estate plan</li>
        <li><strong>Tax Implications:</strong> Different rules for inherited IRAs/401(k)s</li>
        <li><strong>Required Distributions:</strong> Note any RMD requirements</li>
      </ul>

      <h3>Updating Investment Values</h3>
      <ul>
        <li>Update at least quarterly for accurate estate valuation</li>
        <li>Use year-end values for tax planning</li>
        <li>Track cost basis for tax purposes</li>
        <li>Note any unrealized gains or losses</li>
      </ul>

      <h3>Estate Planning Considerations</h3>
      <ul>
        <li>Some investments may have transfer restrictions</li>
        <li>Consider tax implications of transferring investments</li>
        <li>Step-up in basis benefits for inherited stocks</li>
        <li>Coordinate with beneficiary designations</li>
        <li>Plan for liquidity needs (to pay estate taxes/debts)</li>
      </ul>
    </>
  );

  return <HelpArticle title="Investment Holdings Tracking" category="Financial Assets" content={content} />;
}
