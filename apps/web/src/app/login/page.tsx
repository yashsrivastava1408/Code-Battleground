'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    const form = new FormData(event.currentTarget);

    try {
      const session = await api<{ user: any; accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
        }),
      });
      setSession(session);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <form onSubmit={onSubmit} className="mx-auto grid max-w-md gap-4 rounded border border-line bg-white p-6">
        <h1 className="text-3xl font-black">Login</h1>
        <Field label="Email" name="email" type="email" required defaultValue="demo@battle.dev" />
        <Field label="Password" name="password" type="password" required defaultValue="password123" />
        {error ? <p className="text-sm font-semibold text-signal">{error}</p> : null}
        <Button disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
      </form>
    </AppShell>
  );
}
