import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

export const healthCheck = functions.https.onCall(() => {
  return { ok: true, ts: Date.now() };
});

// Create an order from the checkout flow. Expects:
// { storeId, cartItems: [{ id, storeId, name, price, qty }], address, phone, notes?, promoCode?, paymentMethod? }
export const createOrder = functions.https.onCall(async (data, context) => {
  const { storeId, cartItems, address, phone, notes, promoCode, paymentMethod } = data || {};

  if (!storeId || !Array.isArray(cartItems) || cartItems.length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing storeId or cartItems');
  }

  const db = admin.firestore();

  // Resolve store to get delivery fee if available
  const storeSnap = await db.collection('stores').doc(storeId).get();
  const store = storeSnap.exists ? storeSnap.data() : null;
  const deliveryFee = store?.delivery?.baseFee ?? 0;

  // Build items with snapshot fields
  const items = cartItems.map((ci: any) => ({
    productId: ci.id,
    nameSnapshot: ci.name,
    priceSnapshot: Number(ci.price) || 0,
    qty: Number(ci.qty) || 1,
    options: ci.options || null,
  }));

  const subtotal = items.reduce((s: number, it: any) => s + (it.priceSnapshot * it.qty), 0);
  const discount = 0; // promo handling can be added later
  const total = subtotal + deliveryFee - discount;

  const orderDoc = {
    storeId,
    userId: context.auth?.uid ?? null,
    items,
    pricing: {
      subtotal,
      discount,
      deliveryFee,
      total,
    },
    status: 'received',
    deliveryAddress: address || '',
    customerPhone: phone || '',
    notes: notes || '',
    payment: { method: paymentMethod || 'cash', status: 'pending' },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  } as any;

  const ref = await db.collection('orders').add(orderDoc);
  return { orderId: ref.id };
});

// Update order status (vendor/admin action)
export const updateOrderStatus = functions.https.onCall(async (data, context) => {
  const { orderId, newStatus } = data || {};
  if (!orderId || !newStatus) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing orderId or newStatus');
  }

  const validStatuses = ['received', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!validStatuses.includes(newStatus)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid status');
  }

  const db = admin.firestore();
  await db.collection('orders').doc(orderId).update({ status: newStatus, updatedAt: Date.now() });
  return { ok: true };
});
