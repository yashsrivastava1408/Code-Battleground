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

  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const { currentTarget, clientX, clientY } = e;
    const { left, top } = currentTarget.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;
    currentTarget.style.setProperty('--mouse-x', `${x}px`);
    currentTarget.style.setProperty('--mouse-y', `${y}px`);
  }

  return (
    <AppShell>
      <section className="full-width-container py-16 space-y-16 animate-slideUp">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-12 border-b border-white/5 pb-16">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-12 border-b border-white/5 pb-16">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Player Dashboard_v4.0</p>
            </div>
            <h1 className="text-6xl md:text-[5rem] font-black tracking-tighter text-white drop-shadow-2xl leading-[0.8]">
              Welcome, <br className="md:hidden" /> {user?.username}
            </h1>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
             <span className="text-[10px] font-black text-white/20 tracking-[0.3em] uppercase">Your Rating</span>
             <div className="text-6xl font-black text-white tracking-tighter tabular-nums drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                {user?.rating || 0}
             </div>
          </div>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            { 
              href: '/matchmaking', 
              label: 'Competitive Play', 
              title: 'Join Battle', 
              desc: 'Battle against other players in real-time. Gain or lose ranking points based on your performance.',
              icon: '⚡',
              color: 'from-primary/20 to-transparent',
              borderColor: 'border-primary/20'
            },
            { 
              href: '/problems', 
              label: 'Practice Mode', 
              title: 'Problem Library', 
              desc: 'Solve solo challenges to sharpen your skills. No rating pressure, just pure practice.',
              icon: '💠',
              color: 'from-secondary/20 to-transparent',
              borderColor: 'border-secondary/20'
            },
            { 
              href: '/rooms/create', 
              label: 'Custom Games', 
              title: 'Private Rooms', 
              desc: 'Create a private arena to challenge your friends. You control the rules and the difficulty.',
              icon: '⚔️',
              color: 'from-accent/20 to-transparent',
              borderColor: 'border-accent/20'
            }
          ].map((card, idx) => (
            <Link 
              key={card.href}
              href={card.href} 
              onMouseMove={handleMouseMove}
              className={`group relative flex flex-col gap-8 overflow-hidden rounded-[2.5rem] border ${card.borderColor} bg-white/[0.02] p-10 transition-all duration-500 hover:bg-white/[0.05] hover:-translate-y-2 tactical-corners magnetic-glow opacity-0 animate-[slideUp_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards]`}
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 transition-opacity duration-700 group-hover:opacity-100`} />
              
              <div className="relative z-10 flex flex-col gap-8">
                <div className="h-14 w-14 rounded-2xl glass-panel flex items-center justify-center text-2xl text-white border-white/10 group-hover:border-white/20 transition-all">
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
                  Enter Arena <span className="text-xl"></span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Game Activity */}
        <div className="rounded-[3rem] border border-white/5 bg-white/[0.01] p-12 backdrop-blur-3xl relative overflow-hidden group tactical-corners transition-all hover:bg-white/[0.02]">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-12">
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic lg:text-3xl">Game Activity</h3>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.4em] italic">Recent performance data // {new Date().toLocaleDateString()}</p>
              </div>
              <Link href="/profile/me" className="px-6 py-2 rounded-full border border-white/10 text-[9px] font-black text-white/60 hover:bg-white/5 hover:text-white transition-all uppercase tracking-[0.2em]">
                View History
              </Link>
            </div>
            
            <div className="flex flex-col items-center justify-center py-24 text-center glass-panel rounded-[3rem] border-dashed border-white/5 bg-black/20 group/inner">
              <div className="mb-10 relative">
                <div className="absolute inset-0 bg-primary blur-3xl opacity-20 animate-pulseGlow" />
                <div className="relative h-24 w-24 rounded-3xl border border-white/10 flex items-center justify-center backdrop-blur-3xl transition-transform group-hover/inner:scale-110 duration-700">
                  <div className="flex items-baseline gap-1">
                    <div className="w-1.5 h-12 bg-primary animate-[scanning_2s_infinite]" />
                    <div className="w-1.5 h-8 bg-primary/40 animate-[scanning_2s_infinite_delay-200ms]" />
                    <div className="w-1.5 h-16 bg-primary animate-[scanning_2s_infinite_delay-500ms]" />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-2xl font-black text-white/40 tracking-tight italic uppercase">No Games Yet</p>
                <p className="text-[10px] font-medium text-white/10 max-w-[320px] mx-auto tracking-widest uppercase italic leading-relaxed">
                  Join a battle or practice mode to see your match history here.
                </p>
              </div>
              
              {/* Fake Ticker Bottom */}
              <div className="mt-12 pt-8 border-t border-white/5 w-full max-w-xl flex justify-between gap-12 opacity-20 text-[8px] font-mono font-black uppercase tracking-[0.3em]">
                 <span className="flex items-center gap-2 animate-pulse"><div className="h-1.5 w-1.5 rounded-full bg-primary" /> SERVER_UP</span>
                 <span className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-white/20" /> STABLE</span>
                 <span className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-white/20" /> SECURE</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
