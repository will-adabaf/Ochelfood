export default function DashboardAnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-[var(--font-display)]">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {['Sales', 'Orders', 'Conversion', 'Returning'].map((label) => (
          <div key={label} className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <div className="h-24 mt-4 rounded-2xl bg-[var(--bg-2)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
