'use client';

import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { useCart } from '@/lib/cart';

export default function CartPage() {
  const { items, updateQty, removeItem, totals } = useCart();
  const storeCount = new Set(items.map((item) => item.storeId)).size;

  return (
    <PageShell>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-[var(--font-display)]">Your Cart</h1>
          <Link href="/" className="text-sm text-[var(--muted)]">Continue shopping</Link>
        </div>

        {items.length === 0 ? (
          <p className="text-[var(--muted)]">Your cart is empty.</p>
        ) : (
          <div className="grid gap-4">
            {storeCount > 1 ? (
              <p className="text-sm text-[var(--muted)]">Checkout supports one store at a time. Adjust your cart before checkout.</p>
            ) : null}
            {items.map((item) => (
              <div key={item.id} className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-xl bg-[var(--bg-2)] overflow-hidden">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-[var(--muted)]">${item.price.toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => updateQty(item.id, Number(e.target.value))}
                    className="w-20 rounded-lg border border-[var(--stroke)] px-2 py-1"
                  />
                  <button onClick={() => removeItem(item.id)} className="text-sm text-[var(--muted)]">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--muted)]">Subtotal</p>
            <p className="text-2xl font-semibold">${totals.subtotal.toFixed(2)}</p>
          </div>
          {storeCount <= 1 ? (
            <Link href="/checkout" className="rounded-full bg-[var(--accent)] px-6 py-3 text-white text-sm">Checkout</Link>
          ) : (
            <span className="rounded-full bg-[var(--stroke)] px-6 py-3 text-sm text-[var(--muted)]">Checkout locked</span>
          )}
        </div>
      </div>
    </PageShell>
  );
}
