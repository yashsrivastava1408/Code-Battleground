'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AppShell } from '@/components/AppShell';
import { useAuthStore } from '@/lib/auth-store';

export default function DashboardPage() {
  const { user, hydrate } = useAuthStore();

  useEffect(() => hydrate(), [hydrate]);

  return (
    <AppShell>
      <section className="grid gap-6">
        <div>
          <p className="font-bold text-mint">Dashboard</p>
          <h1 className="text-4xl font-black">{user ? `Ready, ${user.username}` : 'Ready to battle'}</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Link className="rounded border border-line bg-white p-5" href="/matchmaking">
            <p className="text-sm font-black text-mint">Quick Play</p>
            <h2 className="mt-2 text-2xl font-black">Find a match</h2>
            <p className="mt-2 text-steel">Queue by difficulty and topic.</p>
          </Link>
          <Link className="rounded border border-line bg-white p-5" href="/problems">
            <p className="text-sm font-black text-mint">Practice</p>
            <h2 className="mt-2 text-2xl font-black">Solve problems</h2>
            <p className="mt-2 text-steel">Train before ranked battles.</p>
          </Link>
          <Link className="rounded border border-line bg-white p-5" href="/rooms/create">
            <p className="text-sm font-black text-mint">Private</p>
            <h2 className="mt-2 text-2xl font-black">Create a room</h2>
            <p className="mt-2 text-steel">Play with friends using a code.</p>
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
