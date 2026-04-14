'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { AppShell } from '@/components/AppShell';
import { useAuthStore } from '@/lib/auth-store';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <AppShell>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { 
              href: '/matchmaking', 
              label: 'Tactical Deployment', 
              title: 'Live Matchmaking', 
              desc: 'Engage in synchronized combat against active opponents. Dynamic Elo adjustments active.',
              icon: (
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              ),
              color: 'from-primary/20 to-transparent',
              borderColor: 'border-primary/20'
            },
            { 
              href: '/problems', 
              label: 'Systems Training', 
              title: 'Core Algorithms', 
              desc: 'Execute isolated practice modules to refine your algorithmic precision and execution speed.',
              icon: (
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              ),
              color: 'from-secondary/20 to-transparent',
              borderColor: 'border-secondary/20'
            },
            { 
              href: '/rooms/create', 
              label: 'Encrypted Nodes', 
              title: 'Private Channels', 
              desc: 'Instantiate a secure, isolated node for targeted tactical skirmishes with invited entities.',
              icon: (
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 11c0 3.517-2.103 5.517-3 6M12 11c0-3.517 2.103-5.517 3-6M12 11c2.103 0 3.517 2.103 3.517 3.5s-1.414 3.5-3.517 3.5" />
                </svg>
              ),
              color: 'from-accent/20 to-transparent',
              borderColor: 'border-accent/20'
            }
          ].map((card) => (
            <Link 
              key={card.href}
              href={card.href} 
              className={`group relative flex flex-col gap-8 overflow-hidden rounded-[2.5rem] border ${card.borderColor} bg-white/[0.02] p-10 transition-all duration-500 hover:bg-white/[0.05] hover:-translate-y-2 tactical-corners`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 transition-opacity duration-700 group-hover:opacity-100`} />
              
              <div className="relative z-10 flex flex-col gap-8">
                <div className="h-14 w-14 rounded-2xl glass-panel flex items-center justify-center text-white border-white/10 group-hover:border-white/20 transition-all">
                  {card.icon}
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 group-hover:text-white/60 transition-colors italic">
                    {card.label}
                  </p>
                  <h2 className="text-3xl font-black text-white">{card.title}</h2>
                </div>
                <p className="text-base font-medium leading-relaxed text-white/40 group-hover:text-white/60 transition-colors">
                  {card.desc}
                </p>
                <div className="pt-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-0 -translate-x-4 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0">
                  Access Portal <span className="text-xl"></span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* System Activity Hub */}
        <div className="rounded-[3rem] border border-white/5 bg-white/[0.01] p-12 backdrop-blur-3xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-12">
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-white">System Signal</h3>
                <p className="text-sm font-medium text-white/20 uppercase tracking-widest">Global Telemetry Feed</p>
              </div>
              <Link href="/profile/me" className="px-6 py-2 rounded-full border border-white/10 text-[9px] font-black text-white/60 hover:bg-white/5 hover:text-white transition-all uppercase tracking-widest">
                Full Archives
              </Link>
            </div>
            <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-[2rem] border-dashed border-white/10">
              <div className="mb-8 relative">
                <div className="absolute inset-0 bg-primary blur-2xl opacity-20 animate-pulse" />
                <div className="relative h-16 w-16 rounded-2xl border border-white/10 flex items-center justify-center">
                  <svg className="h-8 w-8 text-white/10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-lg font-bold text-white/30 tracking-tight">Signal Flatline</p>
              <p className="text-sm font-medium text-white/10 max-w-[280px] mt-2 italic">Deploy to active match variants to manifest signal telemetry here.</p>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
