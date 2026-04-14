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
      <form onSubmit={createRoom} className="mx-auto grid max-w-xl gap-4 rounded border border-line bg-white p-6">
        <h1 className="text-3xl font-black">Create Private Room</h1>
        <Field label="Max Players" name="maxPlayers" type="number" min={2} max={50} defaultValue={4} />
        <Field label="Topic" name="topic" placeholder="arrays" />
        <SelectField label="Difficulty" name="difficulty" defaultValue="EASY">
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </SelectField>
        <Field label="Password" name="password" type="password" placeholder="Optional" />
        {error ? <p className="text-sm font-semibold text-signal">{error}</p> : null}
        <Button disabled={loading}>{loading ? 'Creating...' : 'Create Room'}</Button>
      </form>
    </AppShell>
  );
}
