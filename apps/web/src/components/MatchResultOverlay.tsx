'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { useRouter } from 'next/navigation';

interface MatchResultOverlayProps {
  stats: {
    rank: number;
    score: number;
    ratingDelta?: number;
    timeMs?: number;
    memoryKb?: number;
  };
  winnerName: string;
}

export function MatchResultOverlay({ stats, winnerName }: MatchResultOverlayProps) {
  const router = useRouter();
  const isWinner = stats.rank === 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-background/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-[3.5rem] border border-white/10 bg-black/60 p-12 shadow-[0_0_120px_rgba(0,0,0,0.5)] tactical-corners"
        >
          {/* Ambient Glows */}
          <div className={`absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[100px] opacity-20 ${isWinner ? 'bg-primary' : 'bg-rose-500'}`} />
          <div className={`absolute -left-20 -bottom-20 h-64 w-64 rounded-full blur-[100px] opacity-10 ${isWinner ? 'bg-secondary' : 'bg-rose-900'}`} />

          <div className="relative z-10 flex flex-col items-center text-center gap-12">
            <header className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <span className="h-px w-12 bg-white/10" />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/30">Match Summary</p>
                <span className="h-px w-12 bg-white/10" />
              </div>
              <h2 className={`text-6xl font-black tracking-tighter uppercase italic leading-none ${isWinner ? 'text-primary' : 'text-white'}`}>
                {isWinner ? 'Goal Achieved' : 'Match Completed'}
              </h2>
              <p className="text-sm font-bold text-white/40 uppercase tracking-widest">{winnerName} has secured the victory</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
               {/* Rank Card */}
               <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-white/[0.03] border border-white/5 gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/20">Your Rank</span>
                  <div className={`text-6xl font-black ${isWinner ? 'text-primary' : 'text-white'}`}>#{stats.rank}</div>
                  {stats.ratingDelta !== undefined && (
                    <div className={`text-xs font-black px-3 py-1 rounded-full ${stats.ratingDelta >= 0 ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>
                       {stats.ratingDelta >= 0 ? '+' : ''}{stats.ratingDelta} ELO
                    </div>
                  )}
               </div>

               {/* Performance Card */}
               <div className="flex flex-col items-start justify-center p-8 rounded-3xl bg-white/[0.03] border border-white/5 gap-6">
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/20">Final Score</span>
                    <span className="text-2xl font-black">{stats.score} <span className="text-sm text-white/20">PTS</span></span>
                  </div>
                  <div className="flex w-full justify-between items-center h-px bg-white/5" />
                  <div className="flex w-full justify-between items-center text-[10px] font-black uppercase tracking-widest">
                     <div className="flex flex-col items-start gap-1">
                        <span className="text-white/20">Execution</span>
                        <span>{stats.timeMs ? `${stats.timeMs}ms` : '---'}</span>
                     </div>
                     <div className="flex flex-col items-end gap-1">
                        <span className="text-white/20">Resource</span>
                        <span>{stats.memoryKb ? `${(stats.memoryKb / 1024).toFixed(1)}MB` : '---'}</span>
                     </div>
                  </div>
               </div>
            </div>

            <div className="flex flex-col w-full gap-4 pt-6">
               <Button 
                onClick={() => router.push('/dashboard')}
                className="!h-20 !rounded-[1.5rem] bg-white text-black font-black uppercase tracking-[0.3em] text-xs hover:bg-white/90 shadow-[0_0_50px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.02]"
               >
                 Go to Dashboard
               </Button>
               <button 
                onClick={() => window.location.reload()}
                className="py-4 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-white/60 transition-colors"
               >
                 Return to Arena
               </button>
            </div>
          </div>

          {/* Decorative Corner Glyph */}
          <div className="absolute top-8 left-8 text-[10px] font-mono text-white/10 opacity-50">SUMMARY_SYNC_V1.0</div>
          <div className="absolute bottom-12 right-12 text-6xl opacity-10 grayscale">{isWinner ? '🏆' : '🏁'}</div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
