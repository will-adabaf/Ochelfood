# Getting Started with Ochelfood

This document will help you get the Ochelfood project up and running locally.

## ✅ Prerequisites Checklist

Before you start, ensure you have:

- [ ] Node.js 20+ installed (`node --version`)
- [ ] pnpm 9.0+ installed (`pnpm --version`)
- [ ] Firebase CLI installed (`firebase --version`)
- [ ] A Firebase project created (https://console.firebase.google.com)
- [ ] Git initialized in this directory

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

This will install all dependencies for the monorepo using pnpm workspaces.

### 2. Set Up Firebase

```bash
firebase login
```

The `.firebaserc` file is already configured with multiple environments:
- **Staging** (default): `ochelfood-staging`
- **Production**: `ochelfood-prod`

Update the project IDs with your actual Firebase project IDs from the [Firebase Console](https://console.firebase.google.com).

### 3. Configure Environment Variables

Copy the example environment files:

```bash
cp apps/web/.env.local.example apps/web/.env.local
cp functions/.env.example functions/.env
```

Then fill in your Firebase credentials in both files. You can find these values in your Firebase project settings.

### 4. Start Local Development

**Terminal 1 - Firebase Emulators:**
```bash
firebase emulators:start
```

**Terminal 2 - Next.js Development Server:**
```bash
pnpm --filter web dev
```

Open http://localhost:3000 in your browser.

**Available pages:**
- `/` - Home page
- `/smoke` - Connectivity test (Firestore + Cloud Functions)
- `/protected` - Authentication-protected route

## 📁 Project Structure

```
├── apps/web/          - Next.js web application
│   ├── app/          - App router pages
│   ├── lib/          - Client libraries (Firebase client, auth guard)
│   └── styles/       - Global styles (Tailwind CSS)
├── functions/         - Firebase Cloud Functions
│   └── src/          - Function implementations
├── shared/           - Optional shared packages
└── Root Config Files - Firebase, TypeScript, pnpm configs
```

## 🔑 Available Commands

```bash
# Development
pnpm dev:web              # Start Next.js dev server
pnpm dev:functions        # Start Cloud Functions emulator
pnpm emulators            # Start all Firebase emulators
pnpm build:web            # Build Next.js for production
pnpm deploy:staging       # Deploy to staging environment
pnpm deploy:prod          # Deploy to production environment
```

## 🚀 Firebase Emulator Suite

The Firebase Emulator Suite runs locally on these ports:

| Service | Port | URL |
|---------|------|-----|
| Authentication | 9099 | http://localhost:9099 |
| Firestore | 8080 | http://localhost:8080 |
| Cloud Functions | 5001 | http://localhost:5001 |
| Hosting | 5000 | http://localhost:5000 |
| Storage | 9199 | http://localhost:9199 |
| **Emulator UI** | **4000** | **http://localhost:4000** |

Visit http://localhost:4000 to manage emulator data and view logs.

## 🔐 Authentication

1. Enable Authentication in your Firebase console
2. Add email/password provider
3. Set your Firebase config in `apps/web/.env.local`
4. The auth client is available in `lib/firebaseClient.ts`
5. Use `AuthGuard` component to protect pages

## 📊 Firestore Database

Firestore security rules are configured in `firestore.rules`:
- **Public**: `/restaurants` collection
- **User-specific**: `/users/{userId}`, `/orders/{orderId}`
- **Default**: All access denied (deny-by-default policy)

## 🚀 Deployment

### Build Configuration

The web app is configured for **static export** to Firebase Hosting:
- Uses `output: 'export'` in Next.js config
- Builds to `apps/web/out` directory
- Includes SPA rewrites for client-side routing
- Image optimization disabled for static export

### Pre-Deployment Checklist

Before deploying, verify:

```bash
# Ensure all dependencies are installed
pnpm install

# Run type checking
pnpm --filter web build
pnpm --filter functions build

# Verify environment variables are set
cat apps/web/.env.local  # Should have all Firebase config
cat functions/.env       # Should have API keys if needed
```

### Deploy to Staging

```bash
# Switch to staging project
firebase use staging

# Build the web app (exports static files to apps/web/out)
pnpm --filter web build

# Deploy hosting, functions, and Firestore rules
firebase deploy --only hosting,functions,firestore
```

**What gets deployed:**
- ✅ Next.js static site to `ochelfood-web-staging` hosting
- ✅ Cloud Functions to staging Firebase project
- ✅ Firestore security rules
- ✅ Firestore indexes

### Deploy to Production

```bash
# Switch to production project
firebase use production

# Build the web app
pnpm --filter web build

# Deploy hosting, functions, and Firestore rules
firebase deploy --only hosting,functions,firestore
```

**What gets deployed:**
- ✅ Next.js static site to `ochelfood-web-prod` hosting
- ✅ Cloud Functions to production Firebase project
- ✅ Firestore security rules
- ✅ Firestore indexes

### Environment-Specific Projects

Projects configured in `.firebaserc`:

| Environment | Project ID | Hosting Target | CLI Name |
|-------------|-----------|------------------|----------|
| Staging | `ochelfood-staging` | `ochelfood-web-staging` | `staging` |
| Production | `ochelfood-prod` | `ochelfood-web-prod` | `production` |

### Deploy Specific Components Only

```bash
# Deploy only hosting
firebase deploy --only hosting,firestore

# Deploy only Cloud Functions
firebase deploy --only functions

# Deploy to specific project
firebase deploy --only hosting --project staging
firebase deploy --only functions --project production
```

### Common Issues During Deployment

**Issue:** `Cannot find module` errors in functions
- **Solution:** Run `pnpm --filter functions build` first to check for TypeScript errors

**Issue:** Static files not found during hosting deploy
- **Solution:** Ensure `pnpm --filter web build` completed successfully
- Check that `apps/web/out/` directory exists

**Issue:** Firestore rules deployment fails
- **Solution:** Validate rules in Firebase Console
- Check `firestore.rules` has valid syntax

**Issue:** Cloud Functions timeout during startup
- **Solution:** Check function initialization in `functions/src/index.ts`
- Verify Firebase Admin SDK is properly initialized

### Rollback Instructions

If deployment fails, the previous version stays active:

```bash
# View deployment history
firebase functions:list
firebase hosting:releases

# Rollback to previous hosting version
firebase hosting:rollback
```

### Environment-Specific Deployments

The project supports multiple Firebase projects:
- **Staging**: `ochelfood-staging` (default)
- **Production**: `ochelfood-prod`

Each has its own hosting target:
- Staging: `ochelfood-web-staging`
- Production: `ochelfood-web-prod`

## ✅ Smoke Tests

After starting the emulators and dev server, verify everything is working:

### 1. Firestore + Functions Test

Visit: **http://localhost:3000/smoke**

You should see:
- ✅ **Firestore: OK** - Confirms read/write to `/meta/ping`
- ✅ **Functions: OK** - Confirms `healthCheck()` callable works

If either shows **FAIL**, check:
- Firebase Emulator UI at http://localhost:4000 for errors
- Browser console for network issues
- `.env.local` has `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true`

### 2. Authentication Guard Test

Visit: **http://localhost:3000/protected**

You should be **redirected to /login** (404 expected - login page not yet created)

This confirms `useAuthGuard()` hook is properly redirecting unauthenticated users.

### 3. Home Page

Visit: **http://localhost:3000**

You should see the welcome page with "Ochelfood" heading.

## 🐛 Troubleshooting

### Port 3000 already in use
```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>

# Or use a different port
pnpm -F web dev -- -p 3001
```

### Firebase emulator issues
```bash
# Clear existing emulator data
rm -rf ~/.cache/firebase/emulators

# Then restart
firebase emulators:start
```

### Dependencies not installing
```bash
# Clear pnpm cache and reinstall
pnpm store prune
pnpm install
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
