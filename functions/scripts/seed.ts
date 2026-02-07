import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

const now = Date.now();

const seed = async () => {
  const store1 = await db.collection('stores').add({
    ownerUid: 'seed-owner-1',
    name: 'Saffron Street Kitchen',
    description: 'Modern fusion bowls and crisp flatbreads.',
    cuisines: ['Fusion', 'Mediterranean'],
    ratingSummary: { score: 4.8, count: 230 },
    isOpen: true,
    openHours: '10am - 10pm',
    minOrder: 12,
    delivery: { baseFee: 4, perKm: 1.2, zones: ['Central', 'Harbor'] },
    theme: { primaryColor: '#d64e2a', secondaryColor: '#0f766e', tone: 'Warm, poetic, confident', logoUrl: 'https://placehold.co/128x128/d64e2a/ffffff?text=SSK', bannerUrl: 'https://placehold.co/1200x300/d64e2a/ffffff?text=Saffron+Street' },
    status: 'active',
    createdAt: now,
    updatedAt: now,
  });

  const store2 = await db.collection('stores').add({
    ownerUid: 'seed-owner-2',
    name: 'Noon Garden Cafe',
    description: 'Bright salads, herbal teas, and soft bakery favorites.',
    cuisines: ['Healthy', 'Cafe'],
    ratingSummary: { score: 4.6, count: 180 },
    isOpen: true,
    openHours: '8am - 8pm',
    minOrder: 8,
    delivery: { baseFee: 3, perKm: 1.0, zones: ['Uptown', 'Midtown'] },
    theme: { primaryColor: '#0f766e', secondaryColor: '#f97316', tone: 'Gentle and calming', logoUrl: 'https://placehold.co/128x128/0f766e/ffffff?text=NGC', bannerUrl: 'https://placehold.co/1200x300/0f766e/ffffff?text=Noon+Garden' },
    status: 'active',
    createdAt: now,
    updatedAt: now,
  });

  const categories = [
    { storeId: store1.id, name: 'Bowls', sortOrder: 1 },
    { storeId: store1.id, name: 'Flatbreads', sortOrder: 2 },
    { storeId: store2.id, name: 'Salads', sortOrder: 1 },
    { storeId: store2.id, name: 'Bakery', sortOrder: 2 },
  ];

  const categoryRefs = await Promise.all(categories.map((cat) => db.collection('categories').add(cat)));

  const products = [
    {
      storeId: store1.id,
      categoryId: categoryRefs[0].id,
      name: 'Harissa Chicken Bowl',
      description: 'Roasted chicken, saffron rice, citrus pickles, tahini drizzle.',
      price: 14.5,
      tags: ['spicy', 'protein'],
      isAvailable: true,
      bestseller: true,
    },
    {
      storeId: store1.id,
      categoryId: categoryRefs[1].id,
      name: 'Za’atar Flatbread',
      description: 'Stone-baked flatbread with herb spice blend and whipped feta.',
      price: 11,
      tags: ['vegetarian'],
      isAvailable: true,
    },
    {
      storeId: store2.id,
      categoryId: categoryRefs[2].id,
      name: 'Citrus Garden Salad',
      description: 'Mixed greens, grapefruit, fennel, toasted seeds, honey vinaigrette.',
      price: 12,
      tags: ['healthy'],
      isAvailable: true,
      bestseller: true,
    },
    {
      storeId: store2.id,
      categoryId: categoryRefs[3].id,
      name: 'Lavender Honey Bun',
      description: 'Soft bun with lavender glaze and citrus zest.',
      price: 6.5,
      tags: ['dessert'],
      isAvailable: true,
    },
  ];

  await Promise.all(products.map((prod) => db.collection('products').add(prod)));

  await db.collection('promotions').add({
    storeId: 'global',
    type: 'percent',
    value: 10,
    code: 'WELCOME10',
    startAt: now - 1000 * 60 * 60,
    endAt: now + 1000 * 60 * 60 * 24 * 30,
    isActive: true,
  });

  console.log('Seed complete');
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
