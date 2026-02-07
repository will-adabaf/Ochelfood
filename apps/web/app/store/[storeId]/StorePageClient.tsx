'use client';

import React, { useEffect, useState } from 'react';
import { fetchStore, useStoreProducts, useStoreCategories, usePromotions } from '@/lib/firestore';
import type { Store } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/lib/cart';

export default function StorePageClient({ storeId }: { storeId: string }) {
  const [store, setStore] = useState<Store | null>(null);
  const { products, loading: productsLoading } = useStoreProducts(storeId);
  const { categories } = useStoreCategories(storeId);
  const { promos } = usePromotions(storeId);
  const { addItem } = useCart();

  useEffect(() => {
    let mounted = true;
    fetchStore(storeId)
      .then((s) => {
        if (mounted) setStore(s);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [storeId]);

  const style: React.CSSProperties | undefined = store?.theme
    ? {
        ['--brand-primary' as any]: store.theme.primaryColor,
        ['--brand-secondary' as any]: store.theme.secondaryColor,
        ['--brand-background' as any]: (store.theme as any).backgroundColor ?? 'var(--brand-background)',
        ['--card' as any]: (store.theme as any).surfaceColor ?? 'var(--card)',
        ['--store-heading' as any]:
          store.theme.fonts?.heading === 'body' ? 'var(--font-body)' : 'var(--font-display)',
        ['--store-body' as any]:
          store.theme.fonts?.body === 'display' ? 'var(--font-display)' : 'var(--font-body)',
      }
    : undefined;

  return (
    <div style={style} className="min-h-screen bg-[var(--brand-background)] store-theme">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-6 mb-6">
          {store?.theme?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={store.theme.logoUrl} alt={store?.name ?? 'store logo'} className="h-20 w-20 rounded-md object-cover" />
          ) : (
            <div className="h-20 w-20 rounded-md bg-[var(--brand-primary)] flex items-center justify-center text-white font-bold">{store?.name?.[0] ?? 'S'}</div>
          )}

          <div>
            <h1 className="text-3xl font-semibold text-[var(--brand-primary)]">{store?.name ?? 'Store'}</h1>
            <p className="text-sm text-[var(--muted)]">{store?.description}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <aside className="md:col-span-1">
            <div className="bg-[var(--card)] stroke p-4 rounded-2xl">
              <h3 className="font-semibold mb-2">Categories</h3>
              <ul className="space-y-2 text-sm text-[var(--muted)]">
                {categories.map((c) => (
                  <li key={c.id}>{c.name}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 bg-[var(--card)] stroke p-4 rounded-2xl">
              <h3 className="font-semibold mb-2">Promotions</h3>
              <ul className="space-y-2 text-sm text-[var(--muted)]">
                {promos.map((p) => (
                  <li key={p.id}>
                    {p.type === 'percent' ? `${p.value}% off` : p.type === 'free_delivery' ? 'Free delivery' : `$${p.value} off`} 
                    <div className="text-xs text-[var(--muted)]">{new Date(p.startAt).toLocaleDateString()} - {new Date(p.endAt).toLocaleDateString()}</div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <main className="md:col-span-3">
            <div
              className={
                store?.theme?.layout === 'editorial'
                  ? 'grid gap-4'
                  : store?.theme?.layout === 'bento'
                  ? 'grid gap-4 md:grid-cols-6 auto-rows-[180px]'
                  : 'grid gap-4 md:grid-cols-2 lg:grid-cols-3'
              }
            >
              {productsLoading ? (
                <div className="text-[var(--muted)]">Loading products...</div>
              ) : (
                products.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    store={store ?? undefined}
                    storeTheme={store?.theme}
                    onAdd={() => addItem(product)}
                    className={
                      store?.theme?.layout === 'bento'
                        ? idx % 6 === 0
                          ? 'md:col-span-4 md:row-span-2'
                          : idx % 6 === 1
                          ? 'md:col-span-2 md:row-span-1'
                          : 'md:col-span-2 md:row-span-1'
                        : store?.theme?.layout === 'editorial'
                        ? 'md:flex md:items-center md:gap-6'
                        : ''
                    }
                  />
                ))
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
