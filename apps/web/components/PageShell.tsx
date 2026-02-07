import Link from 'next/link';

export const PageShell = ({
  children,
  header,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
}) => {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 glass border-b border-white/40">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-[var(--font-display)] tracking-tight">
            Ochelfood
          </Link>
          <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
            <Link href="/orders" className="hover:text-[var(--ink)]">Orders</Link>
            <Link href="/cart" className="hover:text-[var(--ink)]">Cart</Link>
            <Link href="/dashboard" className="hover:text-[var(--ink)]">Dashboard</Link>
            <Link href="/login" className="rounded-full border border-[var(--stroke)] px-4 py-2 hover:bg-white/70">
              Sign in
            </Link>
          </div>
        </div>
        {header ? <div className="mx-auto max-w-6xl px-6 pb-4">{header}</div> : null}
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
};
