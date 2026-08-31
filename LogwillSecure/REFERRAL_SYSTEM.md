# 🎁 Referral System - Complete Guide

## Version 4.0.0 - November 14, 2025

---

## Overview
Your LogWill estate planning application now has a **complete referral system** where users earn **3% commission on every payment** their referrals make - **for life!**

### Key Features
✅ **3% Lifetime Commission** - Earn 3% every time your referred user pays their monthly subscription  
✅ **Automatic Calculations** - Stripe webhook automatically records commissions  
✅ **Domain-Based Links** - Share simple links like `logwill.com/register?ref=yourname`  
✅ **Real-Time Tracking** - View earnings, referral stats, and commission history  
✅ **Payout Requests** - Users can request withdrawals anytime  

---

## How It Works

### 1. User Gets Referral Link
Every user automatically gets a unique referral link based on their username:
```
https://logwill.com/register?ref=johndoe
```

### 2. Friend Signs Up Using Link
When someone clicks the link and registers:
- System captures the `?ref=johndoe` parameter
- New user is linked to the referrer (John Doe)
- Referral relationship is created in the database

### 3. Friend Pays for Subscription
When the referred user pays their monthly subscription ($3 or $9.99):
- Stripe sends a webhook to your backend
- System automatically calculates 3% commission
- Commission is recorded and added to referrer's earnings

### 4. Referrer Gets Paid Forever
**As long as the referred user keeps paying**, the referrer earns 3% every month:
- **Basic plan ($3/month)**: Referrer earns $0.09/month per referral
- **Family plan ($9.99/month)**: Referrer earns $0.30/month per referral

### 5. Referrer Requests Payout
Users can request to withdraw their earnings at any time through the API.

---

## Technical Implementation

### Database Schema

#### Users Table (Updated)
```sql
ALTER TABLE users ADD COLUMN referred_by VARCHAR;
ALTER TABLE users ADD COLUMN referral_code VARCHAR UNIQUE;
```

