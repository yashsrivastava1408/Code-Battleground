'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AppShell } from '@/components/AppShell';
import { useAuthStore } from '@/lib/auth-store';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, hydrate } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Client-side protection (Backend still protects the API)
  useEffect(() => {
    if (user && !user.isAdmin) {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (!user || !user.isAdmin) {
    return (
      <AppShell>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="animate-pulse text-lg font-bold text-text-muted">Verifying Credentials...</div>
        </div>
      </AppShell>
    );
  }

  const links = [
    { href: '/admin/problems', label: 'Problem Management', icon: '📝' },
    { href: '/admin/users', label: 'User Management', icon: '👤' },
  ];

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black tracking-tight">Admin Control Center</h1>
          <p className="text-text-muted font-medium italic">High-altitude system management.</p>
        </div>

        <nav className="flex gap-4 border-b border-white/5 pb-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                pathname === link.href
                  ? 'bg-primary/20 text-primary shadow-[0_0_20px_rgba(168,85,247,0.2)] border border-primary/30'
                  : 'text-text-muted hover:bg-white/5 hover:text-text'
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1">{children}</div>
      </div>
    </AppShell>
  );
}
