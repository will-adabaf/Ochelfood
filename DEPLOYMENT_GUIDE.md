# Ochelfood Deployment Guide

Complete instructions for deploying Ochelfood to staging and production environments.

## Overview

Ochelfood uses Firebase for hosting and backend services:
- **Hosting:** Static Next.js exports deployed to Firebase Hosting
- **Functions:** Node.js 20 Cloud Functions
- **Database:** Firestore with security rules
- **Environments:** Staging and Production (separate Firebase projects)

## Prerequisites

Before deploying, ensure you have:

```bash
# Check Firebase CLI is installed and up-to-date
firebase --version  # Should be 13.0.0 or higher

# Check you're logged in
firebase login

# Verify project access
firebase projects:list
```

You should see both projects:
- `ochelfood-staging`
- `ochelfood-prod`

## Pre-Deployment Checklist

### 1. Environment Configuration

Verify all environment variables are set correctly:

```bash
# Web app Firebase config
cat apps/web/.env.local
# Should contain:
# NEXT_PUBLIC_FIREBASE_API_KEY=...
# NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
# NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
# etc.

# For staging, should be: ochelfood-staging
# For production, should be: ochelfood-prod
```

### 2. Dependency Audit

```bash
# Install all dependencies
pnpm install

# Check for vulnerabilities
pnpm audit
```

### 3. Build Verification

```bash
# Build Next.js web app
pnpm --filter web build
# Check that apps/web/out/ directory was created

# Build Cloud Functions
pnpm --filter functions build
# Check that functions/lib/ directory was created with .js files
```

### 4. Type Checking

```bash
# Verify no TypeScript errors
pnpm --filter web build  # Includes type checking
pnpm --filter functions build
```

### 5. Code Review

Before deployment, review:
- [ ] No console.logs or debug code left
- [ ] No hardcoded credentials in code
- [ ] All secrets in environment variables
- [ ] Firestore security rules are correct
- [ ] Cloud Functions have proper error handling

## Deployment: Staging

### Step-by-Step Deployment

#### 1. Switch to Staging Project

```bash
firebase use staging
# Output: Now using alias default (ochelfood-staging)
```

#### 2. Build Applications

```bash
# Build web app (static export)
pnpm --filter web build

# Verify build succeeded
ls -la apps/web/out/index.html  # Should exist
```

#### 3. Deploy to Firebase

```bash
# Deploy hosting, functions, and Firestore rules
firebase deploy --only hosting,functions,firestore
```

**What happens:**
1. Next.js static files uploaded to `ochelfood-web-staging` hosting
2. Cloud Functions code compiled and deployed
3. Firestore security rules updated
4. Firestore indexes created/updated if needed

#### 4. Verify Deployment

```bash
# View deployment summary
firebase deploy --only hosting,functions,firestore
# Last line shows deployment status

# Check hosting is live
curl https://ochelfood-web-staging.web.app/

# Check Functions are responding
firebase functions:list
```

### Staging Environment Details

- **Hosting URL:** https://ochelfood-web-staging.web.app/
- **Firebase Project:** `ochelfood-staging`
- **Firestore Database:** staging-only data
- **Cloud Functions:** staging versions

**Note:** Staging uses separate Firestore database. Test data won't affect production.

## Deployment: Production

### Pre-Production Deployment Steps

⚠️ **Before deploying to production:**

1. **Test in Staging First**
   ```bash
   # Deploy to staging
   firebase use staging
   firebase deploy --only hosting,functions,firestore
   
   # Test staging environment thoroughly
   # Visit https://ochelfood-web-staging.web.app/
   # Run through all smoke tests
   ```

2. **Code Review**
   - [ ] All code changes reviewed and approved
   - [ ] No breaking changes to Firestore schema
   - [ ] All security rules tested

3. **Data Backup** (if needed)
   - Export Firestore data from production
   - Keep backup until deployment confirmed working

### Step-by-Step Production Deployment

#### 1. Switch to Production Project

```bash
firebase use production
# Output: Now using alias default (ochelfood-prod)
```

#### 2. Build Applications

```bash
# Build web app
pnpm --filter web build

# Verify build succeeded
ls -la apps/web/out/index.html
```

#### 3. Deploy to Firebase

```bash
# Deploy hosting, functions, and Firestore rules
firebase deploy --only hosting,functions,firestore
```

Production deployment follows same process as staging.

#### 4. Verify Production Deployment

```bash
# Check hosting is live
curl https://ochelfood-web-prod.web.app/

# Monitor Cloud Functions
firebase functions:log

# Check Firestore activity
# Visit Firebase Console → Firestore → Monitoring
```

### Production Environment Details

- **Hosting URL:** https://ochelfood-web-prod.web.app/
- **Firebase Project:** `ochelfood-prod`
- **Firestore Database:** production data
- **Cloud Functions:** production versions
- **Traffic:** Real users

## Deployment Troubleshooting

### Hosting Deployment Issues

**Issue:** `Error: Could not find a required file`
```
Error: Could not find a required file in your app's directory or its source files.
```
- **Cause:** Build didn't create `out/` directory
- **Fix:** 
  ```bash
  pnpm --filter web build
  ls apps/web/out/  # Verify files exist
  ```

**Issue:** `Cannot find module "firebase"`
```
Error: Cannot find module 'firebase'
```
- **Cause:** Dependencies not installed
- **Fix:**
  ```bash
  pnpm install
  pnpm --filter web build
  ```

