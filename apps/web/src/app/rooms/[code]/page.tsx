'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { api } from '@/lib/api';

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<any>(null);
  const [status, setStatus] = useState('');

  async function loadRoom() {
    try {
      setRoom(await api(`/rooms/${params.code}`));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Room load failed.');
    }
  }

  async function joinRoom() {
    try {
      setRoom(await api(`/rooms/${params.code}/join`, { method: 'POST', body: JSON.stringify({}) }));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not join room.');
    }
  }

  async function startRoom() {
    try {
      const nextRoom = await api<any>(`/rooms/${params.code}/start`, { method: 'POST', body: JSON.stringify({}) });
      router.push(`/contests/${nextRoom.contestId}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not start room.');
    }
  }

  useEffect(() => {
    void loadRoom();
  }, [params.code]);

  return (
    <AppShell>
      <section className="mx-auto grid max-w-2xl gap-5 rounded border border-line bg-white p-6">
        <div>
          <p className="text-sm font-black text-mint">Private Room</p>
          <h1 className="text-4xl font-black">{params.code}</h1>
        </div>
        {room ? (
          <>
            <p className="font-semibold text-steel">
              {room.members.length} / {room.maxPlayers} players - {room.status}
            </p>
            <div className="grid gap-2">
              {room.members.map((member: any) => (
                <div key={member.userId} className="rounded border border-line p-3 font-bold">
                  {member.user.username} - {member.user.rating}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={joinRoom}>Join Room</Button>
              <Button className="bg-mint" onClick={startRoom}>Start Contest</Button>
            </div>
          </>
        ) : (
          <p className="text-steel">Loading room...</p>
        )}
        {status ? <p className="font-semibold text-signal">{status}</p> : null}
      </section>
    </AppShell>
  );
}
