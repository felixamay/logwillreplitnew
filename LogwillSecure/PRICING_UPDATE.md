# Subscription Pricing Update - v3.4.0

## Overview
This document explains how to update the subscription pricing from the old plans to the new simplified pricing structure.

## Old Plans (v3.3.0 and earlier)
- **Basic**: $9.00/month (1 will, 3 beneficiaries, 3 properties)
- **Professional**: $29.00/month (3 wills, 10 beneficiaries, 10 properties)
- **Premium**: $99.00/month (unlimited everything)

## New Plans (v3.4.0)
- **Free**: $0.00 (1 will, 1 beneficiary, 1 property)
- **Basic**: $3.00/month (3 wills, 5 beneficiaries, 3 properties)
- **Family**: $9.99/month (unlimited everything)

## Why This Update Is Needed

The Stripe checkout creates prices dynamically based on what's stored in the `subscription_limits` database table. If your database still has the old plan prices, Stripe will charge the old amounts ($9, $29, $99) instead of the new amounts ($0, $3, $9.99).

## How to Update (Production)

### Step 1: Verify Current Plans
Visit this endpoint to see what plans are currently in the database:
```
GET https://logwill.com/api/subscription-limits
```

You should see either:
- Old plans (basic: $9, professional: $29, premium: $99) - **NEEDS UPDATE**
- New plans (free: $0, basic: $3, family: $9.99) - **Already updated**

### Step 2: Run the Migration
1. Make sure you're logged in as admin (felixames0808@gmail.com)
2. Use a tool like Postman, Insomnia, or curl to send this request:

```bash
POST https://logwill.com/api/admin/update-subscription-pricing
Content-Type: application/json

{
  "secret": "update-pricing-2025-v3.4"
}
```

**Example using curl:**
```bash
curl -X POST https://logwill.com/api/admin/update-subscription-pricing \
  -H "Content-Type: application/json" \
  -d '{"secret": "update-pricing-2025-v3.4"}' \
  --cookie "your-session-cookie"
```

### Step 3: Verify the Update
After running the migration, visit the subscription limits endpoint again to verify:
```
GET https://logwill.com/api/subscription-limits
```

You should now see the three new plans:
- `free` with price `0.00`
- `basic` with price `3.00`
- `family` with price `9.99`

### Step 4: Test Checkout
1. Try to subscribe to the Basic plan
2. Verify that Stripe shows **$3.00/month** (not $9.00)
3. Verify that the Family plan shows **$9.99/month** (not $99.00)

## What the Migration Does

The migration endpoint (`/api/admin/update-subscription-pricing`):
1. **Deletes** the old plans: basic, professional, premium
2. **Inserts** the new plans: free, basic, family
3. Returns a summary of changes made

## Security

- Requires admin authentication (only felixames0808@gmail.com can run it)
- Requires a secret key (`update-pricing-2025-v3.4`) to prevent accidental execution
- Can be run multiple times safely (will just re-insert the same data)

## Rollback

If you need to rollback to the old pricing for any reason, you can manually update the `subscription_limits` table in your database, or create a new migration endpoint with the old values.

## Development Migration (COMPLETED ✅)

**Date**: November 8, 2025  
**Status**: Successfully completed

The development database has been updated with the new pricing structure using direct SQL:

```sql
-- Delete old plans
DELETE FROM subscription_limits WHERE plan_name IN ('basic', 'professional', 'premium');

-- Insert new plans
INSERT INTO subscription_limits (plan_name, plan_price, max_wills, max_beneficiaries, max_properties, max_edits_per_month, max_documents, features)
VALUES
  ('free', '0.00', 1, 1, 1, 10, 5, ARRAY['1 will instruction', '1 beneficiary', '1 property', '1 emergency contact', 'Basic document storage']),
  ('basic', '3.00', 3, 5, 3, 20, 20, ARRAY['Up to 3 will instructions', 'Up to 5 beneficiaries', 'Up to 3 properties', 'Up to 3 emergency contacts', 'All security features', 'Biometric authentication', '2FA protection']),
  ('family', '9.99', -1, -1, -1, -1, -1, ARRAY['Unlimited everything', 'All security & biometric features', 'Advanced analytics', 'Video wills', 'Legacy messages', 'Trust management', '24/7 premium support']);
```

**Result**: 
- Deleted 3 old plans
- Inserted 3 new plans
- API endpoint verified: http://localhost:5000/api/subscription-limits returns new pricing

## Production Migration (PENDING ⚠️)

**IMPORTANT**: The production database at logwill.com still needs to be updated!

### Option 1: Using the Migration Endpoint (Recommended)

1. Make sure you're logged in as admin (felixames0808@gmail.com)
2. Use a tool like Postman, Insomnia, or curl to send this request:

```bash
POST https://logwill.com/api/admin/update-subscription-pricing
Content-Type: application/json

{
  "secret": "update-pricing-2025-v3.4"
}
```

**Example using curl:**
```bash
curl -X POST https://logwill.com/api/admin/update-subscription-pricing \
  -H "Content-Type: application/json" \
  -d '{"secret": "update-pricing-2025-v3.4"}' \
  --cookie "your-session-cookie"
```

### Option 2: Direct SQL via Replit Database UI

If the migration endpoint doesn't work, you can run the SQL directly:

1. Go to Replit → Database tab → Select Production database
2. Run the same SQL commands shown in the "Development Migration" section above
3. Verify with: `SELECT plan_name, plan_price FROM subscription_limits ORDER BY CAST(plan_price AS DECIMAL);`

Remember: Changes to the database in development do NOT affect production. You must run the migration in production separately.

## Troubleshooting

### "Invalid secret" error
Make sure you're sending the exact secret: `update-pricing-2025-v3.4`

### "Admin access required" error
Make sure you're logged in as admin (felixames0808@gmail.com)

### "Subscription limits already exist" when seeding
This is fine - it means the database already has plan data. Use the update-subscription-pricing endpoint instead.

### Stripe still showing old prices
1. Verify the database was updated (check `/api/subscription-limits`)
2. Clear your browser cache
3. Make sure you redeployed the latest code to production
4. Check that you're testing on the production deployment, not a preview

## Notes

- Existing subscriptions at old prices will continue at their current price until cancelled
- New subscriptions will use the new pricing immediately after the migration
- The migration is safe to run in production - it only affects future subscriptions, not existing ones
