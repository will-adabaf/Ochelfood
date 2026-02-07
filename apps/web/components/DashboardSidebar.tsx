import Link from 'next/link';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/products', label: 'Products' },
  { href: '/dashboard/customers', label: 'Customers' },
  { href: '/dashboard/chats', label: 'Chats' },
  { href: '/dashboard/analytics', label: 'Analytics' },
  { href: '/dashboard/settings', label: 'Settings' },
  { href: '/dashboard/website-design', label: 'Website Design' },
  { href: '/dashboard/socials', label: 'Socials' },
  { href: '/dashboard/contact', label: 'Contact' },
  { href: '/dashboard/news', label: 'News' },
  { href: '/dashboard/language', label: 'Language' },
  { href: '/dashboard/support', label: 'Help' },
];

export const DashboardSidebar = () => {
  return (
    <aside className="w-64 shrink-0 rounded-3xl bg-white/80 border border-[var(--stroke)] p-4 h-fit sticky top-24">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)] mb-4">Dashboard</p>
      <nav className="flex flex-col gap-2 text-sm">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-xl px-3 py-2 hover:bg-[var(--bg-2)]"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};