**Issue:** Static assets not loading
```
GET /assets/chunk.js 404 Not Found
```
- **Cause:** Rewrites rule not working
- **Fix:** Verify `firebase.json` has rewrites configured:
  ```json
  "rewrites": [{ "source": "**", "destination": "/index.html" }]
  ```

### Functions Deployment Issues

**Issue:** `Functions deployment failed`
```
Error: Cloud Functions deployment failed
```
- **Cause:** TypeScript compilation error or syntax error
- **Fix:**
  ```bash
  pnpm --filter functions build
  # Check for TypeScript errors
  ```

**Issue:** `Function timeout during deployment`
```
Timed out waiting for functions to start
```
- **Cause:** Function initialization takes too long
- **Fix:**
  - Check `functions/src/index.ts` for blocking code
  - Ensure Firebase Admin is initialized at module level
  - Increase function timeout in `firebase.json` if needed

**Issue:** Callable function returns 404
```
POST /functions/healthCheck 404 Not Found
```
- **Cause:** Function not exported properly
- **Fix:** Verify function is exported:
  ```typescript
  export const healthCheck = functions.https.onCall(...);
  ```

### Firestore Deployment Issues

**Issue:** `Rules validation failed`
```
Error: Rules validation failed
```
- **Cause:** Syntax error in `firestore.rules`
- **Fix:**
  ```bash
  # Validate rules
  firebase rules:test
  # Fix any errors shown
  ```

**Issue:** `Cannot create index`
```
Error: Failed to create composite index
```
- **Cause:** Index with same fields already exists or quota exceeded
- **Fix:**
  - Remove duplicate index from `firestore.indexes.json`
  - Wait for existing index creation to complete
  - Check Firebase quota usage

## Rollback Procedures

### Rollback Hosting to Previous Version

```bash
firebase use production  # or staging

# List recent releases
firebase hosting:releases | head -10

# Rollback to previous version
firebase hosting:rollback
```

### Rollback Cloud Functions

Functions can't be directly rolled back, but you can:

1. **Deploy previous version** (if available)
2. **Disable function** if critical issue exists:
   ```bash
   # Temporarily "disable" by deploying stub
   # Then roll back to working version
   ```

### Rollback Firestore Rules

```bash
firebase use production

# View rule history in Firebase Console
# Or deploy previous rules.json backup
firebase deploy --only firestore
```

## Monitoring After Deployment

### Check Deployment Status

```bash
# View recent deployments
firebase deployments:list

# View hosting sessions
firebase hosting:sites
```

### Monitor Cloud Functions

```bash
# View function logs (real-time)
firebase functions:log

# Filter by function name
firebase functions:log --function=healthCheck
```

### Monitor Firestore

1. **Firebase Console:**
   - https://console.firebase.google.com/project/ochelfood-prod
   - Firestore → Monitoring tab
   - Check read/write operations

2. **Check for errors:**
   - Firestore → Database → Rules
   - View any permission denied errors

### Health Checks

After deployment, verify:

```bash
# Test homepage loads
curl -I https://ochelfood-web-prod.web.app/

# Test smoke test page
curl -I https://ochelfood-web-prod.web.app/smoke

# Check Cloud Functions health
curl https://us-central1-ochelfood-prod.cloudfunctions.net/healthCheck
```

## Deployment Checklist Template

Use this for each deployment:

```markdown
## Deployment Checklist: [Date]

Environment: [ ] Staging  [ ] Production

### Pre-Deployment
- [ ] All code changes merged and reviewed
- [ ] No console.logs or debug code
- [ ] Environment variables verified
- [ ] Dependencies installed (`pnpm install`)
- [ ] TypeScript builds without errors
- [ ] Smoke tests passing in dev

### Build & Deploy
- [ ] `pnpm --filter web build` succeeded
- [ ] `pnpm --filter functions build` succeeded
- [ ] `firebase use [environment]` correct
- [ ] `firebase deploy --only hosting,functions,firestore` succeeded

### Post-Deployment
- [ ] Hosting URL loads without errors
- [ ] Smoke tests passing in production
- [ ] Cloud Functions responding
- [ ] No errors in Firebase logs
- [ ] Users reported no issues

### Rollback Plan (if needed)
- [ ] Backup data saved
- [ ] Previous version identified
- [ ] Rollback commands ready
```

## Emergency Contacts & Escalation

If deployment fails in production:

1. **Immediate:** Roll back to previous version
2. **Investigate:** Check Firebase logs and console
3. **Notify:** Alert team of issue
4. **Fix:** Deploy corrected version to staging first
5. **Retest:** Verify in staging before production redeploy

## Advanced Deployment Topics

### Canary Deployments

For critical functions, use staging for canary testing:
1. Deploy to staging
2. Redirect small percentage of traffic to staging version
3. Monitor metrics
4. Promote to production if successful

### Database Migrations

For Firestore schema changes:
1. Add new fields while keeping old ones
2. Deploy code that handles both old and new format
3. Gradually migrate existing data
4. Remove old fields once all data migrated

### Environment-Specific Code

Handle environment differences:
```typescript
// In Cloud Functions
if (process.env.NODE_ENV === 'production') {
  // Production-specific logic
} else {
  // Staging/dev logic
}
```

## See Also

- [GETTING_STARTED.md](./GETTING_STARTED.md) - Local development setup
- [SMOKE_TEST_CHECKLIST.md](./SMOKE_TEST_CHECKLIST.md) - Smoke test procedures
- [Firebase Documentation](https://firebase.google.com/docs/guides/gzip-compression)
- [Next.js Deployment](https://nextjs.org/docs/deployment/static-exports)
