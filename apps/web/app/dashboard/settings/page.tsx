'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useUserProfile, useStoreByOwner, createStore, updateStore, usePendingStores, useStores } from '@/lib/firestore';
import { approveStore, setStoreCommission, setStoreStatus } from '@/lib/admin';

export default function DashboardSettingsPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile(user?.uid);
  const { store } = useStoreByOwner(user?.uid);
  const isAdmin = profile?.role === 'admin';
  const { stores: pendingStores } = usePendingStores(isAdmin);
  const { stores: allStores } = useStores('all', isAdmin);

  const [name, setName] = useState(store?.name ?? '');
  const [description, setDescription] = useState(store?.description ?? '');
  const [cuisines, setCuisines] = useState(store?.cuisines?.join(', ') ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!store) return;
    setName(store.name ?? '');
    setDescription(store.description ?? '');
    setCuisines(store.cuisines?.join(', ') ?? '');
  }, [store]);

  const saveStore = async () => {
    if (!user) return;
    setSaving(true);
    const payload = {
      ownerUid: user.uid,
      name,
      description,
      cuisines: cuisines.split(',').map((c) => c.trim()).filter(Boolean),
      ratingSummary: { score: 4.7, count: 120 },
      isOpen: true,
      openHours: '10am - 10pm',
      minOrder: 10,
      delivery: { baseFee: 4, perKm: 1.5, zones: ['Central'] },
      theme: store?.theme ?? { primaryColor: '#d64e2a', secondaryColor: '#0f766e', tone: 'Warm and energetic', layout: 'grid' },
      status: store?.status ?? 'pending',
    };

    if (store) {
      await updateStore(store.id, payload);
    } else {
      await createStore(payload);
    }
    setSaving(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-[var(--font-display)]">Settings</h1>
        <p className="text-[var(--muted)]">Update your store profile and theme.</p>
      </div>

      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-3">
        <h2 className="text-lg font-semibold">Store Profile</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Store name" className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={3} className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
        <input value={cuisines} onChange={(e) => setCuisines(e.target.value)} placeholder="Cuisines (comma-separated)" className="w-full rounded-xl border border-[var(--stroke)] px-3 py-2" />
        <button onClick={saveStore} disabled={saving} className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm text-white">
          {saving ? 'Saving...' : store ? 'Update store' : 'Create store'}
        </button>
        {store?.status ? <p className="text-sm text-[var(--muted)]">Status: {store.status}</p> : null}
      </div>

      {isAdmin ? (
        <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-4">
          <h2 className="text-lg font-semibold">Vendor Approvals</h2>
          {pendingStores.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No pending stores.</p>
          ) : (
            pendingStores.map((pending) => (
              <div key={pending.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-2xl border border-[var(--stroke)] p-4">
                <div>
                  <p className="font-semibold">{pending.name}</p>
                  <p className="text-sm text-[var(--muted)]">Owner: {pending.ownerUid}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => approveStore(pending.id)} className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">Approve</button>
                  <button onClick={() => setStoreCommission(pending.id, 0.12)} className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm">Set 12% fee</button>
                </div>
              </div>
            ))
          )}
          <div className="pt-4 border-t border-[var(--stroke)]">
            <h3 className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">Store Controls</h3>
            <div className="space-y-3 mt-3">
              {allStores.filter((s) => s.status === 'active').map((activeStore) => (
                <div key={activeStore.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-2xl border border-[var(--stroke)] p-4">
                  <div>
                    <p className="font-semibold">{activeStore.name}</p>
                    <p className="text-sm text-[var(--muted)]">Status: {activeStore.status}</p>
                  </div>
                  <button onClick={() => setStoreStatus(activeStore.id, 'suspended')} className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm">
                    Suspend
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