#### Referrals Table
Tracks who referred whom:
```sql
CREATE TABLE referrals (
  id SERIAL PRIMARY KEY,
  referrer_id VARCHAR NOT NULL REFERENCES users(id),
  referred_id VARCHAR NOT NULL REFERENCES users(id),
  referral_code VARCHAR NOT NULL,
  status VARCHAR NOT NULL DEFAULT 'active',
  total_earnings DECIMAL(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Commissions Table
Records every commission payment:
```sql
CREATE TABLE commissions (
  id SERIAL PRIMARY KEY,
  referral_id INTEGER NOT NULL REFERENCES referrals(id),
  referrer_id VARCHAR NOT NULL REFERENCES users(id),
  referred_id VARCHAR NOT NULL REFERENCES users(id),
  subscription_id VARCHAR NOT NULL,
  payment_amount DECIMAL(10, 2) NOT NULL,
  commission_amount DECIMAL(10, 2) NOT NULL,
  commission_rate DECIMAL(5, 2) NOT NULL DEFAULT 3.00,
  status VARCHAR NOT NULL DEFAULT 'pending',
  payment_date TIMESTAMP NOT NULL,
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Payouts Table
Tracks withdrawal requests:
```sql
CREATE TABLE payouts (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES users(id),
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR NOT NULL DEFAULT 'pending',
  payment_method VARCHAR NOT NULL,
  account_details TEXT,
  processed_by VARCHAR,
  processed_at TIMESTAMP,
  failure_reason TEXT,
  transaction_id VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Endpoints

### GET /api/referrals
Get user's referral stats and link.

**Authentication:** Required

**Response:**
```json
{
  "referralCode": "johndoe",
  "referralLink": "https://logwill.com/register?ref=johndoe",
  "totalReferrals": 5,
  "activeReferrals": 4,
  "totalEarnings": 12.45,
  "referrals": [
    {
      "id": 1,
      "referrerId": "user_abc123",
      "referredId": "user_def456",
      "referralCode": "johndoe",
      "status": "active",
      "totalEarnings": "2.70",
      "createdAt": "2025-11-01T00:00:00.000Z"
    }
  ]
}
```

### GET /api/referrals/commissions
Get commission history.

**Authentication:** Required

**Response:**
```json
{
  "commissions": [
    {
      "id": 1,
      "referralId": 1,
      "referrerId": "user_abc123",
      "referredId": "user_def456",
      "subscriptionId": "sub_xyz789",
      "paymentAmount": "9.99",
      "commissionAmount": "0.30",
      "commissionRate": "3.00",
      "status": "pending",
      "paymentDate": "2025-11-14T00:00:00.000Z",
      "createdAt": "2025-11-14T00:00:00.000Z"
    }
  ],
  "total": 12.45
}
```

### POST /api/referrals/payout
Request a payout.

**Authentication:** Required

**Request Body:**
```json
{
  "amount": 10.00,
  "paymentMethod": "bank_transfer",
  "accountDetails": "Bank: Wells Fargo, Account: ****1234"
}
```

**Response:**
```json
{
  "message": "Payout request submitted successfully. Admin will process it soon.",
  "amount": 10.00
}
```

---

## Registration Flow with Referrals

### 1. User Clicks Referral Link
```
https://logwill.com/register?ref=johndoe
```

### 2. Frontend Captures Referral Code
The register page needs to extract the `ref` parameter from the URL:

```typescript
// In your register component
const searchParams = new URLSearchParams(window.location.search);
const referralCode = searchParams.get('ref');

// Include in registration request
const response = await fetch('/api/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'newuser',
    email: 'newuser@example.com',
    password: 'password123',
    firstName: 'New',
    lastName: 'User',
    userRole: 'client',
    referralCode: referralCode // Pass the referral code
  })
});
```

### 3. Backend Creates Referral Record
```typescript
// In server/standalone-auth.ts (already implemented)
if (referralCode) {
  const referrer = await storage.getUserByReferralCode(referralCode);
  if (referrer) {
    await storage.createReferral({
      referrerId: referrer.id,
      referredId: user.id,
      referralCode: referralCode,
      status: "active",
      totalEarnings: "0.00",
    });
  }
}
```

---

## Stripe Webhook Commission Logic

When a subscription payment succeeds, the webhook automatically:

1. **Gets the payer** from the subscription
2. **Checks if they were referred** by looking at `users.referredBy`
3. **Finds the referrer** using their referral code
4. **Calculates 3% commission** from the payment amount
5. **Creates commission record** in the database
6. **Updates total earnings** for the referral

```typescript
// Automatic commission calculation (already implemented)
case "invoice.payment_succeeded": {
  const invoice = event.data.object as Stripe.Invoice;
  
  // Get payment amount in cents
  const paymentAmount = invoice.total; // e.g., 999 cents = $9.99
  
  // Calculate 3% commission
  const commissionAmount = (paymentAmount * 0.03) / 100; // e.g., $0.30
  
  // Create commission record
  await storage.createCommission({
    referralId: referralRecord.id,
    referrerId: referrer.id,
    referredId: payer.id,
    subscriptionId: invoice.subscription,
    paymentAmount: (paymentAmount / 100).toFixed(2),
    commissionAmount: commissionAmount.toFixed(2),
    commissionRate: '3.00',
    status: 'pending',
    paymentDate: new Date(),
  });
}
```

---

## Example Commission Calculations

### Basic Plan ($3/month)
- Subscription price: $3.00
- Commission rate: 3%
- Referrer earns: **$0.09 per month**
- 10 referrals = **$0.90/month**
- 100 referrals = **$9.00/month**

### Family Plan ($9.99/month)
- Subscription price: $9.99
- Commission rate: 3%
- Referrer earns: **$0.30 per month**
- 10 referrals = **$3.00/month**
- 100 referrals = **$30.00/month**

### Real-World Example
If you refer:
- 20 Basic users ($3/month each) = $0.09 × 20 = **$1.80/month**
- 10 Family users ($9.99/month each) = $0.30 × 10 = **$3.00/month**
- **Total monthly earnings: $4.80**
- **Annual earnings: $57.60**

---

## What Happens When a Subscription is Cancelled?

When a referred user cancels their subscription:
1. **Commissions stop immediately** - No more monthly payments
2. **Referral status remains "active"** - In case they resubscribe
3. **Past commissions remain** - User keeps what they earned
4. **Earnings don't decrease** - Total just stops growing

---

## Admin Dashboard (Future Enhancement)

You can add an admin page to:
- View all pending payouts
- Approve/reject payout requests
- Process payments via Stripe Connect, PayPal, or manual bank transfer
- View referral program analytics

---

## Frontend Implementation Guide

### 1. Update Register Page
Add referral code capture to `client/src/pages/register.tsx`:

```typescript
import { useLocation } from 'wouter';

