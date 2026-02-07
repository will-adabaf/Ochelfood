'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useStoreByOwner, updateStore } from '@/lib/firestore';
import { uploadStoreBanner, uploadStoreLogo } from '@/lib/storage';

export default function StorefrontDesignPage() {
  const { user } = useAuth();
  const { store } = useStoreByOwner(user?.uid);

  const [primaryColor, setPrimaryColor] = useState('#d64e2a');
  const [secondaryColor, setSecondaryColor] = useState('#0f766e');
  const [tone, setTone] = useState('Warm and energetic');
  const [layout, setLayout] = useState<'grid' | 'bento' | 'editorial'>('grid');
  const [headingFont, setHeadingFont] = useState<'display' | 'body'>('display');
  const [bodyFont, setBodyFont] = useState<'display' | 'body'>('body');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!store?.theme) return;
    setPrimaryColor(store.theme.primaryColor ?? '#d64e2a');
    setSecondaryColor(store.theme.secondaryColor ?? '#0f766e');
    setTone(store.theme.tone ?? 'Warm and energetic');
    setLayout((store.theme.layout as any) ?? 'grid');
    setHeadingFont(store.theme.fonts?.heading ?? 'display');
    setBodyFont(store.theme.fonts?.body ?? 'body');
  }, [store]);

  const previewStyle: React.CSSProperties = useMemo(
    () => ({
      ['--brand-primary' as any]: primaryColor,
      ['--brand-secondary' as any]: secondaryColor,
      ['--store-heading' as any]: headingFont === 'body' ? 'var(--font-body)' : 'var(--font-display)',
      ['--store-body' as any]: bodyFont === 'display' ? 'var(--font-display)' : 'var(--font-body)',
    }),
    [primaryColor, secondaryColor, headingFont, bodyFont]
  );

  const saveTheme = async () => {
    if (!store) return;
    setSaving(true);
    let logoUrl = store.theme?.logoUrl ?? '';
    let bannerUrl = store.theme?.bannerUrl ?? '';
    if (logoFile) {
      logoUrl = await uploadStoreLogo(logoFile, store.id);
    }
    if (bannerFile) {
      bannerUrl = await uploadStoreBanner(bannerFile, store.id);
    }
    await updateStore(store.id, {
      theme: {
        primaryColor,
        secondaryColor,
        tone,
        layout,
        fonts: { heading: headingFont, body: bodyFont },
        logoUrl,
        bannerUrl,
      },
    });
    setSaving(false);
  };

  if (!store) {
    return (
      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
        <h1 className="text-3xl font-[var(--font-display)]">Storefront Design</h1>
        <p className="text-[var(--muted)] mt-2">Create a store first in Settings.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-6">
        <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6 space-y-4">
          <div>
            <h1 className="text-3xl font-[var(--font-display)]">Storefront Design</h1>
            <p className="text-[var(--muted)] mt-2">Customize your storefront branding and layout.</p>
          </div>

          <div className="grid gap-3">
            <label className="text-sm text-[var(--muted)]">Layout presets</label>
            <div className="grid gap-2 md:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  setPrimaryColor('#d64e2a');
                  setSecondaryColor('#0f766e');
                  setLayout('grid');
                }}
                className="rounded-xl border border-[var(--stroke)] px-3 py-2 text-sm"
              >
                Market Classic
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryColor('#111827');
                  setSecondaryColor('#f97316');
                  setLayout('editorial');
                }}
                className="rounded-xl border border-[var(--stroke)] px-3 py-2 text-sm"
              >
                Noir Editorial
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryColor('#0f766e');
                  setSecondaryColor('#a855f7');
                  setLayout('bento');
                }}
                className="rounded-xl border border-[var(--stroke)] px-3 py-2 text-sm"
              >
                Bento Pop
              </button>
            </div>

            <label className="text-sm text-[var(--muted)]">Primary color</label>
            <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-12 rounded-xl border border-[var(--stroke)]" />

            <label className="text-sm text-[var(--muted)]">Secondary color</label>
            <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="h-12 rounded-xl border border-[var(--stroke)]" />

            <label className="text-sm text-[var(--muted)]">AI tone</label>
            <input value={tone} onChange={(e) => setTone(e.target.value)} className="rounded-xl border border-[var(--stroke)] px-3 py-2" />

            <label className="text-sm text-[var(--muted)]">Layout</label>
            <select value={layout} onChange={(e) => setLayout(e.target.value as any)} className="rounded-xl border border-[var(--stroke)] px-3 py-2">
              <option value="grid">Grid</option>
              <option value="bento">Bento</option>
              <option value="editorial">Editorial</option>
            </select>

            <label className="text-sm text-[var(--muted)]">Heading font</label>
            <select value={headingFont} onChange={(e) => setHeadingFont(e.target.value as any)} className="rounded-xl border border-[var(--stroke)] px-3 py-2">
              <option value="display">Playfair Display</option>
              <option value="body">Manrope</option>
            </select>

            <label className="text-sm text-[var(--muted)]">Body font</label>
            <select value={bodyFont} onChange={(e) => setBodyFont(e.target.value as any)} className="rounded-xl border border-[var(--stroke)] px-3 py-2">
              <option value="body">Manrope</option>
              <option value="display">Playfair Display</option>
            </select>

            <label className="text-sm text-[var(--muted)]">Logo upload</label>
            <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} />
            {store.theme?.logoUrl ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={store.theme.logoUrl} alt="Store logo" className="h-12 w-12 rounded-lg object-cover" />
                <p className="text-sm text-[var(--muted)]">Current logo</p>
              </div>
            ) : null}
            <label className="text-sm text-[var(--muted)]">Banner upload</label>
            <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)} />
            {store.theme?.bannerUrl ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={store.theme.bannerUrl} alt="Store banner" className="h-12 w-20 rounded-lg object-cover" />
                <p className="text-sm text-[var(--muted)]">Current banner</p>
              </div>
            ) : null}
          </div>

          <button onClick={saveTheme} disabled={saving} className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm text-white">
            {saving ? 'Saving...' : 'Save design'}
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-white/80 border border-[var(--stroke)] p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[var(--muted)]">Live preview</p>
          <a
            href={`/store/${store.id}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-[var(--muted)] underline"
          >
            Open in new tab
          </a>
        </div>
        <div style={previewStyle} className="rounded-3xl border border-[var(--stroke)] bg-[var(--card)] overflow-hidden store-theme">
          <iframe
            title="Storefront preview"
            src={`/store/${store.id}`}
            className="w-full h-[720px] bg-white"
          />
        </div>
      </div>
    </div>
  );
}
