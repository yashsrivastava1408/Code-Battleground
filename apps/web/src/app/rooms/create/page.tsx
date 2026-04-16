'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { Field, SelectField } from '@/components/Field';
import { api } from '@/lib/api';

export default function CreateRoomPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function createRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    const form = new FormData(event.currentTarget);

    try {
      const room = await api<{ code: string }>('/rooms', {
        method: 'POST',
        body: JSON.stringify({
          maxPlayers: Number(form.get('maxPlayers')),
          topic: form.get('topic') || undefined,
          difficulty: form.get('difficulty') || undefined,
          password: form.get('password') || undefined,
        }),
      });
      router.push(`/rooms/${room.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Room creation failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <form 
          onSubmit={createRoom} 
          className="relative w-full max-w-xl animate-slideUp overflow-hidden rounded-[2.5rem] border border-white/10 bg-surface-elevated/40 p-10 shadow-2xl backdrop-blur-2xl"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -left-20 -top-20 h-64 w-64 animate-blob rounded-full bg-amber-500/10 blur-3xl" />
          
          <div className="relative z-10 flex flex-col gap-8">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-500">Private Arena Setup</p>
              <h1 className="text-4xl font-black tracking-tighter text-white">Create Private Room</h1>
            </div>

            <div className="grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Field 
                  label="Player Capacity (Max Players)" 
                  name="maxPlayers" 
                  type="number" 
                  min={2} 
                  max={50} 
                  defaultValue={4} 
                  className="bg-white/5 border-white/10"
                />
                <Field 
                  label="Arena Topic (Optional)" 
                  name="topic" 
                  placeholder="e.g. dynamic-programming" 
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <SelectField label="Problem Difficulty" name="difficulty" defaultValue="EASY" className="bg-white/5 border-white/10">
                  <option value="EASY">Easy - Beginner</option>
                  <option value="MEDIUM">Medium - Intermediate</option>
                  <option value="HARD">Hard - Advanced</option>
                </SelectField>
                <Field 
                  label="Room Password (Optional)" 
                  name="password" 
                  type="password" 
                  placeholder="Set a password for entry" 
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-center text-sm font-bold text-rose-400">
                {error}
              </div>
            ) : null}

            <Button 
              variant="primary" 
              className="!py-4 text-lg font-black tracking-widest uppercase bg-gradient-to-r from-amber-600 to-amber-500 border-none hover:from-amber-500 hover:to-amber-400"
              disabled={loading}
            >
              {loading ? 'Creating Room...' : 'Create Private Room'}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
