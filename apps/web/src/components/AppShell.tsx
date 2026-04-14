'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/auth-store';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, hydrate, logout } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <main className="min-h-screen text-text flex flex-col relative overflow-hidden bg-background">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/50 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary hover:opacity-80 transition-opacity">
            Code Battleground
          </Link>
          <nav className="flex flex-wrap items-center gap-6 text-sm font-semibold text-text-muted">
            <Link href="/problems" className="hover:text-text transition-colors">Problems</Link>
            <Link href="/matchmaking" className="hover:text-text transition-colors relative flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
              </span>
              Matchmaking
            </Link>
            <Link href="/rooms/create" className="hover:text-text transition-colors">Private Room</Link>
            
            <div className="h-4 w-[1px] bg-border mx-2 hidden sm:block"></div>
            
            {user ? (
              <div className="flex items-center gap-4">
                <Link href={`/profile/${user.id}`} className="text-text hover:text-primary transition-colors flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px]">
                    <div className="h-full w-full rounded-full bg-surface border border-border flex items-center justify-center text-xs">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <span>{user.username}</span>
                </Link>
                <button className="rounded-md border border-border px-4 py-1.5 text-xs font-bold hover:bg-surface-elevated hover:text-text transition-all" onClick={logout}>
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="hover:text-text transition-colors">Login</Link>
                <Link className="rounded-md bg-white/10 px-4 py-2 text-text hover:bg-white/20 transition-all border border-white/5" href="/register">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      <div className="flex-1 w-full">{children}</div>
    </main>
  );
}
