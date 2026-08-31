import { neon } from '@neondatabase/serverless';

/**
 * Production Database Migration Script
 * Updates subscription_limits table from old pricing to new pricing
 * 
 * Run with: npx tsx migrate-production-pricing.ts
 */

async function migratePricing() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL environment variable not found');
    process.exit(1);
  }

  console.log('🔄 Connecting to database...');
  const sql = neon(databaseUrl);

  try {
    console.log('📊 Checking current plans...');
    const currentPlans = await sql`
      SELECT plan_name, plan_price 
      FROM subscription_limits 
      ORDER BY CAST(plan_price AS DECIMAL)
    `;
    
    console.log('Current plans in database:');
    currentPlans.forEach((plan: any) => {
      console.log(`  - ${plan.plan_name}: $${plan.plan_price}`);
    });

    console.log('\n🗑️  Deleting old plans...');
    const deleteResult = await sql`
      DELETE FROM subscription_limits 
      WHERE plan_name IN ('basic', 'professional', 'premium')
    `;
    console.log(`   Deleted ${deleteResult.length} old plans`);

    console.log('\n➕ Inserting new plans...');
    await sql`
      INSERT INTO subscription_limits (
        plan_name, 
        plan_price, 
        max_wills, 
        max_beneficiaries, 
        max_properties, 
        max_edits_per_month, 
        max_documents, 
        features
      )
      VALUES
        (
          'free', 
          '0.00', 
          1, 
          1, 
          1, 
          10, 
          5, 
          ARRAY[
            '1 will instruction', 
            '1 beneficiary', 
            '1 property', 
            '1 emergency contact', 
            'Basic document storage'
          ]
        ),
        (
          'basic', 
          '3.00', 
          3, 
          5, 
          3, 
          20, 
          20, 
          ARRAY[
            'Up to 3 will instructions', 
            'Up to 5 beneficiaries', 
            'Up to 3 properties', 
            'Up to 3 emergency contacts', 
            'All security features', 
            'Biometric authentication', 
            '2FA protection'
          ]
        ),
        (
          'family', 
          '9.99', 
          -1, 
          -1, 
          -1, 
          -1, 
          -1, 
          ARRAY[
            'Unlimited everything', 
            'All security & biometric features', 
            'Advanced analytics', 
            'Video wills', 
            'Legacy messages', 
            'Trust management', 
            '24/7 premium support'
          ]
        )
    `;
    console.log('   Inserted 3 new plans');

    console.log('\n✅ Verifying new plans...');
    const newPlans = await sql`
      SELECT plan_name, plan_price, max_wills, max_beneficiaries, max_properties
      FROM subscription_limits 
      ORDER BY CAST(plan_price AS DECIMAL)
    `;
    
    console.log('New plans in database:');
    newPlans.forEach((plan: any) => {
      console.log(`  - ${plan.plan_name}: $${plan.plan_price} (${plan.max_wills === -1 ? 'unlimited' : plan.max_wills} wills, ${plan.max_beneficiaries === -1 ? 'unlimited' : plan.max_beneficiaries} beneficiaries)`);
    });

    console.log('\n✅ Migration completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('   1. Visit https://logwill.com/api/subscription-limits to verify');
    console.log('   2. Test checkout to ensure new prices appear');
    console.log('   3. Redeploy production if needed');

  } catch (error: any) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

migratePricing();
