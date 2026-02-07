import Link from 'next/link';
import type { Store } from '@/lib/types';

export const StoreCard = ({ store }: { store: Store }) => {
  return (
    <div className="card-shadow rounded-3xl bg-[var(--card)] p-5 stroke flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div
          className="h-12 w-12 rounded-2xl bg-[var(--bg-2)] flex items-center justify-center"
          style={{ backgroundColor: store.theme?.primaryColor || 'var(--bg-2)' }}
        >
          <span className="text-white font-semibold">
            {store.name.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-lg font-semibold">{store.name}</p>
          <p className="text-sm text-[var(--muted)]">{store.cuisines?.join(' · ')}</p>
        </div>
      </div>
      <p className="text-sm text-[var(--muted)]">{store.description}</p>
      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <span>{store.isOpen ? 'Open now' : 'Closed'}</span>
        <span>Min ${store.minOrder?.toFixed(2) ?? '0.00'}</span>
      </div>
      <Link
        href={`/store/${store.id}`}
        className="mt-auto inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white hover:opacity-90"
      >
        Enter Store
      </Link>
    </div>
  );
};
