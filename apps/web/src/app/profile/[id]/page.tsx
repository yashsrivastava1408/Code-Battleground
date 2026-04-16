'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Skeleton, TableSkeleton } from '@/components/Skeleton';
import { api } from '@/lib/api';

interface UserProfile {
  id: string;
  username: string;
  rating: number;
  avatarUrl: string | null;
  createdAt: string;
}

interface Stats {
  accepted: number;
  submissions: number;
  contests: number;
  acceptanceRate: number;
}

interface MatchEntry {
  contestId: string;
  mode: string;
  status: string;
  startsAt: string | null;
  score: number;
  penaltySeconds: number;
  rank: number | null;
  ratingDelta: number | null;
}

interface SolvedProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
}

const DIFF_COLORS: Record<string, string> = {
  EASY: 'text-emerald-400',
  MEDIUM: 'text-primary',
  HARD: 'text-accent',
};

function RatingSparkline({ ratings }: { ratings: number[] }) {
  if (ratings.length < 2) return null;

  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  const range = (max - min) || 1;
  const height = 80;
  const width = 400; // Wider for full-screen feel
  const step = width / (ratings.length - 1);

  const points = ratings
    .map((r, i) => `${i * step},${height - ((r - min) / range) * (height - 10) - 5}`)
    .join(' ');

  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 shadow-inner">
      <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Telemetric Projection</p>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--primary)" />
          </linearGradient>
        </defs>
        <polyline
          points={points}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="animate-glow"
        />
        {/* Endpoint indicator */}
        {ratings.length > 0 && (
          <g>
            <circle
              cx={(ratings.length - 1) * step}
              cy={height - ((ratings[ratings.length - 1]! - min) / range) * (height - 10) - 5}
              r="6"
              className="fill-primary animate-pulse"
            />
            <circle
              cx={(ratings.length - 1) * step}
              cy={height - ((ratings[ratings.length - 1]! - min) / range) * (height - 10) - 5}
              r="12"
              className="fill-primary/20 animate-ping"
            />
          </g>
        )}
      </svg>
      <div className="mt-4 flex justify-between text-[10px] font-black font-mono text-white/20">
        <span className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-white/20" /> MIN_{min}</span>
        <span className="flex items-center gap-2">MAX_{max} <div className="h-1 w-1 rounded-full bg-white/20" /></span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [matches, setMatches] = useState<MatchEntry[]>([]);
  const [solved, setSolved] = useState<SolvedProblem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [u, s, m, sol] = await Promise.all([
          api<UserProfile>(`/users/${params.id}`),
          api<Stats>(`/users/${params.id}/stats`),
          api<{ items: MatchEntry[]; total: number }>(`/users/${params.id}/matches?take=20`),
          api<SolvedProblem[]>(`/users/${params.id}/solved`),
        ]);
        setUser(u);
        setStats(s);
        setMatches(m.items);
        setSolved(sol);
      } catch {
        // User not found
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.id]);

  if (loading) {
    return (
      <AppShell>
        <section className="full-width-container py-16 space-y-12">
          <Skeleton className="h-16 w-96 bg-white/5" />
          <div className="grid gap-8 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-[2rem] w-full bg-white/5" />
            ))}
          </div>
          <TableSkeleton rows={8} />
        </section>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell>
        <div className="full-width-container h-[50vh] flex flex-col items-center justify-center text-center">
            <h1 className="text-4xl text-white/20">Profile Not Found</h1>
            <p className="mt-4 text-white/10 uppercase tracking-[0.2em] text-xs">The player you are looking for does not exist in our records.</p>
        </div>
      </AppShell>
    );
  }

  // Build rating deltas for sparkline
  let ratingHistory = [user.rating];
  if (matches.length > 0) {
    const reversed = [...matches].reverse();
    let current = user.rating;
    const history = [current];
    for (const m of reversed) {
      if (m.ratingDelta != null) {
        current -= m.ratingDelta;
        history.unshift(current);
      }
    }
    ratingHistory = history;
  }

  const solvedByDiff = { EASY: 0, MEDIUM: 0, HARD: 0 };
  for (const p of solved) {
    if (p.difficulty in solvedByDiff) {
      solvedByDiff[p.difficulty as keyof typeof solvedByDiff]++;
    }
  }

  return (
    <AppShell>
      <section className="full-width-container py-20 animate-slideUp space-y-16">
        {/* Header Module */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/5 pb-16">
          <div className="flex flex-col gap-6 relative">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Player Profile_v{user.id.substring(0, 4)}</p>
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="text-7xl md:text-[7rem] font-black tracking-tighter text-white drop-shadow-2xl leading-[0.8]">
                {user.username}
              </h1>
              <div className="flex items-center gap-4 mt-4">
                <div className="px-4 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black text-primary tracking-widest uppercase">
                  Rank: {user.rating > 2000 ? 'EXPERT' : user.rating > 1500 ? 'SENIOR' : 'INITIATE'}
                </div>
                <div className="text-xs font-medium text-white/20 tracking-widest uppercase italic font-mono">
                  Joined Arena: {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
             <span className="text-[10px] font-black text-white/20 tracking-[0.3em] uppercase">Global Ranking</span>
             <div className="text-6xl font-black text-white tracking-tighter tabular-nums drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                #{Math.floor(user.rating / 50)}
             </div>
          </div>
        </header>

        {/* Tactical Metrics Hub */}
        <div className="grid gap-8 md:grid-cols-4">
          {[
            { label: 'Solved Problems', value: stats.accepted, icon: '⚡', color: 'text-secondary' },
            { label: 'Total Submissions', value: stats.submissions, icon: '📡', color: 'text-primary' },
            { label: 'Battles Entry', value: stats.contests, icon: '⚔️', color: 'text-accent' },
            { label: 'Success Rate', value: `${stats.acceptanceRate}%`, icon: '💠', color: 'text-white' },
          ].map((s) => (
            <div key={s.label} className="group relative flex flex-col gap-4 overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.01] p-10 backdrop-blur-3xl hover:bg-white/[0.03] transition-all duration-500 tactical-corners">
              <span className="text-2xl text-white/20 group-hover:text-white/60 transition-colors">{s.icon}</span>
              <div>
                 <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/20 mb-1">{s.label}</p>
                 <p className={`text-5xl font-black tracking-tighter ${s.color}`}>{s.value}</p>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>

        {/* Telemetry Visualizations */}
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3 rounded-[3rem] border border-white/5 bg-white/[0.01] p-12 shadow-2xl backdrop-blur-3xl relative overflow-hidden flex flex-col justify-between tactical-corners">
             <div className="absolute top-0 right-0 p-12 opacity-[0.02] font-black text-[10rem] pointer-events-none tracking-tighter leading-none select-none">STATS</div>
             <header className="mb-12">
               <h3 className="text-2xl font-black text-white mb-2">Rating History</h3>
               <div className="flex items-center gap-3">
                 <div className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                 <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">ELO PERFORMANCE: ACTIVE</span>
               </div>
             </header>
             <div className="flex flex-col gap-10">
               <div className="flex items-baseline gap-4">
                 <span className="text-7xl font-black tracking-tighter text-white tabular-nums">{user.rating}</span>
                 <span className="text-xs font-black text-white/20 tracking-widest uppercase">CURRENT RATING</span>
               </div>
               <RatingSparkline ratings={ratingHistory} />
             </div>
          </div>

          <div className="lg:col-span-2 rounded-[3rem] border border-white/5 bg-white/[0.01] p-12 shadow-2xl backdrop-blur-3xl flex flex-col gap-12 tactical-corners">
            <header>
               <h3 className="text-2xl font-black text-white mb-2">Competency Atlas</h3>
               <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Difficulty Saturation Breakdown</p>
            </header>
            <div className="flex flex-col gap-10">
              {(['EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
                <div key={d} className="group flex flex-col gap-4">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col gap-1">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${DIFF_COLORS[d]}`}>Tier_{d}</span>
                      <span className="text-3xl font-black text-white tabular-nums">{solvedByDiff[d]}</span>
                    </div>
                    <span className="text-[10px] font-black text-white/10 group-hover:text-white/30 transition-colors">ABS_QUANTUM</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                    <div 
                      className={`h-full transition-all duration-1000 group-hover:brightness-125 ${
                        d === 'EASY' ? 'bg-secondary' : d === 'MEDIUM' ? 'bg-primary' : 'bg-accent'
                      }`}
                      style={{ width: `${Math.min(100, (solvedByDiff[d] / (solved.length || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-auto pt-8 border-t border-white/5">
               <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Aggregated Mastery</span>
                  <span className="text-sm font-black text-white/60 font-mono italic">0x{solved.length.toString(16).toUpperCase()}</span>
               </div>
            </div>
          </div>
        </div>

        {/* Historic Engagement Logs */}
        <div className="rounded-[3rem] border border-white/5 bg-white/[0.01] p-12 backdrop-blur-3xl relative tactical-corners">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div className="space-y-1">
              <h3 className="text-3xl font-black text-white">Match History</h3>
              <p className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">Detailed records of your past battles</p>
            </div>
            <div className="h-px hidden md:block flex-1 mx-12 bg-white/5" />
          </header>
          
          <div className="grid gap-6">
            {matches.length > 0 ? (
              matches.map((m, idx) => (
                <div
                  key={idx}
                  className="group relative grid grid-cols-1 md:grid-cols-4 items-center gap-8 rounded-[2rem] border border-white/5 bg-white/[0.01] p-8 transition-all duration-300 hover:bg-white/[0.04] tactical-corners"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-lg font-black text-white tracking-tight group-hover:text-primary transition-colors">{m.mode}</span>
                    <span className="text-[9px] uppercase font-black tracking-widest text-white/20 font-mono">
                      {m.startsAt ? new Date(m.startsAt).toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '.') : 'INIT_UNKNOWN'}
                    </span>
                  </div>
                  <div className="flex flex-col md:items-center gap-1 border-l md:border-l-0 md:border-x border-white/5 px-4 md:px-0">
                    <span className="text-[9px] font-black text-white/10 uppercase tracking-widest">Placement</span>
                    <span className="text-2xl font-black text-white tabular-nums">#{m.rank ? m.rank.toString().padStart(2, '0') : '—'}</span>
                  </div>
                  <div className="flex flex-col md:items-center gap-1 border-l md:border-l-0 md:border-r border-white/5 px-4 md:px-0">
                    <span className="text-[9px] font-black text-white/10 uppercase tracking-widest">Score</span>
                    <span className="text-2xl font-black text-white tabular-nums">{m.score.toString().padStart(4, '0')}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[9px] font-black text-white/10 uppercase tracking-widest">Rating Change</span>
                    <span
                      className={`text-2xl font-black tabular-nums transition-all ${
                        (m.ratingDelta ?? 0) > 0
                          ? 'text-secondary drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                          : (m.ratingDelta ?? 0) < 0
                            ? 'text-accent drop-shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                            : 'text-white/20'
                      }`}
                    >
                      {m.ratingDelta != null
                        ? `${m.ratingDelta > 0 ? '▲' : '▼'}${Math.abs(m.ratingDelta)}`
                        : '—'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-24 text-center rounded-[2rem] border-dashed border-white/5 border flex flex-col items-center justify-center gap-4 bg-white/[0.01]">
                <div className="h-1 w-1 bg-white/20 rounded-full" />
                <p className="text-sm font-black text-white/10 uppercase tracking-[0.4em] italic">No battle history found for this player.</p>
                <div className="h-1 w-1 bg-white/20 rounded-full" />
              </div>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
