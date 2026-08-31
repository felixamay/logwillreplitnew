# Creating Test Users in Development & Production

## ✅ Solution: Admin Test User Endpoint

I've created an admin-only endpoint that lets you create test users with subscriptions in **any environment** (development or production). This solves the database sync issue - you can now create test users directly where you need them.

---

## **How to Create Test Users**

### **In Development (localhost:5000)**

```bash
curl -X POST http://localhost:5000/api/admin/create-test-user \
  -H "Content-Type: application/json" \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" \
  -d '{
    "email": "johnkennedy@gmail.com",
    "username": "johnkennedy",
    "plan": "basic"
  }'
```

### **In Production (logwill.com)**

```bash
curl -X POST https://logwill.com/api/admin/create-test-user \
  -H "Content-Type: application/json" \
  -H "Cookie: connect.sid=YOUR_SESSION_COOKIE" \
  -d '{
    "email": "johnkennedy@gmail.com",
    "username": "johnkennedy",
    "plan": "basic"
  }'
```

Or use browser console (easier - auto-includes session):

```javascript
fetch('https://logwill.com/api/admin/create-test-user', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'johnkennedy@gmail.com',
    username: 'johnkennedy',
    plan: 'basic'
  })
})
.then(r => r.json())
.then(data => console.log('✅ Test user created:', data));
```

---

## **Request Parameters**

| Parameter | Type | Required | Options |
|-----------|------|----------|---------|
| `email` | string | Yes | Any valid email |
| `username` | string | Yes | Any unique username |
| `plan` | string | Yes | `basic`, `professional`, or `premium` |

---

## **Response**

**Success:**
```json
{
  "success": true,
  "message": "Test user created successfully",
  "user": {
    "id": "user_fe41af1deea3cf78",
    "username": "johnkennedy",
    "email": "johnkennedy@gmail.com",
    "plan": "basic",
    "password": "TestPassword123!",
    "status": "pending_approval"
  }
}
```

**Error (duplicate email):**
```json
{
  "message": "Error creating test user: duplicate key value violates unique constraint"
}
```

**Error (not admin):**
```json
{
  "message": "Admin access required"
}
```

---

## **What Happens After Creation**

1. ✅ **User created** with subscription and password `TestPassword123!`
2. ⏳ **User status:** Pending approval (`approved = false`)
3. 📋 **Admin sees user** in `/admin/user-approval` page
4. 👤 **User can log in** but sees "Pending Approval" screen
5. ✅ **Admin approves** → User gets full dashboard access

---

## **Example Workflow**

### **Step 1: Create Test User in Production**

Log in as admin at **logwill.com**, then run in browser console:

```javascript
fetch('/api/admin/create-test-user', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'johnkennedy@gmail.com',
    username: 'johnkennedy',
    plan: 'basic'
  })
})
.then(r => r.json())
.then(data => {
  console.log('✅ User created:', data);
  alert(`Test user created!\nEmail: ${data.user.email}\nPassword: ${data.user.password}`);
});
```

### **Step 2: Verify User Appears in Pending List**

Visit **`/admin/user-approval`** and you should see John Kennedy waiting for approval.

### **Step 3: Test User Login**

Open incognito window and log in at **logwill.com** with:
- Email: `johnkennedy@gmail.com`
- Password: `TestPassword123!`

User should see **"Pending Approval"** screen.

### **Step 4: Approve User**

As admin, click **"Approve"** button on the user approval page.

### **Step 5: User Gets Access**

User refreshes → sees dashboard ✅

---

## **Plan Details**

| Plan | Price | Features |
|------|-------|----------|
| **basic** | $9/month | 1 will, 3 beneficiaries, 3 properties |
| **professional** | $29/month | 3 wills, 10 beneficiaries, 10 properties |
| **premium** | $99/month | Unlimited everything |

---

## **Security Features**

✅ **Admin-only:** Requires admin authentication
✅ **Auto-secure:** Password automatically hashed with bcrypt
✅ **Approval required:** All test users need admin approval
✅ **No Stripe calls:** Creates local subscription records only
✅ **Test markers:** Users marked with `payment_processor: 'test'`

---

## **Troubleshooting**

### Issue: "Unauthorized" Error

**Cause:** Not logged in as admin

**Fix:** 
1. Make sure you're logged in as admin first
2. Run the fetch request in the same browser session
3. Use `credentials: 'include'` in fetch

### Issue: "Admin access required"

**Cause:** Logged in user is not an admin

**Fix:** 
1. Check your user role: `curl http://localhost:5000/api/auth/user`
2. Should show `"userRole": "admin"`
3. Only felixames0808@gmail.com has admin access

### Issue: Duplicate Email

**Cause:** User with that email already exists

**Fix:**
1. Use a different email
2. Or delete the existing user first
3. Or use a different username

### Issue: User Created But Not Showing in Pending List

**Cause:** Migration not run yet

**Fix:** Run the approval migration first:
```javascript
fetch('/api/admin/run-approval-migration', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ secret: 'migrate-approval-system-2025' })
})
.then(r => r.json())
.then(console.log);
```

---

## **Quick Reference Commands**

**Create user (browser console):**
```javascript
fetch('/api/admin/create-test-user', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'test@example.com',
    username: 'testuser',
    plan: 'basic'
  })
}).then(r => r.json()).then(console.log);
```

**Check pending users:**
```javascript
fetch('/api/admin/pending-users', { credentials: 'include' })
  .then(r => r.json())
  .then(data => console.log('Pending users:', data.users));
```

**Check current version:**
```bash
curl https://logwill.com/api/version
```

---

## **Benefits of This Approach**

✅ **Same command works everywhere:** Dev and production
✅ **No database sync needed:** Create users where you need them
✅ **Secure:** Admin authentication required
✅ **Fast:** Instant test user creation
✅ **Realistic:** Users go through real approval workflow
✅ **Clean:** Test users clearly marked (`payment_processor: 'test'`)

---

## **Version Information**

This feature was added in **v3.2.0-test-user-creation**

**Verify you have this version:**
```bash
curl http://localhost:5000/api/version  # Development
curl https://logwill.com/api/version     # Production
```

Should show: `"version": "3.2.0-test-user-creation"`
