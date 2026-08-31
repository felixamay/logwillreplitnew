# Production Deployment Guide for Logwill

## How Replit Deployments Work

When you publish:
1. Replit creates a snapshot of your **source code** (not dist/)
2. Runs `npm run build` in the cloud
3. Runs `npm run start` to serve production

**Important**: The dist/ folder in development is NOT used in production. 
Production builds its own dist/ folder from source code.

## Deployment Checklist

### Step 1: Verify Local Build
```bash
npm run build
node dist/index.js &
# Visit http://localhost:5000/api/version to verify v3.1.0
```

### Step 2: Publish to Production
1. Click **"Publish"** button (top right in Replit)
2. Wait for build to complete
3. Check **Deployments tab** for build logs

### Step 3: Force Clean Deployment (If Needed)
If production still shows old version after publishing:

**Option A: Stop & Redeploy**
1. Go to **Deployments tab** (left sidebar)
2. Find your Autoscale deployment
3. Click **"Stop Deployment"**
4. Wait 10-15 seconds
5. Click **"Deploy"** button again
6. Watch build logs for success

**Option B: Check Build Logs**
1. Open **Deployments tab**
2. Click on your deployment
3. View **Build logs** - look for errors
4. View **Run logs** - verify it's running dist/index.js

### Step 4: Verify Production Version
```bash
curl https://logwill.com/api/version
```

Should show: `"version": "3.1.0-admin-approval-system"`

If it still shows old version, try **hard refresh** in browser:
- Windows/Linux: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

Or use curl to bypass cache:
```bash
curl -H "Cache-Control: no-cache" https://logwill.com/api/version
```

### Step 5: Run Production Migration
Once v3.1.0 is confirmed live, run migration in browser console at **logwill.com**:

```javascript
fetch('https://logwill.com/api/admin/run-approval-migration', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ secret: 'migrate-approval-system-2025' })
})
.then(r => r.json())
.then(data => {
  console.log('✅ Migration Results:', data);
  if (data.success) alert('Migration completed! Refresh to see User Approval menu.');
});
```

**Expected output:**
```json
{
  "success": true,
  "message": "Migration completed successfully",
  "results": [
    "✅ Added 'approved' column",
    "✅ Added 'approved_by' column",
    "✅ Added 'approved_at' column",
    "✅ Admin user set as Premium with approval"
  ]
}
```

### Step 6: Test the Full System
1. **Log in as admin** at logwill.com
2. **Check sidebar** - "User Approval" menu should appear
3. **Visit** `/admin/user-approval` - should load successfully
4. **Test existing user** (John Soros) - should access dashboard
5. **Create test subscriber** - should see "Pending Approval" screen

## Troubleshooting

### Issue: Production Shows Old Version (3.0.2)

**Symptoms:**
- `curl https://logwill.com/api/version` returns old version
- User Approval menu not showing
- No approval columns in database

**Solutions (try in order):**

1. **Clear Browser Cache**
   ```bash
   # Hard refresh browser at logwill.com/api/version
   Ctrl + Shift + R (Windows/Linux)
   Cmd + Shift + R (Mac)
   ```

2. **Stop and Redeploy**
   - Deployments tab → Stop Deployment → Wait 15s → Deploy again

3. **Check Deployment Logs**
   - Deployments tab → View build logs
   - Look for `npm run build` success
   - Look for `npm run start` running dist/index.js
   - Check for any error messages

4. **Verify Source Files**
   - Ensure `server/routes.ts` contains version 3.1.0 code
   - Run `npm run build` locally to verify build works
   - Check `package.json` has correct build script

5. **Contact Replit Support**
   - If deployment logs show success but version is wrong
   - Provide deployment URL and logs
   - Mention "Autoscale deployment not picking up new build"

### Issue: Build Fails in Production

**Causes:**
- Missing environment variables
- Dependency installation failure
- TypeScript compilation errors

**Fix:**
1. Check Deployments tab **Build logs** for specific error
2. Verify all secrets are set in deployment environment:
   - STRIPE_SECRET_KEY
   - STRIPE_WEBHOOK_SECRET
   - VITE_STRIPE_PUBLIC_KEY
   - DATABASE_URL
   - GMAIL_USER
   - GMAIL_APP_PASSWORD
3. Check if any dependencies are missing from `package.json`

### Issue: Migration Fails

**Error: Column already exists**
```json
{"error": "column 'approved' already exists"}
```
**Fix**: Migration already ran successfully - this is safe to ignore

**Error: Database connection failed**
```json
{"error": "connect ECONNREFUSED"}
```
**Fix**: 
1. Verify DATABASE_URL is set in production environment
2. Check database is accessible from production deployment
3. Try migration again after a few minutes

**Error: Unauthorized**
```json
{"message": "Unauthorized"}
```
**Fix**: You must be logged in as admin at logwill.com before running migration

## Configuration Reference

### .replit File (Deployment Section)
```toml
[deployment]
deploymentTarget = "autoscale"
build = ["npm", "run", "build"]
run = ["npm", "run", "start"]
```

### package.json Scripts
```json
{
  "build": "vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
  "start": "NODE_ENV=production node dist/index.js"
}
```

### Environment Variables Required
**Production deployment must have:**
- `DATABASE_URL` - PostgreSQL connection string
- `STRIPE_SECRET_KEY` - Stripe API key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret
- `VITE_STRIPE_PUBLIC_KEY` - Stripe publishable key (frontend)
- `GMAIL_USER` - Gmail account for emails
- `GMAIL_APP_PASSWORD` - Gmail app password
- `PORT` - Set to 5000 (auto-configured)

## Version History

### v3.1.0 - Admin Approval System (Current)
- ✅ Admin approval workflow for new subscribers
- ✅ User Approval menu in admin sidebar
- ✅ Pending approval screen for paid users
- ✅ Migration endpoint for production database
- ✅ Dual subscription table check (users + subscriptions)

### v3.0.2 - Subscription Fix
- Fixed subscription verification for users with active Stripe subscriptions
- Dual table check prevents redirect loops

### v2.0.0 - No Auto-Subscription
- Cancelled subscriptions set to null (no default "basic" plan)
- All users must subscribe to access platform

## Quick Reference

**Check production version:**
```bash
curl https://logwill.com/api/version
```

**Check local version:**
```bash
curl http://localhost:5000/api/version
```

**Run migration (production):**
```javascript
fetch('https://logwill.com/api/admin/run-approval-migration', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ secret: 'migrate-approval-system-2025' })
}).then(r => r.json()).then(console.log);
```

**Force clean deployment:**
1. Deployments tab
2. Stop Deployment
3. Wait 15 seconds
4. Deploy button
