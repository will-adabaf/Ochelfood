'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { loginWithEmail } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    try {
      await loginWithEmail(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError('Login failed');
    }
  };

  return (
    <PageShell>
      <div className="max-w-lg mx-auto rounded-3xl bg-white/80 border border-[var(--stroke)] p-8 space-y-4">
        <h1 className="text-3xl font-[var(--font-display)]">Welcome back</h1>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-[var(--stroke)] px-4 py-2" />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button onClick={submit} className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-white text-sm">Sign in</button>
        <p className="text-sm text-[var(--muted)]">No account? <Link href="/register" className="underline">Create one</Link></p>
      </div>
    </PageShell>
  );
}
