/*
Verification script for emulator data using current Firestore schema.
Run with:

GCLOUD_PROJECT=ochelfood-demo \
FIRESTORE_EMULATOR_HOST=localhost:8080 \
FIREBASE_AUTH_EMULATOR_HOST=localhost:9099 \
node scripts/verify-flows.js
*/

const admin = require('firebase-admin');

async function run() {
  process.env.GCLOUD_PROJECT = process.env.GCLOUD_PROJECT || 'ochelfood-demo';
  process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8080';
  process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || 'localhost:9099';

  admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT });
  const auth = admin.auth();
  const db = admin.firestore();

  const now = Date.now();

  console.log('Creating vendor + customer users...');
  const vendorEmail = `vendor+${now}@example.test`;
  const customerEmail = `customer+${now}@example.test`;

  const vendorUser = await auth.createUser({
    email: vendorEmail,
    emailVerified: true,
    password: 'password123',
    displayName: 'Vendor Test',
  });

  const customerUser = await auth.createUser({
    email: customerEmail,
    emailVerified: true,
    password: 'password123',
    displayName: 'Customer Test',
  });

  console.log('Creating user profiles...');
  await db.collection('users').doc(vendorUser.uid).set({
    role: 'vendor',
    name: 'Vendor Test',
    phone: '+233501234567',
    createdAt: now,
  });

  await db.collection('users').doc(customerUser.uid).set({
    role: 'customer',
    name: 'Customer Test',
    phone: '+233501111111',
    createdAt: now,
  });

  console.log('Creating store (pending)...');
  const storeRef = await db.collection('stores').add({
    ownerUid: vendorUser.uid,
    name: 'Vendor Demo Store',
    description: 'Test store',
    cuisines: ['Local'],
    ratingSummary: { score: 4.6, count: 23 },
    isOpen: true,
    openHours: '10am - 10pm',
    minOrder: 10,
    delivery: { baseFee: 4, perKm: 1.5, zones: ['Central'] },
    theme: {
      primaryColor: '#d64e2a',
      secondaryColor: '#0f766e',
      tone: 'Warm and energetic',
      layout: 'grid',
      logoUrl: '',
      bannerUrl: '',
      fonts: { heading: 'display', body: 'body' },
    },
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  });
  const storeId = storeRef.id;
  console.log('Store created (pending):', storeId);

  console.log('Approving store as admin (direct update)...');
  await db.collection('stores').doc(storeId).update({ status: 'active', updatedAt: Date.now() });
  console.log('Store approved');

  console.log('Adding category + product...');
  const categoryRef = await db.collection('categories').add({
    storeId,
    name: 'Mains',
    sortOrder: 1,
  });
  const categoryId = categoryRef.id;

  const productRef = await db.collection('products').add({
    storeId,
    categoryId,
    name: 'Jollof Rice',
    description: 'Delicious jollof rice',
    price: 25.0,
    isAvailable: true,
    tags: ['popular'],
    prepTimeMins: 20,
  });
  const productId = productRef.id;

  console.log('Placing order...');
  const subtotal = 25.0;
  const deliveryFee = 4.0;
  const discount = 0.0;
  const total = subtotal + deliveryFee - discount;

  const orderRef = await db.collection('orders').add({
    storeId,
    userId: customerUser.uid,
    items: [
      {
        productId,
        nameSnapshot: 'Jollof Rice',
        priceSnapshot: 25.0,
        qty: 1,
        options: {},
      },
    ],
    pricing: { subtotal, discount, deliveryFee, total },
    status: 'received',
    deliveryAddress: '123 Market Street',
    customerPhone: '+233501111111',
    notes: 'Extra spicy',
    payment: { method: 'cash', status: 'pending' },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  const orderId = orderRef.id;
  console.log('Order placed:', orderId);

  console.log('Updating order status to accepted...');
  await db.collection('orders').doc(orderId).update({ status: 'accepted', updatedAt: Date.now() });
  console.log('Order status updated');

  console.log('Verification complete');
}

run().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
