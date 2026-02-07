'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { createOrder, validatePromo } from '@/lib/orders';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items, totals, clear } = useCart();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [promo, setPromo] = useState('');
  const [promoStatus, setPromoStatus] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const storeIds = useMemo(() => Array.from(new Set(items.map((i) => i.storeId))), [items]);
  const singleStoreId = storeIds[0];
  const canCheckout = storeIds.length === 1 && items.length > 0;

  const applyPromo = async () => {
    if (!singleStoreId || !promo) return;
    try {
      const res = await validatePromo(singleStoreId, promo);
      setPromoStatus(res.valid ? `Promo applied (${res.type})` : 'Promo invalid');
    } catch {
      setPromoStatus('Promo validation failed');
    }
  };

  const placeOrder = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!canCheckout) return;
    if (!address || !phone) {
      setError('Address and phone are required.');
      return;
    }
    setPlacing(true);
    try {
      const res = await createOrder({
        storeId: singleStoreId,
        cartItems: items,
        address,
        phone,
        notes,
        promoCode: promo || undefined,
        paymentMethod,
      });
      clear();
      router.push(`/orders?success=${res.orderId}`);
    } catch {
      setPlacing(false);
    }
  };

  if (!loading && !user) {
    return (
      <PageShell>
        <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
          <p className="text-[var(--muted)]">Please sign in to continue.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-4">
          <h1 className="text-3xl font-[var(--font-display)]">Checkout</h1>
          {items.length === 0 ? (
            <p className="text-[var(--muted)]">Your cart is empty.</p>
          ) : null}
          {!canCheckout ? (
            <p className="text-[var(--muted)]">Checkout supports one store at a time. Adjust your cart.</p>
          ) : null}
          <div className="grid gap-3">
            <label className="text-sm text-[var(--muted)]">Delivery address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="rounded-xl border border-[var(--stroke)] px-4 py-2" />
            <label className="text-sm text-[var(--muted)]">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl border border-[var(--stroke)] px-4 py-2" />
            <label className="text-sm text-[var(--muted)]">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="rounded-xl border border-[var(--stroke)] px-4 py-2" rows={3} />
          </div>
          <div className="rounded-2xl bg-[var(--bg-2)] p-4">
            <p className="text-sm text-[var(--muted)]">Payment method</p>
            <div className="flex gap-3 mt-2">
              {['cash', 'card', 'paystack'].map((method) => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-full px-4 py-2 text-sm border ${paymentMethod === method ? 'bg-[var(--accent)] text-white border-[var(--accent)]' : 'border-[var(--stroke)]'}`}
                >
                  {method.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--muted)] mt-2">Payment integration is stubbed for now.</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={promo}
              onChange={(e) => setPromo(e.target.value)}
              placeholder="Promo code"
              className="flex-1 rounded-full border border-[var(--stroke)] px-4 py-2 text-sm"
            />
            <button onClick={applyPromo} className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm">Apply</button>
          </div>
          {promoStatus ? <p className="text-xs text-[var(--muted)]">{promoStatus}</p> : null}
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
        </div>

        <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-4">
          <h2 className="text-xl font-semibold">Order summary</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <span>{item.name} × {item.qty}</span>
                <span>${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>Subtotal</span>
            <span>${totals.subtotal.toFixed(2)}</span>
          </div>
          <button
            onClick={placeOrder}
            disabled={!canCheckout || placing}
            className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm text-white disabled:opacity-60"
          >
            {placing ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      </div>
    </PageShell>
  );
}
