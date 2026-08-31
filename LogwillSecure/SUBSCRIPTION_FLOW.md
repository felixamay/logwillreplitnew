# Subscription Flow & Admin Approval Logic

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         NEW USER REGISTRATION                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
                    User created with subscriptionPlan = NULL
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SUBSCRIPTION GUARD (Frontend)                         │
│  - Checks /api/subscription-status                                      │
│  - hasSubscription = false → REDIRECT TO /subscription                  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         SUBSCRIPTION PAGE                                │
│  User selects plan:                                                     │
│  - Basic ($9/month)                                                     │
│  - Professional ($29/month)                                             │
│  - Premium ($99/month)                                                  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
               POST /api/create-subscription { planName }
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    STRIPE CHECKOUT (Frontend)                            │
│  - Stripe Elements UI appears                                           │
│  - User enters card details                                             │
│  - Payment submitted                                                    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 STRIPE PROCESSES PAYMENT                                 │
│  - Creates subscription in Stripe                                       │
│  - Status: "active" or "trialing"                                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
              Stripe sends webhook: customer.subscription.created
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│          WEBHOOK HANDLER: /api/webhooks/stripe                          │
│                                                                          │
│  1. Updates subscriptions table:                                        │
│     - status: "active"                                                  │
│     - currentPeriodStart, currentPeriodEnd                              │
│                                                                          │
│  2. Updates users table:                                                │
│     - subscriptionPlan: "basic|professional|premium"                    │
│     - subscriptionStatus: "active"                                      │
│     - currentPeriodEnd: date                                            │
│     - paymentProcessor: "stripe"                                        │
│                                                                          │
│  ❌ DOES NOT SET: approved = true                                       │
│     (This requires admin action)                                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    USER STATE AFTER PAYMENT                              │
│  - hasSubscription: ✅ TRUE                                              │
│  - approved: ❌ FALSE (default)                                          │
│  - requiresApproval: ✅ TRUE                                             │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              SUBSCRIPTION GUARD (After Payment)                          │
│                                                                          │
│  Checks /api/subscription-status:                                       │
│  {                                                                       │
│    hasSubscription: true,                                               │
│    approved: false,                                                     │
│    requiresApproval: true                                               │
│  }                                                                       │
│                                                                          │
│  → Shows "Pending Approval" screen                                      │
│  → User CANNOT access dashboard yet                                     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    ADMIN APPROVAL WORKFLOW                               │
│                                                                          │
│  1. Admin logs in and visits /admin/user-approval                       │
│                                                                          │
│  2. Admin sees pending users via GET /api/admin/pending-users           │
│     (Users with: approved=false AND subscriptionPlan IS NOT NULL)       │
│                                                                          │
│  3. Admin clicks "Approve" or "Reject"                                  │
└─────────────────────────────────────────────────────────────────────────┘
                    │                               │
                    ▼                               ▼
        ┌───────────────────┐         ┌───────────────────────┐
        │   APPROVE USER    │         │    REJECT USER        │
        │                   │         │                       │
        │ POST /api/admin/  │         │ POST /api/admin/      │
        │ approve-user      │         │ reject-user           │
        │                   │         │                       │
        │ Sets:             │         │ Removes:              │
        │ - approved: true  │         │ - subscriptionPlan    │
        │ - approvedBy      │         │ - subscriptionStatus  │
        │ - approvedAt      │         │ - currentPeriodEnd    │
        │                   │         │ Sets approved: false  │
        └───────────────────┘         └───────────────────────┘
                    │                               │
                    ▼                               ▼
        ┌───────────────────┐         ┌───────────────────────┐
        │  USER APPROVED    │         │  USER REJECTED        │
        │  ✅ Full Access   │         │  ❌ Back to           │
        │  to Dashboard     │         │  Subscription Page    │
        └───────────────────┘         └───────────────────────┘
```

## Key Endpoints

### User Flow
- `GET /api/subscription-status` - Check if user has subscription & approval
- `POST /api/create-subscription` - Create Stripe subscription
- `POST /api/webhooks/stripe` - Handle Stripe events

### Admin Flow
- `GET /api/admin/pending-users` - List users waiting for approval
- `POST /api/admin/approve-user` - Approve a user (grants access)
- `POST /api/admin/reject-user` - Reject a user (removes subscription)

### Migration
- `POST /api/admin/run-approval-migration` - Add approval columns to production DB

## Current State Logic

### SubscriptionGuard (Frontend)
```javascript
if (hasSubscription === false) {
  // No subscription → Redirect to /subscription
  redirect("/subscription");
}
else if (requiresApproval === true) {
  // Paid but not approved → Show "Pending Approval" screen
  showPendingApprovalScreen();
}
else if (hasSubscription === true) {
  // Has subscription and approved → Grant access
  showDashboard();
}
```

### Subscription Status Endpoint
```javascript
// Checks BOTH tables for subscription
const stripeSubscription = subscriptions.find(user.id, status=['active','trialing']);
const userSubscription = users.find(user.id).subscriptionPlan !== null;

const hasSubscription = stripeSubscription || userSubscription;
const isApproved = user.userRole === 'admin' || user.approved === true;

return {
  hasSubscription,
  approved: isApproved,
  requiresApproval: hasSubscription && !isApproved
};
```

### Middleware: requireActiveSubscription
```javascript
// Checks BOTH tables for active subscription
const hasStripeSubscription = db.subscriptions.find(status=['active','trialing']);
const hasUserSubscription = db.users.find(subscriptionStatus='active');

if (!hasStripeSubscription && !hasUserSubscription) {
  return 402 "Active subscription required";
}
```

## Testing Guide

### Test 1: New User Subscription Flow
1. **Register new user** (e.g., john.soros@example.com)
2. **Login** → Should redirect to `/subscription`
3. **Select Professional plan** ($29/month)
4. **Enter test card**: `4242 4242 4242 4242`, any future date, any CVC
5. **Submit payment** → Stripe processes
6. **Webhook fires** → User subscription created
7. **Check status**: User should see "Pending Approval" screen ✅

### Test 2: Admin Approval
1. **Login as admin** (felixames0808@gmail.com)
2. **Visit** `/admin/user-approval`
3. **See pending user** (john.soros@example.com)
4. **Click "Approve"**
5. **User logs in** → Should access dashboard ✅

### Test 3: Admin Rejection
1. **Reject a pending user**
2. **User logs in** → Redirected to subscription page
3. **User must subscribe again** to get access

## Database Schema

### Users Table (Relevant Fields)
```sql
subscriptionPlan: "basic" | "professional" | "premium" | NULL
subscriptionStatus: "active" | "cancelled" | NULL
approved: BOOLEAN (default: false)
approvedBy: VARCHAR (admin user ID)
approvedAt: TIMESTAMP
```

### Subscriptions Table
```sql
userId: VARCHAR (references users.id)
planName: VARCHAR ("basic" | "professional" | "premium")
status: VARCHAR ("active" | "trialing" | "cancelled")
subscriptionId: VARCHAR (Stripe subscription ID)
```

## Special Cases

### Admin User
- **Always approved**: `user.userRole === 'admin'` bypasses approval check
- **Manual subscription**: Set in users table, not via Stripe
- **Full access**: No approval needed

### Migration Not Run
- **Fallback logic**: If `approved` column doesn't exist, users with active subscriptions get access
- **After migration**: Admin approval required for all new paid users
