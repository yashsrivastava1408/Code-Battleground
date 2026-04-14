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

      setStatus(`SEARCHING_SUBSTRATE... QUEUE_SIZE: ${result.queueSize}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Uplink failure.');
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="full-width-container min-h-[85vh] flex flex-col items-center justify-center py-20">
        
        <div className="relative w-full max-w-2xl animate-slideUp">
          {/* External Tactical Frame */}
          <div className="absolute -inset-6 border border-white/5 rounded-[4rem] pointer-events-none" />
          
          <form 
            onSubmit={join} 
            className="relative w-full overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.02] p-12 md:p-16 shadow-2xl backdrop-blur-3xl tactical-corners group"
          >
            {/* Animated Loading Ray */}
            {loading && (
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-[shimmer_2s_infinite] z-20" />
            )}
            
            <div className="relative z-10 flex flex-col gap-12">
              <header className="text-center space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <span className="h-px w-8 bg-primary/30" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Deployment Module_v4.0</p>
                  <span className="h-px w-8 bg-primary/30" />
                </div>
                <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase italic drop-shadow-2xl">
                  Arena Uplink
                </h1>
                <p className="text-sm font-medium text-white/20 tracking-widest uppercase italic max-w-md mx-auto">
                  Configure combat parameters for optimal matchmaking synchronization.
                </p>
              </header>

              <div className="grid gap-8">
                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Target Severity</label>
                  <SelectField label="" name="difficulty" defaultValue="EASY" className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black uppercase tracking-widest">
                    <option value="EASY">LEVEL_01: INITIATE (EASY)</option>
                    <option value="MEDIUM">LEVEL_02: VETERAN (MEDIUM)</option>
                    <option value="HARD">LEVEL_03: ELITE (HARD)</option>
                  </SelectField>
                </div>

                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Circuit Filter (Optional)</label>
                   <Field label="" name="topic" placeholder="e.g. ARRAY_SUBSTRATE" className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black tracking-widest uppercase" />
                </div>

                <div className={`space-y-2 ${loading ? 'opacity-30 pointer-events-none' : ''} transition-all duration-500`}>
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Node Capacity</label>
                   <Field label="" name="roomSize" type="number" min={2} max={50} defaultValue={2} className="!h-16 bg-white/[0.03] border-white/10 text-xs font-black tracking-widest" />
                </div>

                <div className="pt-6">
                  <Button 
                    disabled={loading} 
                    className={`w-full !h-20 !rounded-2xl font-black tracking-[0.4em] uppercase transition-all duration-500 shadow-[0_0_40px_rgba(6,182,212,0.2)] ${loading ? 'opacity-50 scale-95' : 'hover:scale-[1.02] hover:shadow-[0_0_60px_rgba(6,182,212,0.4)] hover:bg-white hover:text-black'}`}
                  >
                    {loading ? 'Initializing Array...' : 'Initiate Matchmaking'}
                  </Button>
                </div>
              </div>

              {status && (
                <div className="mt-4 rounded-[2rem] border border-primary/20 bg-primary/5 p-8 text-center animate-slideUp tactical-corners">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative h-4 w-4">
                      <div className="absolute inset-0 rounded-full bg-primary animate-ping opacity-40" />
                      <div className="relative h-4 w-4 rounded-full bg-primary shadow-[0_0_15px_var(--primary)]" />
                    </div>
                    <p className="text-[10px] font-black text-primary tracking-[0.3em] uppercase">{status}</p>
                  </div>
                </div>
              )}
            </div>
          </form>
          
          {/* Decorative Technical Overlay */}
          <div className="mt-12 flex justify-between items-center px-10 text-[8px] font-black uppercase tracking-[0.5em] text-white/10">
            <span>Auth: RSA-4096</span>
            <div className="h-px flex-1 mx-10 bg-white/5" />
            <span>Region: SYNC_READY</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
