'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { ProblemWorkspace } from './ProblemWorkspace';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';

interface Contest {
  id: string;
  status: string;
  startsAt: string | null;
  durationSeconds: number;
  problems: Array<{ problem: any }>;
  participants: Array<{
    user: { id: string; username: string; rating: number };
    score: number;
    penaltySeconds: number;
    rank: number | null;
  }>;
}

interface LeaderboardEntry {
  userId: string;
  username: string;
  rating: number;
  score: number;
  penaltySeconds: number;
  rank: number;
}

export function ContestView({ contest }: { contest: Contest }) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(
    contest.participants.map((participant, index) => ({
      userId: participant.user.id,
      username: participant.user.username,
      rating: participant.user.rating,
      score: participant.score,
      penaltySeconds: participant.penaltySeconds,
      rank: participant.rank ?? index + 1,
    })),
  );
  const problem = contest.problems[0]?.problem;
  const [tick, setTick] = useState(Date.now());

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('contest:join', { contestId: contest.id });
    socket.on('leaderboard:updated', setLeaderboard);

    const timer = window.setInterval(() => setTick(Date.now()), 1000);

    return () => {
      socket.disconnect();
      window.clearInterval(timer);
    };
  }, [contest.id]);

  const remainingSeconds = useMemo(() => {
    if (!contest.startsAt) return contest.durationSeconds;
    const elapsed = Math.floor((tick - new Date(contest.startsAt).getTime()) / 1000);
    return Math.max(0, contest.durationSeconds - elapsed);
  }, [contest.durationSeconds, contest.startsAt, tick]);

  return (
    <div className="flex flex-col gap-8 animate-slideUp">
      {/* Tactical Header */}
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-surface-elevated/40 p-8 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">Live Engagement</p>
            <div className="flex items-center gap-4">
               <h1 className="text-4xl font-black tracking-tighter text-text leading-none">{contest.id}</h1>
               <div className="flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-[10px] font-black text-rose-500 border border-rose-500/30">
                  <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
                  LIVE_SYNC
               </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-black uppercase opacity-50 tracking-widest">Time Remaining</span>
               <p className={`text-4xl font-black tracking-tighter font-mono ${remainingSeconds < 60 ? 'text-rose-500 animate-pulse' : 'text-text'}`}>
                 {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}
               </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Battle Grid */}
      <div className="grid gap-8 lg:grid-cols-4">
        {/* Ranked Leaderboard Sidebar */}
        <section className="lg:col-span-1 flex flex-col gap-6">
           <div className="rounded-[2rem] border border-white/5 bg-surface/30 p-8 backdrop-blur-xl h-full">
              <h2 className="mb-6 text-xs font-black uppercase tracking-widest text-text-muted">Live Rankings</h2>
              <div className="flex flex-col gap-3">
                {leaderboard.map((entry) => (
                  <div 
                    key={entry.userId} 
                    className={`group flex flex-col gap-2 rounded-2xl border p-4 transition-all ${
                      entry.rank === 1 
                        ? 'bg-primary/10 border-primary/30 shadow-[0_0_20px_rgba(168,85,247,0.1)]' 
                        : 'bg-white/2 border-white/5 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                       <span className={`text-xs font-black ${entry.rank === 1 ? 'text-primary' : 'text-text-muted'}`}>#{entry.rank}</span>
                       <span className="text-[10px] font-bold text-text-muted opacity-50">{entry.score} PTS</span>
                    </div>
                    <span className="font-black text-sm truncate">{entry.username}</span>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                       <div 
                        className={`h-full transition-all duration-500 ${entry.rank === 1 ? 'bg-primary' : 'bg-white/20'}`}
                        style={{ width: `${Math.min(100, (entry.score / 1000) * 100)}%` }} // Assuming max score 1000 for visuals
                       />
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </section>

        {/* Tactical Workspace */}
        <section className="lg:col-span-3">
           {problem ? (
             <div className="rounded-[2.5rem] overflow-hidden border border-white/10 shadow-3xl">
               <ProblemWorkspace problem={problem} contestId={contest.id} />
             </div>
           ) : (
             <div className="flex h-64 items-center justify-center rounded-[2.5rem] border border-dashed border-white/10">
                <p className="text-text-muted italic">Awaiting problem transmission...</p>
             </div>
           )}
        </section>
      </div>
    </div>
  );
}
