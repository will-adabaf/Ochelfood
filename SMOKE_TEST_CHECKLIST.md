# Ochelfood Smoke Test Checklist

This document verifies that the local development environment is working correctly.

## Prerequisites

✅ Prerequisites Met:
- [ ] Node.js 20+ installed
- [ ] pnpm 9.0+ installed
- [ ] Firebase CLI installed
- [ ] Dependencies installed (`pnpm install`)
- [ ] `.env.local` configured with Firebase credentials
- [ ] Firebase emulators running (`firebase emulators:start`)
- [ ] Next.js dev server running (`pnpm --filter web dev`)

## Smoke Test 1: Firebase Emulator Setup

**What to verify:** Firebase Emulators are running on the correct ports

Check in terminal or visit http://localhost:4000 (Emulator UI):

- [ ] Auth Emulator: http://localhost:9099
- [ ] Firestore Emulator: http://localhost:8080
- [ ] Functions Emulator: http://localhost:5001
- [ ] Hosting Emulator: http://localhost:5000
- [ ] Storage Emulator: http://localhost:9199
- [ ] Emulator UI: http://localhost:4000 (dashboard)

**Expected Result:** All emulators running, no connection errors

---

## Smoke Test 2: Firestore + Functions Connectivity

**URL:** http://localhost:3000/smoke

**What to verify:** 
1. Page loads without errors
2. Tests complete within 5 seconds
3. Both services show "OK" status

**Expected Results:**
```
Smoke Tests
Firestore: OK
Functions: OK
```

**If Firestore shows FAIL:**
- Check Firestore Emulator is running
- Verify `.env.local` has `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true`
- Check browser console for errors
- Visit http://localhost:4000 to inspect Firestore data
- Ensure `/meta/ping` document can be read/written

**If Functions shows FAIL:**
- Check Cloud Functions emulator is running on port 5001
- Verify `functions/src/index.ts` exports `healthCheck` function
- Run `pnpm --filter functions build` to check for TypeScript errors
- Check browser console for callable function errors

---

## Smoke Test 3: Authentication Guard

**URL:** http://localhost:3000/protected

**What to verify:** Unauthenticated users are redirected away

**Expected Result:** 
- ❌ 404 Page Not Found (because `/login` route doesn't exist yet)
- ✅ This confirms the auth guard is working (redirect to /login was intercepted by Next.js routing)

**Verification:**
1. You should NOT see the "Protected Route" heading
2. You should see a 404 or similar redirect message
3. Open DevTools → Network tab and check the redirect chain

**If you see "Protected Route":**
- Auth guard is NOT working
- Check `useAuthGuard()` hook in `lib/authGuard.tsx`
- Verify `useRouter` from `next/navigation` is imported correctly
- Ensure `onAuthStateChanged` is being called

---

## Smoke Test 4: Public Pages

**URL:** http://localhost:3000

**Expected Result:** Welcome page with "Welcome to Ochelfood" heading

**What to verify:**
- [ ] Page loads without errors
- [ ] Styling is applied (Tailwind CSS working)
- [ ] No console errors

---

## Summary Verification Script

Run this to verify all components are in place:

```bash
# Verify smoke test page exists
cat apps/web/app/smoke/page.tsx | grep -q "healthCheck" && echo "✓ Smoke test page OK" || echo "✗ Smoke test page broken"

# Verify auth guard exists
cat apps/web/lib/authGuard.tsx | grep -q "useAuthGuard" && echo "✓ Auth guard OK" || echo "✗ Auth guard broken"

# Verify Firebase client has emulator support
cat apps/web/lib/firebaseClient.ts | grep -q "NEXT_PUBLIC_USE_FIREBASE_EMULATORS" && echo "✓ Emulator support OK" || echo "✗ Emulator support broken"

# Verify Cloud Functions health check
cat functions/src/index.ts | grep -q "healthCheck" && echo "✓ Health check function OK" || echo "✗ Health check function missing"

# Verify .env.local.example has emulator defaults
cat apps/web/.env.local.example | grep -q "NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true" && echo "✓ Emulator env example OK" || echo "✗ Env example missing"
```

---

## Troubleshooting

### Issue: "Cannot find module 'firebase/firestore'"
- **Solution:** Run `pnpm install` in project root
- **Verify:** Check `node_modules/firebase` exists

### Issue: Firestore test shows FAIL
- **Check:** Firestore emulator port 8080 is running
- **Check:** `.env.local` has `NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=localhost:8080`
- **Check:** `/meta/ping` document exists in Firestore emulator

### Issue: Functions test shows FAIL
- **Check:** Functions emulator port 5001 is running
- **Check:** `healthCheck` function is exported from `functions/src/index.ts`
- **Check:** Run `pnpm --filter functions build` to verify TypeScript compilation

### Issue: Protected route shows content instead of redirecting
- **Check:** Auth emulator is running on port 9099
- **Check:** No user is logged in (use Emulator UI to verify)
- **Check:** `useAuthGuard()` hook is properly imported in `/protected/page.tsx`

### Issue: Page styles look broken (no Tailwind)
- **Check:** `pnpm --filter web build` completes without errors
- **Check:** `styles/globals.css` is imported in `app/layout.tsx`
- **Check:** Tailwind config is correct in `tailwind.config.ts`

---

## Success Criteria

You have successfully set up Ochelfood if:

- ✅ Home page (`/`) loads without errors
- ✅ Smoke test page (`/smoke`) shows both "Firestore: OK" and "Functions: OK"
- ✅ Protected page (`/protected`) redirects to `/login` (404 is fine)
- ✅ No console errors or warnings
- ✅ Firestore Emulator UI shows `/meta/ping` document with recent timestamp
- ✅ Both terminals (emulators and dev server) are running without errors

**Next Steps:**
- Build authentication pages (login, signup)
- Create data models and Firestore schema
- Implement business logic in Cloud Functions
- Add more API routes and pages
