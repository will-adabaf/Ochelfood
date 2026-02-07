'use client';

import type { Category } from '@/lib/types';

export const CategoryTabs = ({
  categories,
  active,
  onChange,
}: {
  categories: Category[];
  active?: string;
  onChange: (id: string | undefined) => void;
}) => {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className={`rounded-full px-4 py-2 text-sm ${!active ? 'bg-[var(--accent)] text-white' : 'bg-white/70 border border-[var(--stroke)]'}`}
        onClick={() => onChange(undefined)}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          className={`rounded-full px-4 py-2 text-sm ${active === cat.id ? 'bg-[var(--accent)] text-white' : 'bg-white/70 border border-[var(--stroke)]'}`}
          onClick={() => onChange(cat.id)}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
