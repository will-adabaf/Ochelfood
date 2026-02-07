'use client';

import { DashboardSidebar } from '@/components/DashboardSidebar';
import { useAuthGuard } from '@/lib/authGuard';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { checking } = useAuthGuard(['vendor', 'admin']);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[var(--muted)]">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-10 flex gap-6">
        <DashboardSidebar />
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
