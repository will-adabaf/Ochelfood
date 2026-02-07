/*
Verification script for emulator data using current Firestore schema.
Run with:

GCLOUD_PROJECT=ochelfood-demo \
FIRESTORE_EMULATOR_HOST=localhost:8080 \
node functions/scripts/verify-flows.js
*/

const admin = require('firebase-admin');

async function run() {
  process.env.GCLOUD_PROJECT = process.env.GCLOUD_PROJECT || 'ochelfood-demo';
  process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8080';

  admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT });
  const db = admin.firestore();

  const now = Date.now();
  const vendorUid = `vendor-sim-${now}`;
  const customerUid = `customer-sim-${now}`;

  console.log('Creating user profiles...');
  await db.collection('users').doc(vendorUid).set({
    role: 'vendor',
    name: 'Vendor Test 2',
    phone: '+233501234568',
    createdAt: now,
  });

  await db.collection('users').doc(customerUid).set({
    role: 'customer',
    name: 'Customer Test 2',
    phone: '+233501111112',
    createdAt: now,
  });

  console.log('Creating store (pending)...');
  const storeRef = await db.collection('stores').add({
    ownerUid: vendorUid,
    name: 'Vendor Demo Store 2',
    description: 'Test store 2',
    cuisines: ['Local'],
    ratingSummary: { score: 4.5, count: 12 },
    isOpen: true,
    openHours: '9am - 9pm',
    minOrder: 8,
    delivery: { baseFee: 3, perKm: 1.0, zones: ['Central'] },
    theme: {
      primaryColor: '#0f766e',
      secondaryColor: '#f97316',
      tone: 'Gentle and calming',
      layout: 'bento',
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
    name: 'Fried Plantain',
    description: 'Sweet fried plantain',
    price: 15.0,
    isAvailable: true,
    tags: ['popular'],
    prepTimeMins: 10,
  });
  const productId = productRef.id;

  console.log('Placing order...');
  const subtotal = 30.0;
  const deliveryFee = 3.0;
  const discount = 0.0;
  const total = subtotal + deliveryFee - discount;

  const orderRef = await db.collection('orders').add({
    storeId,
    userId: customerUid,
    items: [
      {
        productId,
        nameSnapshot: 'Fried Plantain',
        priceSnapshot: 15.0,
        qty: 2,
        options: {},
      },
    ],
    pricing: { subtotal, discount, deliveryFee, total },
    status: 'received',
    deliveryAddress: '55 Sunset Road',
    customerPhone: '+233501111112',
    notes: 'No onions',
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
