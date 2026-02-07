'use client';

import { useMemo, useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { PageShell } from '@/components/PageShell';
import { StoreCard } from '@/components/StoreCard';
import { ProductCard } from '@/components/ProductCard';
import { AIChatWidget } from '@/components/AIChatWidget';
import { useStores, useMarketplaceListings } from '@/lib/firestore';
import { useCart } from '@/lib/cart';
import { db } from '@/lib/firebaseClient';

export default function Home() {
  const { stores } = useStores('active');
  const { listings, loading: listingsLoading } = useMarketplaceListings();
  const { addItem } = useCart();

  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [maxPrice, setMaxPrice] = useState(50);
  const [maxFee, setMaxFee] = useState(10);
  const [minRating, setMinRating] = useState(0);
  const [promosByStoreId, setPromosByStoreId] = useState<Record<string, { type: string; value: number }>>({});

  // Fetch promotions for all stores
  useEffect(() => {
    const q = query(collection(db, 'promotions'), where('active', '==', true));
    const unsubscribe = onSnapshot(q, (snap) => {
      const promos: Record<string, { type: string; value: number }> = {};
      snap.docs.forEach((doc) => {
        const data = doc.data();
        const storeId = data.storeId || 'global';
        if (!promos[storeId] || promos[storeId].value < data.value) {
          promos[storeId] = { type: data.type, value: data.value };
        }
      });
      setPromosByStoreId(promos);
    });
    return unsubscribe;
  }, []);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    stores.forEach((store) => store.cuisines?.forEach((c) => set.add(c)));
    return Array.from(set.values()).sort();
  }, [stores]);

  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      if (search && !store.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (cuisine && !store.cuisines?.includes(cuisine)) return false;
      if (store.delivery?.baseFee > maxFee) return false;
      if ((store.ratingSummary?.score ?? 0) < minRating) return false;
      return true;
    });
  }, [stores, search, cuisine, maxFee, minRating]);

  const filteredProducts = useMemo(() => {
    return listings
      .map((l) => ({ product: l.product, storeMeta: l.store }))
      .filter(({ product, storeMeta }) => {
        if (search && !product.name.toLowerCase().includes(search.toLowerCase())) return false;
        if (product.price > maxPrice) return false;
        if (!storeMeta) return false;
        if (cuisine && !stores.find((s) => s.id === product.storeId)?.cuisines?.includes(cuisine)) return false;
        return true;
      });
  }, [listings, stores, search, maxPrice, cuisine]);

  const bestsellers = useMemo(() => {
    return filteredProducts.filter(({ product }) => product.bestseller);
  }, [filteredProducts]);

  return (
    <PageShell
      header={
        <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Marketplace</p>
            <h1 className="text-4xl md:text-5xl font-[var(--font-display)] mt-3">
              Discover every store, every menu, in one place.
            </h1>
            <p className="text-[var(--muted)] mt-3">
              Browse across the marketplace or enter a store to get the full restaurant experience.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stores or dishes"
                className="flex-1 min-w-[220px] rounded-full border border-[var(--stroke)] px-4 py-2 text-sm"
              />
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm"
              >
                <option value="">All cuisines</option>
                {cuisines.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--accent)] text-white p-6 flex flex-col justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-white/70">Filters</p>
              <div className="mt-4 space-y-3 text-sm">
                <label className="flex flex-col gap-2">
                  Max price: ${maxPrice}
                  <input type="range" min={10} max={80} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
                </label>
                <label className="flex flex-col gap-2">
                  Max delivery fee: ${maxFee}
                  <input type="range" min={2} max={20} value={maxFee} onChange={(e) => setMaxFee(Number(e.target.value))} />
                </label>
                <label className="flex flex-col gap-2">
                  Min rating: {minRating}
                  <input type="range" min={0} max={5} step={0.5} value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} />
                </label>
              </div>
            </div>
            <p className="text-xs text-white/80 mt-6">All filters update the marketplace instantly.</p>
          </div>
        </div>
      }
    >
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-[var(--font-display)]">Active Stores</h2>
          <span className="text-sm text-[var(--muted)]">{filteredStores.length} stores</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredStores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      {bestsellers.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-[var(--font-display)]">⭐ Bestsellers</h2>
            <span className="text-sm text-[var(--muted)]">{bestsellers.length} items</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bestsellers.map(({ product, storeMeta }) => (
              <ProductCard
                key={product.id}
                product={product}
                store={stores.find((s) => s.id === product.storeId)}
                storeTheme={storeMeta?.theme}
                promo={promosByStoreId[product.storeId] || promosByStoreId['global']}
                onAdd={() => addItem(product)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-[var(--font-display)]">All Listings</h2>
          <span className="text-sm text-[var(--muted)]">{filteredProducts.length} items</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map(({ product, storeMeta }) => (
            <ProductCard
              key={product.id}
              product={product}
              store={stores.find((s) => s.id === product.storeId)}
              storeTheme={storeMeta?.theme}
              promo={promosByStoreId[product.storeId] || promosByStoreId['global']}
              onAdd={() => addItem(product)}
            />
          ))}
        </div>
      </section>

      <AIChatWidget scope="marketplace" />
    </PageShell>
  );
}
