'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { Skeleton } from '@/components/Skeleton';
import { api } from '@/lib/api';

interface LeaderboardEntry {
  id: string;
  username: string;
  rating: number;
  avatarUrl: string | null;
  _count: {
    submissions: number;
  };
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const result = await api<LeaderboardEntry[]>('/leaderboard/global');
        setEntries(result);
      } catch (error) {
        console.error('Failed to load telemetry data.', error);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <AppShell>
      <section className="full-width-container py-20 animate-slideUp space-y-16">
        {/* Header Module */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/5 pb-16">
          <div className="flex flex-col gap-6 relative">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Hall of Fame_v1.0</p>
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="text-6xl md:text-[5rem] font-black tracking-tighter text-white drop-shadow-2xl leading-[0.8]">
                Top Players
              </h1>
              <p className="text-sm font-medium text-white/20 tracking-[0.2em] uppercase mt-4 italic">
                The top 100 users ranked by their performance and skills.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
             <span className="text-[10px] font-black text-white/20 tracking-[0.3em] uppercase">Status</span>
             <div className="flex items-center gap-3 text-secondary">
                <div className="h-2 w-2 rounded-full bg-secondary animate-pulse shadow-[0_0_10px_var(--secondary)]" />
                <span className="text-xl font-black tracking-widest">LIVE_RANKINGS</span>
             </div>
          </div>
        </header>

        {/* Leaderboard Table Area */}
        <div className="rounded-[3rem] border border-white/5 bg-white/[0.01] overflow-hidden backdrop-blur-3xl shadow-2xl tactical-corners">
          <div className="grid grid-cols-12 px-10 py-8 border-b border-white/5 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 bg-white/[0.02]">
             <div className="col-span-1">Rank</div>
             <div className="col-span-6">Player Profile</div>
             <div className="col-span-2 text-center">Problems Solved</div>
             <div className="col-span-3 text-right">Elo Rating</div>
          </div>

          <div className="flex flex-col min-h-[400px]">
            {loading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="grid grid-cols-12 px-10 py-10 border-b border-white/5">
                   <div className="col-span-1"><Skeleton className="h-4 w-8 bg-white/5" /></div>
                   <div className="col-span-6"><Skeleton className="h-4 w-48 bg-white/5" /></div>
                   <div className="col-span-2"><Skeleton className="h-4 w-12 mx-auto bg-white/5" /></div>
                   <div className="col-span-3"><Skeleton className="h-4 w-24 ml-auto bg-white/5" /></div>
                </div>
              ))
            ) : entries.length > 0 ? (
              entries.map((entry, idx) => (
                <Link
                  key={entry.id}
                  href={`/profile/${entry.id}`}
                  className="group grid grid-cols-12 px-10 py-10 border-b border-white/5 hover:bg-white/[0.03] transition-all items-center"
                >
                  <div className="col-span-1 text-2xl font-black text-white/10 group-hover:text-primary transition-colors italic">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="col-span-6 flex items-center gap-6">
                    <div className="h-14 w-14 rounded-2xl glass-panel flex items-center justify-center border-white/10 group-hover:border-primary/40 relative overflow-hidden transition-all">
                       <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                       <span className="relative z-10 text-lg font-black">{entry.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-2xl font-black text-white tracking-tight group-hover:text-primary transition-colors">{entry.username}</span>
                      <span className="text-[9px] font-black uppercase text-white/10 tracking-[0.2em]">{entry.rating > 2000 ? 'EXPERT' : entry.rating > 1500 ? 'SENIOR' : 'INITIATE'}</span>
                    </div>
                  </div>
                  <div className="col-span-2 text-center text-xl font-bold text-white/40 group-hover:text-white transition-colors tabular-nums">
                    {entry._count.submissions}
                  </div>
                  <div className="col-span-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-4xl font-black text-white tabular-nums tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] group-hover:drop-shadow-[0_0_20px_var(--primary)] group-hover:text-primary transition-all">
                        {entry.rating}
                      </span>
                      <div className="h-1 w-24 bg-white/5 rounded-full overflow-hidden">
                         <div 
                          className="h-full bg-primary transition-all duration-1000" 
                          style={{ width: `${Math.min(100, (entry.rating / 3000) * 100)}%` }} 
                         />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-40 gap-6 opacity-20">
                 <div className="h-1 w-1 bg-white rounded-full animate-ping" />
                 <p className="text-xs font-black uppercase tracking-[0.5em] italic">No rankings available yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
