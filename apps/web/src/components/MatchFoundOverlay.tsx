'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';

interface MatchFoundOverlayProps {
  contestId: string;
  onAccept: () => void;
  onDecline: () => void;
}

export function MatchFoundOverlay({ contestId, onAccept, onDecline }: MatchFoundOverlayProps) {
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-xl overflow-hidden rounded-[3rem] border border-primary/30 bg-black/80 p-12 shadow-[0_0_100px_rgba(6,182,212,0.3)] tactical-corners"
        >
          {/* Animated Background Pulse */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-1 bg-primary animate-scanning" />
          
          <div className="relative z-10 flex flex-col items-center text-center gap-10">
            <header className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Match notification</p>
                <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
              </div>
              <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic leading-none">
                Match <br /> Found!
              </h2>
            </header>

            <div className="group relative h-32 w-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-primary/20 animate-[ping_4s_infinite]" />
              <div className="absolute inset-4 rounded-full border border-primary/40 animate-[ping_6s_infinite]" />
              <div className="h-16 w-16 rounded-2xl border-2 border-primary flex items-center justify-center animate-pulseGlow">
                <span className="text-2xl">⚔️</span>
              </div>
            </div>

            <p className="text-sm font-medium text-white/40 max-w-[320px] leading-relaxed uppercase tracking-widest italic">
              A competition is about to begin. You have been assigned to Arena_{contestId.substring(0, 8)}.
            </p>

            <div className="flex flex-col w-full gap-4 pt-6">
              <Button 
                onClick={onAccept}
                className="!h-20 !rounded-2xl font-black uppercase tracking-[0.4em] text-xs bg-primary text-black hover:shadow-[0_0_40px_var(--primary)] transition-all hover:scale-[1.02]"
              >
                Join Battle
              </Button>
              <button 
                onClick={onDecline}
                className="py-4 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-white/60 transition-colors italic"
              >
                No thanks, decline.
              </button>
            </div>
          </div>

          {/* Decorative Corner Metadata */}
          <div className="absolute bottom-6 left-10 text-[8px] font-mono text-white/10 uppercase tracking-widest">
            STATUS: READY
          </div>
          <div className="absolute bottom-6 right-10 text-[8px] font-mono text-white/10 uppercase tracking-widest">
            CONNECTED
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