export function RegisterPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const referralCode = searchParams.get('ref');
  
  // Include referralCode in your registration form submission
  const handleSubmit = async (data) => {
    await fetch('/api/register', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        referralCode: referralCode
      })
    });
  };
}
```

### 2. Create Referral Dashboard Page
Create `client/src/pages/referrals.tsx`:

```typescript
import { useQuery } from '@tanstack/react-query';

export function ReferralsPage() {
  const { data: stats } = useQuery({
    queryKey: ['/api/referrals']
  });
  
  const { data: commissions } = useQuery({
    queryKey: ['/api/referrals/commissions']
  });
  
  return (
    <div>
      <h1>Referral Dashboard</h1>
      
      {/* Referral Link */}
      <div>
        <h2>Your Referral Link</h2>
        <input readOnly value={stats?.referralLink} />
        <button onClick={() => navigator.clipboard.writeText(stats?.referralLink)}>
          Copy Link
        </button>
      </div>
      
      {/* Stats */}
      <div>
        <div>Total Referrals: {stats?.totalReferrals}</div>
        <div>Active Referrals: {stats?.activeReferrals}</div>
        <div>Total Earnings: ${stats?.totalEarnings}</div>
      </div>
      
      {/* Commission History */}
      <div>
        <h2>Commission History</h2>
        {commissions?.commissions.map(c => (
          <div key={c.id}>
            ${c.commissionAmount} on {new Date(c.paymentDate).toLocaleDateString()}
          </div>
        ))}
      </div>
      
      {/* Request Payout */}
      <button onClick={handlePayoutRequest}>
        Request Payout
      </button>
    </div>
  );
}
```

---

## Testing the Referral System

### Test Scenario 1: Create a Referral
1. Register user "alice" → Gets referral code `alice`
2. Share link: `http://localhost:5000/register?ref=alice`
3. Register user "bob" using Alice's link
4. Check database: `SELECT * FROM referrals WHERE referrer_id = (SELECT id FROM users WHERE username = 'alice');`
5. Should see Bob linked to Alice

### Test Scenario 2: Commission Calculation
1. Bob subscribes to Basic plan ($3/month)
2. Stripe webhook fires `invoice.payment_succeeded`
3. Commission record created: $0.09 for Alice
4. Check: `SELECT * FROM commissions WHERE referrer_id = (SELECT id FROM users WHERE username = 'alice');`

### Test Scenario 3: View Stats
1. Login as Alice
2. GET `/api/referrals`
3. Should show:
   - Total referrals: 1
   - Active referrals: 1
   - Total earnings: $0.09

---

## Deployment Checklist

- [x] Database tables created (referrals, commissions, payouts)
- [x] User table updated with referral fields
- [x] Registration captures referral codes
- [x] Stripe webhook calculates commissions
- [x] API endpoints created for stats and payouts
- [ ] Frontend register page updated to capture URL param
- [ ] Frontend referral dashboard created
- [ ] Admin payout processing UI (optional)

---

## Next Steps

1. **Update Register Page** - Add URL parameter capture for `?ref=` 
2. **Create Referral Dashboard** - Build UI to show earnings and referral link
3. **Test End-to-End** - Create test users and verify commissions work
4. **Deploy to Production** - Build and redeploy to logwill.com
5. **Monitor Webhooks** - Watch Stripe webhook logs to ensure commissions record

---

## Support & Questions

The referral system is now fully functional in your backend. All you need to do is:
1. Update the registration page to capture the referral code from the URL
2. Create a simple dashboard page to show users their referral stats
3. Test the flow with test Stripe payments

**Everything else is automatic!** 🎉
