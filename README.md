# Ochelfood

Food delivery application built with Next.js, Firebase, and TypeScript.

## Project Structure

This is a monorepo managed with `pnpm workspaces`:

- **`apps/web`** - Next.js web application (client-side)
- **`functions`** - Firebase Cloud Functions (backend logic)
- **`shared`** - Shared packages (optional, for future use)

## Prerequisites

- Node.js 20+
- pnpm 9.0+
- Firebase CLI
- A Firebase project

## Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Firebase

```bash
firebase login
firebase init
```

Update `.firebaserc` with your project ID.

### 3. Environment Variables

Copy the example environment files and fill in your values:

```bash
# For web app
cp apps/web/.env.local.example apps/web/.env.local

# For Cloud Functions
cp functions/.env.example functions/.env
```

## Development

### Start the development server

```bash
pnpm dev
```

This will start:
- Next.js dev server at `http://localhost:3000`
- Firebase Emulator Suite (if configured)

### Build for production

```bash
pnpm build
```

### Type checking

```bash
pnpm type-check
```

## Pages

- `/` - Home page
- `/smoke` - Restaurant listing page (public)
- `/protected` - Protected page (requires authentication)

## Firebase Features

- **Authentication** - User sign-in/sign-up
- **Firestore** - NoSQL database
- **Cloud Functions** - Serverless backend
- **Hosting** - Static hosting for the web app

## Security Rules

Firestore rules are defined in `firestore.rules`:
- Users can only read/write their own documents
- Restaurants are publicly readable
- Orders are accessible to the owner or restaurant
- All other access is denied by default

## Deployment

### Deploy web app and functions

```bash
firebase deploy
```

### Deploy only web app

```bash
firebase deploy --only hosting
```

### Deploy only Cloud Functions

```bash
firebase deploy --only functions
```

## License

MIT