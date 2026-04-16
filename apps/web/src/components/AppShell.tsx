'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/lib/auth-store';
import { AuraBackground } from '@/components/AuraBackground';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, hydrate, logout } = useAuthStore();
  const pathname = usePathname();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <main className="min-h-screen text-text flex flex-col relative overflow-x-hidden bg-background font-body">
      {/* Global Cinematic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <AuraBackground />
        {/* Additional Scanline / Technical Detail Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/40 backdrop-blur-xl transition-all duration-300 overflow-hidden">
        {/* Cinematic Telemetry Sweep */}
        <motion.div 
          animate={{ x: ['-200%', '200%'] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-primary/5 to-transparent skew-x-12"
        />
        
        <div className="w-full flex flex-wrap items-center justify-between gap-6 px-8 py-5 h-20 relative z-10">
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative h-8 w-8">
              <div className="absolute inset-0 bg-primary blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
              <svg className="relative h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-xl font-black tracking-[0.2em] text-white uppercase drop-shadow-lg group-hover:text-primary transition-colors">
              Battleground
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
            <Link href="/problems" className={`hover:text-primary transition-all hover:scale-105 ${pathname === '/problems' ? 'text-primary' : ''}`}>Library</Link>
            <Link href="/matchmaking" className={`hover:text-primary transition-all hover:scale-105 flex items-center gap-2 ${pathname === '/matchmaking' ? 'text-primary' : ''}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${pathname === '/matchmaking' ? 'bg-primary shadow-[0_0_8px_var(--primary)]' : 'bg-white/20'}`} />
              Arena
            </Link>
            <Link href="/rooms/create" className="hover:text-primary transition-all hover:scale-105">Sectors</Link>
            
            <div className="h-4 w-[1px] bg-white/5 mx-2 hidden sm:block"></div>
            
            {user ? (
              <div className="flex items-center gap-6">
                <Link href={`/profile/${user.id}`} className="text-white hover:text-primary transition-all flex items-center gap-3 group">
                  <div className="h-9 w-9 rounded-xl glass-panel flex items-center justify-center border-white/10 group-hover:border-primary/40 transition-all overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative z-10 text-xs font-black">{user.username.charAt(0).toUpperCase()}</span>
                  </div>
                  <span className="hidden md:block font-black tracking-widest">{user.username}</span>
                </Link>
                <button 
                  className="px-5 py-2 rounded-xl text-[9px] font-black tracking-[0.2em] border border-white/5 bg-white/5 hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all uppercase"
                  onClick={logout}
                >
                  Exit
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <Link href="/login" className="hover:text-primary transition-all">Access</Link>
                <Link 
                  className="px-6 py-2.5 rounded-xl text-[9px] font-black tracking-[0.3em] bg-primary text-black hover:scale-105 hover:shadow-[0_0_25px_rgba(245,110,11,0.5)] transition-all uppercase" 
                  href="/register"
                >
                  Begin
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <div className="flex-1 w-full relative z-10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, scale: 0.98, filter: 'blur(20px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(20px)' }}
            transition={{ 
              duration: 0.5, 
              ease: [0.16, 1, 0.3, 1],
              opacity: { duration: 0.4 },
              scale: { duration: 0.5 }
            }}
            className="w-full h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
