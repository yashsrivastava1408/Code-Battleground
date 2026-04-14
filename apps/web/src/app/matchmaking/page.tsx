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

      setStatus(`Searching... Arraying opponents. Queue: ${result.queueSize}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Matchmaking failed.');
      setLoading(false);
    }
  }

  return (
    <AppShell>
      {/* Background Aurora overlay just for the Matchmaking view */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-50">
        <div className="absolute top-[10%] left-[20%] w-[50%] h-[40%] bg-primary/30 rounded-full blur-[150px] mix-blend-screen animate-blob"></div>
        <div className="absolute bottom-[20%] right-[20%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[150px] mix-blend-screen animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full min-h-[70vh] flex flex-col items-center justify-center -mt-8">
        
        <form onSubmit={join} className="w-full max-w-lg overflow-hidden rounded-[2.5rem] border border-white/10 bg-surface/30 backdrop-blur-3xl shadow-[0_0_80px_rgba(168,85,247,0.15)] animate-slideUp relative group">
          
          {/* Animated Scanning Beam for aesthetics */}
          {loading && (
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-[shimmer_2s_infinite]"></div>
          )}
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>

          <div className="p-10 md:p-12">
            <div className="text-center mb-10">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/5 border border-white/10 shadow-inner mb-6 relative">
                 <div className={`absolute inset-0 rounded-full border-t-2 border-primary ${loading ? 'animate-spin' : ''}`}></div>
                 <span className="text-2xl">⚡️</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">Enter The Arena</h1>
              <p className="mt-3 text-text-muted font-medium">Configure your battle parameters to find the perfect opponent.</p>
            </div>

            <div className="space-y-6">
              <div className={loading ? 'opacity-50 pointer-events-none transition-opacity' : ''}>
                <SelectField label="" name="difficulty" defaultValue="EASY" className="w-full rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-base font-semibold text-white outline-none transition-all focus:border-primary/50 focus:bg-black/60 focus:ring-2 focus:ring-primary/20 appearance-none">
                  <option value="EASY">Difficulty: Easy</option>
                  <option value="MEDIUM">Difficulty: Medium</option>
                  <option value="HARD">Difficulty: Hard</option>
                </SelectField>
              </div>

              <div className={loading ? 'opacity-50 pointer-events-none transition-opacity' : ''}>
                <Field label="" name="topic" placeholder="Target Topic (e.g. arrays)" className="w-full rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-base text-white placeholder-text-muted outline-none transition-all focus:border-primary/50 focus:bg-black/60 focus:ring-2 focus:ring-primary/20" />
              </div>

              <div className={loading ? 'opacity-50 pointer-events-none transition-opacity' : ''}>
                <Field label="" name="roomSize" type="number" min={2} max={50} defaultValue={2} className="w-full rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-base text-white placeholder-text-muted outline-none transition-all focus:border-primary/50 focus:bg-black/60 focus:ring-2 focus:ring-primary/20" />
              </div>

              <div className="pt-4 max-w-sm mx-auto">
                <Button 
                  disabled={loading} 
                  className={`w-full !rounded-full !h-14 font-black tracking-widest uppercase transition-all duration-300 ${loading ? 'opacity-80 scale-95 shadow-[0_0_40px_rgba(168,85,247,0.4)]' : 'hover:scale-105'}`}
                >
                  {loading ? 'Searching Server...' : 'Join Queue'}
                </Button>
              </div>
            </div>

            {status && (
              <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/10 p-5 text-center animate-slideUp">
                <span className="relative flex h-3 w-3 mx-auto mb-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                </span>
                <p className="font-bold text-primary tracking-wide">{status}</p>
              </div>
            )}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
