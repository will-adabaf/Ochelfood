import type { Product, Store, StoreTheme } from '@/lib/types';

export const ProductCard = ({
  product,
  store,
  storeTheme,
  promo,
  onAdd,
  className,
}: {
  product: Product;
  store?: Store;
  storeTheme?: Partial<StoreTheme>;
  promo?: { type: string; value: number } | null;
  onAdd?: () => void;
  className?: string;
}) => {
  const style: React.CSSProperties | undefined = storeTheme
    ? {
        // map store theme to CSS variables used across the app
        ['--brand-primary' as any]: storeTheme.primaryColor,
        ['--brand-secondary' as any]: storeTheme.secondaryColor,
        ['--brand-background' as any]: (storeTheme as any).backgroundColor ?? undefined,
        ['--brand-surface' as any]: (storeTheme as any).surfaceColor ?? undefined,
      }
    : undefined;

  const isBestSeller = product.isBestSeller ?? product.bestseller;
  const isFlashSale = product.isFlashSale;

  return (
    <div style={style} className={`rounded-2xl bg-[var(--card)] stroke p-4 flex flex-col gap-3 relative ${className ?? ''}`}>
      {/* Bestseller and Promo badges */}
      <div className="absolute top-6 right-6 flex flex-col gap-2 z-10">
        {isBestSeller && (
          <div className="bg-[var(--brand-primary)] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            ⭐ Bestseller
          </div>
        )}
        {isFlashSale && (
          <div className="bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            Flash Sale
          </div>
        )}
        {product.promoTag && (
          <div className="bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            {product.promoTag}
          </div>
        )}
        {promo && (
          <div className="bg-orange-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            {promo.type === 'percent' ? `${promo.value}% OFF` : promo.type === 'free_delivery' ? 'FREE DELIVERY' : `$${promo.value} OFF`}
          </div>
        )}
      </div>

      {/* Product image */}
      <div className="h-36 w-full rounded-xl bg-[var(--bg-2)] overflow-hidden relative">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-sm text-[var(--muted)]">
            No image
          </div>
        )}
      </div>

      {/* Store logo and name */}
      <div className="flex items-center gap-2">
        {storeTheme?.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={storeTheme.logoUrl} alt={store?.name ?? 'store'} className="h-8 w-8 rounded-md object-cover" />
        ) : (
          <div className="h-8 w-8 rounded-md bg-[var(--brand-primary)] flex items-center justify-center text-white text-xs font-bold">
            {store?.name?.[0] ?? 'S'}
          </div>
        )}
        <p className="text-sm font-medium text-[var(--ink)]">{store?.name ?? 'Marketplace'}</p>
      </div>

      {/* Product info */}
      <div>
        <p className="font-semibold">{product.name}</p>
        <p className="text-sm text-[var(--muted)] line-clamp-2">{product.description}</p>
      </div>

      {/* Price and action */}
      <div className="flex items-center justify-between mt-auto">
        <div>
          {product.promoPrice ? (
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold text-[var(--brand-primary)]">${product.promoPrice.toFixed(2)}</p>
              <p className="text-sm text-[var(--muted)] line-through">${product.price.toFixed(2)}</p>
            </div>
          ) : (
            <p className="text-lg font-semibold text-[var(--brand-primary)]">${product.price.toFixed(2)}</p>
          )}
          {product.tags && product.tags.length > 0 && (
            <p className="text-xs text-[var(--muted)]">{product.tags.slice(0, 2).join(', ')}</p>
          )}
        </div>
        <button
          onClick={onAdd}
          className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm font-medium hover:bg-[var(--brand-primary)] hover:text-white hover:border-[var(--brand-primary)] transition-all"
        >
          Add
        </button>
      </div>
    </div>
  );
};
