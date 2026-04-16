'use client';

import Link from 'next/link';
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
      setError(err instanceof Error ? err.message : 'Uplink synchronization failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="flex min-h-[85vh] items-center justify-center p-8">
        <div className="relative w-full max-w-xl animate-slideUp">
          {/* Tactical Brackets */}
          <div className="absolute -inset-4 border border-white/5 rounded-[3rem] pointer-events-none" />
          
          <form 
            onSubmit={onSubmit} 
            className="relative w-full overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.02] p-12 md:p-16 shadow-2xl backdrop-blur-3xl tactical-corners"
          >
            <div className="relative z-10 flex flex-col gap-10">
              <header className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Secure Login_v1.0</p>
                </div>
                <h1 className="text-5xl font-black tracking-tighter text-white uppercase italic">
                  Welcome<br />Back
                </h1>
                <p className="text-sm font-medium text-white/20 tracking-widest uppercase italic">
                  Please enter your credentials to access your account.
                </p>
              </header>

              <div className="grid gap-6">
                <Field 
                  label="Email Address" 
                  name="email" 
                  type="email" 
                  required 
                  defaultValue="demo@battle.dev"
                  autoComplete="email"
                  placeholder="Enter your email"
                  className="bg-white/[0.03] border-white/10 focus:border-primary/50 text-white placeholder-white/10"
                />
                <Field 
                  label="Password" 
                  name="password" 
                  type="password" 
                  required 
                  defaultValue="password123"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="bg-white/[0.03] border-white/10 focus:border-primary/50 text-white placeholder-white/10"
                />
              </div>

              {error ? (
                <div className="rounded-xl border border-accent/20 bg-accent/5 p-4 text-center text-[10px] font-black tracking-widest uppercase text-accent animate-pulse">
                  ERROR: {error}
                </div>
              ) : null}

              <div className="flex flex-col gap-6">
                <Button 
                  variant="primary" 
                  className="!h-16 text-[10px] font-black tracking-[0.4em] uppercase shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:shadow-[0_0_50px_rgba(6,182,212,0.4)] transition-all"
                  disabled={loading}
                >
                  {loading ? 'Signing In...' : 'Sign In Now'}
                </Button>

                <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-white/20 px-2">
                  <span>Don&apos;t have an account?</span>
                  <Link href="/register" className="text-primary hover:text-white transition-colors border-b border-primary/20 hover:border-white/40 pb-0.5">
                    Create Account
                  </Link>
                </div>
              </div>
            </div>
          </form>
          
          {/* Metadata Footer */}
          <div className="mt-8 flex justify-center gap-12 text-[8px] font-black uppercase tracking-[0.4em] text-white/10">
            <span>Lat: 37.7749 N</span>
            <span>Lon: 122.4194 W</span>
            <span>Alt: 24,000m</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
