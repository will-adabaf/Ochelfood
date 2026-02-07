'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { registerWithEmail } from '@/lib/auth';
import { createOrUpdateUserProfile } from '@/lib/firestore';
import type { UserRole } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    try {
      const res = await registerWithEmail(email, password);
      await createOrUpdateUserProfile({
        uid: res.user.uid,
        role,
        name,
        phone,
        createdAt: Date.now(),
      });
      router.push('/dashboard');
    } catch (err) {
      setError('Registration failed');
    }
  };

  return (
    <PageShell>
      <div className="max-w-lg mx-auto rounded-3xl bg-white/80 border border-[var(--stroke)] p-8 space-y-4">
        <h1 className="text-3xl font-[var(--font-display)]">Create account</h1>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2">
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
        </select>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button onClick={submit} className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-white text-sm">Register</button>
        <p className="text-sm text-[var(--muted)]">Already have an account? <Link href="/login" className="underline">Sign in</Link></p>
      </div>
    </PageShell>
  );
}
