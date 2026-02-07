import StorePageClient from './StorePageClient';

export async function generateStaticParams() {
  // For static export builds we need at least one param to pre-render.
  // This placeholder will be hydrated client-side to fetch the real store.
  return [{ storeId: 'demo' }];
}

export default function StorePage(props: any) {
  const storeId = props?.params?.storeId;
  return <StorePageClient storeId={storeId} />;
}
