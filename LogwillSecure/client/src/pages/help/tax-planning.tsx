import HelpArticle from "@/components/help-article";

export default function TaxPlanningHelp() {
  const content = (
    <>
      <h2>Tax Planning Scenarios</h2>
      <p>Create and analyze estate tax planning scenarios to minimize tax liability and maximize inheritance for your beneficiaries.</p>

      <h3>Understanding Estate Taxes</h3>
      <ul>
        <li><strong>Federal Estate Tax:</strong> Tax on estates exceeding the federal exemption ($13.61M for 2024)</li>
        <li><strong>State Estate Tax:</strong> Some states have lower exemption thresholds</li>
        <li><strong>Generation-Skipping Tax:</strong> Additional tax when leaving assets to grandchildren</li>
        <li><strong>Income Tax:</strong> Beneficiaries may owe tax on inherited retirement accounts</li>
      </ul>

      <h3>Creating Tax Planning Scenarios</h3>
      <ol>
        <li>Navigate to Tax Planning from your dashboard</li>
        <li>Click "Create Tax Scenario"</li>
        <li>Name your scenario (e.g., "Current Plan," "With Trust," "Charitable Giving")</li>
        <li>The system calculates based on your total assets</li>
        <li>Adjust variables to see tax impact</li>
        <li>Compare different strategies</li>
      </ol>

      <h3>Tax Reduction Strategies</h3>
      <ul>
        <li><strong>Gifting:</strong> Annual exclusion gifts ($18,000 per person for 2024)</li>
        <li><strong>Charitable Donations:</strong> Reduce taxable estate while supporting causes</li>
        <li><strong>Trusts:</strong> Irrevocable trusts can remove assets from taxable estate</li>
        <li><strong>Life Insurance:</strong> Can provide liquidity for tax payments</li>
        <li><strong>Marital Deduction:</strong> Unlimited transfers to spouse</li>
        <li><strong>Family Limited Partnerships:</strong> Valuation discounts</li>
      </ul>

      <h3>Scenario Variables</h3>
      <p>Adjust these factors in your scenarios:</p>
      <ul>
        <li>Total estate value</li>
        <li>Federal exemption amount (changes with legislation)</li>
        <li>State exemption (if applicable)</li>
        <li>Charitable bequests</li>
        <li>Gifting strategies</li>
        <li>Trust structures</li>
        <li>Marital deduction utilization</li>
      </ul>

      <h3>Comparing Scenarios</h3>
      <ul>
        <li>View side-by-side comparisons</li>
        <li>See estimated tax liability for each scenario</li>
        <li>Calculate net inheritance to beneficiaries</li>
        <li>Identify optimal strategies</li>
        <li>Export scenarios for attorney review</li>
      </ul>

      <h3>Working with Professionals</h3>
      <ul>
        <li>Use Logwill scenarios as discussion starters</li>
        <li>Consult with estate planning attorney</li>
        <li>Work with tax professional or CPA</li>
        <li>Financial advisor can help implement strategies</li>
        <li>Regular reviews as laws and assets change</li>
      </ul>

      <h3>Important Considerations</h3>
      <ul>
        <li>Tax laws change frequently - stay updated</li>
        <li>Federal exemption may decrease in future years</li>
        <li>State laws vary significantly</li>
        <li>Some strategies are irrevocable - get professional advice</li>
        <li>Balance tax savings with family goals</li>
      </ul>
    </>
  );

  return <HelpArticle title="Tax Planning Scenarios" category="Financial Assets" content={content} />;
}
