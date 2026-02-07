'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useUserProfile, useStoreByOwner, useOrders } from '@/lib/firestore';

export default function DashboardHome() {
  const { user } = useAuth();
  const { profile } = useUserProfile(user?.uid);
  const { store } = useStoreByOwner(user?.uid);
  const isAdmin = profile?.role === 'admin';
  const { orders } = useOrders(user?.uid, store?.id, isAdmin);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">Overview</p>
        <h1 className="text-3xl font-[var(--font-display)]">Welcome, {profile?.name ?? 'Vendor'}</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Store Views', value: '3.2k' },
          { label: 'Orders', value: orders.length.toString() },
          { label: 'Conversion', value: '4.8%' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-4">
            <p className="text-sm text-[var(--muted)]">{card.label}</p>
            <p className="text-2xl font-semibold mt-2">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Orders</h2>
          <Link href="/dashboard/orders" className="text-sm text-[var(--muted)]">View all</Link>
        </div>
        {orders.slice(0, 5).length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No orders yet.</p>
        ) : (
          <div className="space-y-3 text-sm">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">#{order.id.slice(0, 6).toUpperCase()}</p>
                  <p className="text-[var(--muted)]">{order.status}</p>
                </div>
                <p>${order.pricing.total.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {isAdmin ? (
        <div className="rounded-3xl bg-[var(--accent)] text-white p-6">
          <h2 className="text-xl font-semibold">Admin Controls</h2>
          <p className="text-sm text-white/80">Review vendor onboarding and manage marketplace settings.</p>
          <Link href="/dashboard/settings" className="inline-block mt-3 rounded-full bg-white/20 px-4 py-2 text-sm">Go to Settings</Link>
        </div>
      ) : null}
    </div>
  );
}
