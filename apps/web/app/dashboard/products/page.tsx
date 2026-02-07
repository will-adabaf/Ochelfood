'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useStoreByOwner, useStoreCategories, useStoreProducts, createProduct, createCategory } from '@/lib/firestore';
import { uploadProductImage } from '@/lib/storage';

export default function DashboardProductsPage() {
  const { user } = useAuth();
  const { store } = useStoreByOwner(user?.uid);
  const { products } = useStoreProducts(store?.id);
  const { categories } = useStoreCategories(store?.id);

  const [categoryName, setCategoryName] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(12);
  const [categoryId, setCategoryId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const addCategory = async () => {
    if (!store || !categoryName) return;
    await createCategory({ storeId: store.id, name: categoryName, sortOrder: categories.length + 1 });
    setCategoryName('');
  };

  const addProduct = async () => {
    if (!store || !name || !categoryId) return;
    setSaving(true);
    let imageUrl = '';
    if (imageFile) {
      imageUrl = await uploadProductImage(imageFile, store.id);
    }
    await createProduct({
      storeId: store.id,
      categoryId,
      name,
      description,
      price,
      imageUrl,
      tags: [],
      isAvailable: true,
    });
    setName('');
    setDescription('');
    setPrice(12);
    setImageFile(null);
    setSaving(false);
  };

  if (!store) {
    return (
      <div className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-6">
        <p className="text-[var(--muted)]">Create a store in Settings before adding products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-[var(--font-display)]">Products</h1>

      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-3">
        <h2 className="text-lg font-semibold">Add Category</h2>
        <div className="flex gap-2">
          <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Category name" className="flex-1 rounded-xl border border-[var(--stroke)] px-3 py-2" />
          <button onClick={addCategory} className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm">Add</button>
        </div>
      </div>

      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-3">
        <h2 className="text-lg font-semibold">Add Product</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name" className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={2} className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
        <div className="flex gap-2">
          <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} placeholder="Price" className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2">
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
        <button onClick={addProduct} disabled={saving} className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">
          {saving ? 'Saving...' : 'Add product'}
        </button>
      </div>

      <div className="grid gap-3">
        {products.map((product) => (
          <div key={product.id} className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm text-[var(--muted)]">${product.price.toFixed(2)}</p>
            </div>
            <p className="text-sm text-[var(--muted)]">{product.isAvailable ? 'Available' : 'Hidden'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
