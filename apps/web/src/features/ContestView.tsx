import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { ProblemWorkspace } from './ProblemWorkspace';
import { MatchResultOverlay } from '@/components/MatchResultOverlay';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';

interface Contest {
  id: string;
  status: string;
  startsAt: string | null;
  durationSeconds: number;
  mode: string;
  problems: Array<{ problem: any }>;
  participants: Array<{
    user: { id: string; username: string; rating: number };
    score: number;
    penaltySeconds: number;
    rank: number | null;
    ratingDelta?: number;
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

export function ContestView({ contest: initialContest }: { contest: Contest }) {
  const { user } = useAuthStore();
  const [contest, setContest] = useState(initialContest);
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
  const [winner, setWinner] = useState<{ username: string; expiresAt: string } | null>(null);
  const [results, setResults] = useState<any | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const problem = contest.problems[0]?.problem;
  const [tick, setTick] = useState(Date.now());

  const fetchFinalResults = async () => {
    try {
      const finalContest = await api<Contest>(`/contests/${contest.id}`);
      setContest(finalContest);
      const me = finalContest.participants.find(p => p.user.id === user?.id);
      
      const submissions = await api<any[]>(`/submissions/contest/${contest.id}`);
      const myBest = submissions.find(s => s.userId === user?.id && s.verdict === 'ACCEPTED');

      if (me) {
        setResults({
          rank: me.rank,
          score: me.score,
          ratingDelta: me.ratingDelta,
          timeMs: myBest?.runtimeMs || 0,
          memoryKb: myBest?.memoryKb || 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch final results:', err);
    }
  };

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('contest:join', { contestId: contest.id });
    socket.on('leaderboard:updated', setLeaderboard);
    
    socket.on('match:winner-found', (data) => {
       setWinner({ username: data.winner.username, expiresAt: data.expiresAt });
       const newDuration = Math.floor((new Date(data.expiresAt).getTime() - new Date(contest.startsAt!).getTime()) / 1000);
       setContest(prev => ({ ...prev, durationSeconds: newDuration }));
    });

    socket.on('contest:ended', () => {
       void fetchFinalResults();
    });

    const timer = window.setInterval(() => setTick(Date.now()), 1000);

    return () => {
      socket.disconnect();
      window.clearInterval(timer);
    };
  }, [contest.id, user?.id]);

  const remainingSeconds = useMemo(() => {
    if (!contest.startsAt) return contest.durationSeconds;
    const elapsed = Math.floor((tick - new Date(contest.startsAt).getTime()) / 1000);
    return Math.max(0, contest.durationSeconds - elapsed);
  }, [contest.durationSeconds, contest.startsAt, tick]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-text selection:bg-primary/30">
      <AnimatePresence>
        {results && (
          <MatchResultOverlay 
            stats={results} 
            winnerName={winner?.username || leaderboard.find(l => l.rank === 1)?.username || 'A player'} 
          />
        )}
      </AnimatePresence>

      {/* Modern Tactical Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="relative flex flex-col border-r border-white/5 bg-surface backdrop-blur-3xl"
      >
        <div className="flex flex-col h-full overflow-hidden w-[320px]">
          {/* Sidebar Header */}
          <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Live Arena</span>
                <h1 className="text-xl font-black tracking-tighter">Arena_{contest.id.substring(0, 8)}</h1>
              </div>
              <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                 <span className="text-xs">⚔️</span>
              </div>
            </div>

            {/* Countdown Display */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <span className="text-[9px] font-black uppercase tracking-widest text-white/30">Remaining Time</span>
              <div className={`text-4xl font-black tracking-tighter font-mono ${remainingSeconds < 60 ? 'text-primary animate-pulse' : 'text-white'}`}>
                {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Leaderboard Section */}
          <div className="flex-1 px-8 space-y-6 overflow-y-auto custom-scrollbar pb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-black uppercase tracking-widest text-white/30">Live Rankings</h2>
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_var(--primary)]" />
            </div>
            
            <div className="space-y-3">
              {leaderboard.map((entry) => (
                <div 
                  key={entry.userId} 
                  className={`group flex flex-col gap-2 rounded-2xl border p-4 transition-all ${
                    entry.rank === 1 
                      ? 'bg-primary/5 border-primary/20' 
                      : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-black ${entry.rank === 1 ? 'text-primary' : 'text-white/20'}`}>#{entry.rank}</span>
                    <span className="text-[9px] font-bold text-white/20 tracking-widest">{entry.score} PTS</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black truncate">{entry.username}</span>
                    {entry.userId === user?.id && (
                      <span className="text-[8px] font-black uppercase tracking-widest bg-white/10 px-1.5 py-0.5 rounded text-white/50">YOU</span>
                    )}
                  </div>
                  <div className="h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (entry.score / 1000) * 100)}%` }}
                      className={`h-full ${entry.rank === 1 ? 'bg-primary shadow-[0_0_10px_var(--primary)]' : 'bg-white/20'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Workspace Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative">
        {/* Resize/Toggle Control */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-50 h-16 w-4 bg-surface-elevated border-y border-r border-white/5 flex items-center justify-center hover:bg-white/5 transition-colors group rounded-r-lg"
        >
          <div className={`h-4 w-1 rounded-full bg-white/20 transition-all ${isSidebarOpen ? 'group-hover:bg-primary' : 'bg-primary'}`} />
        </button>

        {/* Global Match Notification (Winner Found) */}
        {winner && !results && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 z-[60]">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-6 py-3 rounded-full bg-primary text-black font-black uppercase tracking-[0.2em] text-[10px] shadow-[0_0_40px_rgba(245,158,11,0.4)] flex items-center gap-3"
            >
              <span>🏆</span>
              {winner.username} goal achieved! match closing in {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}
            </motion.div>
          </div>
        )}

        {/* Problem & Editor Canvas */}
        <div className="flex-1 min-h-0">
          {problem ? (
            <ProblemWorkspace problem={problem} contestId={contest.id} />
          ) : (
            <div className="h-full flex items-center justify-center bg-surface-elevated">
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="h-12 w-12 rounded-xl border-2 border-primary/20 flex items-center justify-center">
                  <span className="text-xl">📡</span>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Awaiting Substrate Transmission</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
