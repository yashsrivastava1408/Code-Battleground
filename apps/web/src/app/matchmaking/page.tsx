'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { Field, SelectField } from '@/components/Field';
import { api } from '@/lib/api';

export default function MatchmakingPage() {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const result = await api<any>('/matchmaking/join', {
        method: 'POST',
        body: JSON.stringify({
          difficulty: form.get('difficulty'),
          topic: form.get('topic') || undefined,
          roomSize: Number(form.get('roomSize')),
        }),
      });

      if (result.status === 'MATCHED') {
        router.push(`/contests/${result.contest.id}`);
        return;
      }

      setStatus(`SEARCHING FOR OPPONENTS... PLAYERS IN QUEUE: ${result.queueSize}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Connection failed. Please try again.');
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="full-width-container min-h-[85vh] flex flex-col items-center justify-center py-20">
        
        <div className="relative w-full max-w-2xl animate-slideUp">
          {/* External Border Frame */}
          <div className="absolute -inset-6 border border-white/5 rounded-[4rem] pointer-events-none" />
          
          <form 
            onSubmit={join} 
            className="relative w-full overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.02] p-12 md:p-16 shadow-2xl backdrop-blur-3xl tactical-corners group"
          >
            {/* Animated Loading Bar */}
            {loading && (
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-[shimmer_2s_infinite] z-20" />
            )}
            
            <div className="relative z-10 flex flex-col gap-12">
              <header className="text-center space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <span className="h-px w-8 bg-primary/30" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Matchmaking_v1.0</p>
                  <span className="h-px w-8 bg-primary/30" />
                </div>
                <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase italic drop-shadow-2xl">
                  Find a Match
                </h1>
                <p className="text-sm font-medium text-white/20 tracking-widest uppercase italic max-w-md mx-auto">
                  Choose your preferred settings to find the best match for your skill level.
                </p>
              </header>

              <div className="grid gap-8">
                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Difficulty Level</label>
                  <SelectField label="" name="difficulty" defaultValue="EASY" className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black uppercase tracking-widest">
                    <option value="EASY">Beginner (Easy)</option>
                    <option value="MEDIUM">Intermediate (Medium)</option>
                    <option value="HARD">Advanced (Hard)</option>
                  </SelectField>
                </div>

                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Preferred Topic (Optional)</label>
                   <Field label="" name="topic" placeholder="e.g. dynamic-programming" className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black tracking-widest uppercase" />
                </div>

                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Players per Match</label>
                   <Field label="" name="roomSize" type="number" min={2} max={50} defaultValue={2} className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black tracking-widest" />
                </div>

                <div className="pt-6">
                  <Button 
                    disabled={loading} 
                    className={`w-full !h-20 !rounded-2xl font-black tracking-[0.4em] uppercase transition-all duration-500 shadow-[0_0_40px_rgba(6,182,212,0.2)] ${loading ? 'opacity-50 scale-95' : 'hover:scale-[1.02] hover:shadow-[0_0_60px_rgba(6,182,212,0.4)] hover:bg-white hover:text-black'}`}
                  >
                    {loading ? 'Finding Match...' : 'Start Matchmaking'}
                  </Button>
                </div>
              </div>

              {status && (
                <div className="mt-4 relative h-64 w-full rounded-[2rem] border border-primary/20 bg-primary/5 overflow-hidden animate-slideUp tactical-corners flex flex-col items-center justify-center gap-6">
                  {/* Radar Circles */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                    <div className="absolute h-32 w-32 rounded-full border border-primary animate-[ping_4s_infinite]" />
                    <div className="absolute h-48 w-48 rounded-full border border-primary/60 animate-[ping_6s_infinite]" />
                    <div className="absolute h-64 w-64 rounded-full border border-primary/30 animate-[ping_8s_infinite]" />
                  </div>
                  
                  {/* Scanning Beam */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-40">
                    <div className="h-[2px] w-[200%] bg-primary shadow-[0_0_20px_var(--primary)] animate-scanning" />
                  </div>

                  <div className="relative z-10 flex flex-col items-center gap-6">
                    <div className="relative h-6 w-6">
                      <div className="absolute inset-0 rounded-full bg-primary animate-ping opacity-60" />
                      <div className="relative h-6 w-6 rounded-full bg-primary shadow-[0_0_20px_var(--primary)]" />
                    </div>
                    
                    <div className="text-center space-y-2">
                       <p className="text-[12px] font-black text-primary tracking-[0.4em] uppercase drop-shadow-[0_0_10px_var(--primary)]">{status}</p>
                       <div className="flex justify-center gap-1">
                          {[...Array(3)].map((_, i) => (
                            <div key={i} className={`h-1 w-4 rounded-full bg-primary/40 animate-pulse`} style={{ animationDelay: `${i * 0.2}s` }} />
                          ))}
                       </div>
                    </div>
                  </div>

                  {/* Decorative corner labels */}
                  <div className="absolute top-4 left-4 text-[8px] font-mono text-primary/40">MATCHING...</div>
                  <div className="absolute bottom-4 right-4 text-[8px] font-mono text-primary/40">READY</div>
                </div>
              )}
            </div>
          </form>
          
          {/* Decorative Footer */}
          <div className="mt-12 flex justify-between items-center px-10 text-[8px] font-black uppercase tracking-[0.5em] text-zinc-500">
            <span>SECURE CONNECTION</span>
            <div className="h-px flex-1 mx-10 bg-white/5" />
            <span>GLOBAL MATCHMAKING</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
