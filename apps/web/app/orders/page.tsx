'use client';

import { PageShell } from '@/components/PageShell';
import { useAuth } from '@/lib/auth';
import { useOrders } from '@/lib/firestore';

export default function OrdersPage() {
  const { user } = useAuth();
  const { orders } = useOrders(user?.uid, undefined, false);

  return (
    <PageShell>
      <div className="space-y-6">
        <h1 className="text-3xl font-[var(--font-display)]">Your Orders</h1>
        {!user ? (
          <p className="text-[var(--muted)]">Please sign in to view your orders.</p>
        ) : null}
        {user && orders.length === 0 ? (
          <p className="text-[var(--muted)]">No orders yet.</p>
        ) : null}
        {user && orders.length > 0 ? (
          <div className="grid gap-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">Order #{order.id.slice(0, 6).toUpperCase()}</p>
                    <p className="text-sm text-[var(--muted)]">{order.status}</p>
                  </div>
                  <p className="text-lg font-semibold">${order.pricing.total.toFixed(2)}</p>
                </div>
                <div className="mt-3 text-sm text-[var(--muted)]">
                  {order.items.map((item) => (
                    <p key={item.productId}>{item.nameSnapshot} × {item.qty}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </PageShell>
  );
}
