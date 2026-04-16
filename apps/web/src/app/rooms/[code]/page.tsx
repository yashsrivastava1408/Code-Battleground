'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { useToast } from '@/components/Toast';

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [room, setRoom] = useState<any>(null);
  const [status, setStatus] = useState('');
  const [password, setPassword] = useState('');
  const [joining, setJoining] = useState(false);

  async function loadRoom() {
    try {
      setRoom(await api(`/rooms/${params.code}`));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Room load failed.');
    }
  }

  async function joinRoom() {
    try {
      setJoining(true);
      setStatus('');
      const joinedRoom = await api<any>(`/rooms/${params.code}/join`, { 
        method: 'POST', 
        body: JSON.stringify({ password: password || undefined }) 
      });
      setRoom(joinedRoom);
      toast('You have successfully joined the room.', 'success');
      setPassword('');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not join room.');
      toast(error instanceof Error ? error.message : 'Join failed.', 'error');
    } finally {
      setJoining(false);
    }
  }

  function copyLink() {
    const url = window.location.href;
    void navigator.clipboard.writeText(url);
    toast('Room link copied to clipboard.', 'success');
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
      <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12 animate-slideUp">
        {/* Room Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">Private Arena</p>
             <div className="flex items-center gap-4">
                <h1 className="text-6xl font-black tracking-tighter text-white leading-none">{params.code}</h1>
                <div className="flex flex-col gap-2">
                  <div className="rounded-full bg-primary/20 px-3 py-1 text-[10px] font-black text-primary border border-primary/30 w-fit">PRIVATE</div>
                  <button 
                    onClick={copyLink}
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-primary transition-all group"
                  >
                    <span className="h-4 w-4 rounded bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:border-primary/30">
                      🔗
                    </span>
                    Copy Room Link
                  </button>
                </div>
             </div>
          </div>
          <div className="flex items-center gap-6 text-sm font-bold text-white/40">
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-black uppercase opacity-50 tracking-widest">Status</span>
               <span className="text-white uppercase">{room?.status || 'PREPARING'}</span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-black uppercase opacity-50 tracking-widest">Players</span>
               <span className="text-white">{room?.members.length || 0} / {room?.maxPlayers || 0} JOINED</span>
            </div>
          </div>
        </div>

        {/* Room Details */}
        {room && (
          <div className="grid gap-6 md:grid-cols-3">
             <div className="md:col-span-2 flex flex-col gap-6">
                <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8 shadow-2xl backdrop-blur-xl">
                   <h3 className="mb-6 text-xs font-black uppercase tracking-widest text-white/30">Joined Players</h3>
                   <div className="grid gap-3">
                     {room.members.map((member: any) => (
                       <div key={member.userId} className="group relative flex items-center justify-between rounded-2xl border border-white/5 bg-white/2 p-4 transition-all hover:bg-white/5">
                         <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 border border-white/10 flex items-center justify-center text-lg shadow-lg">
                               👤
                            </div>
                            <div className="flex flex-col">
                               <span className="font-black text-white group-hover:text-primary transition-colors">{member.user.username}</span>
                               <span className="text-[10px] font-bold text-white/10">Rating: {member.user.rating}</span>
                            </div>
                         </div>
                         <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            <span className="text-[10px] font-black uppercase text-emerald-500">Ready</span>
                         </div>
                       </div>
                     ))}
                     {/* Vacant Slots */}
                     {Array.from({ length: Math.max(0, room.maxPlayers - room.members.length) }).map((_, i) => (
                       <div key={`vacant-${i}`} className="flex items-center justify-between rounded-2xl border border-dashed border-white/5 p-4 opacity-30">
                          <span className="text-xs font-bold text-white/20 italic">Waiting for more players...</span>
                          <div className="h-2 w-2 rounded-full bg-white/20" />
                       </div>
                     ))}
                   </div>
                </div>
             </div>

             <div className="flex flex-col gap-6">
                <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8 shadow-2xl backdrop-blur-xl">
                   <h3 className="mb-4 text-xs font-black uppercase tracking-widest text-white/30">Match Settings</h3>
                   <div className="flex flex-col gap-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase opacity-40">Difficulty</span>
                        <span className={`text-sm font-black ${
                           room.difficulty === 'EASY' ? 'text-emerald-400' : 
                           room.difficulty === 'MEDIUM' ? 'text-amber-400' : 'text-rose-400'
                        }`}>{room.difficulty || 'UNSET'}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase opacity-40">Topic</span>
                        <span className="text-sm font-black text-white">{room.topic || 'ALL TOPICS'}</span>
                      </div>
                   </div>
                </div>

                 <div className="flex flex-col gap-3">
                   {room && !room.members.some((m: any) => m.userId === user?.id) && (
                     <>
                       {room.hasPassword && (
                         <div className="mb-2 animate-fadeIn">
                            <Field 
                              label="Password Required" 
                              type="password" 
                              placeholder="Enter Room Password" 
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                         </div>
                       )}
                       <Button 
                        variant="secondary" 
                        className="w-full !py-4 font-black uppercase tracking-widest text-sm"
                        onClick={joinRoom}
                        disabled={joining}
                       >
                         {joining ? 'Joining...' : 'Join Arena'}
                       </Button>
                     </>
                   )}

                   {room && room.members.some((m: any) => m.userId === user?.id) && (
                     <Button 
                      variant="primary" 
                      className="w-full !py-6 font-black uppercase tracking-[0.2em] text-lg shadow-[0_0_30px_rgba(168,85,247,0.3)]"
                      onClick={startRoom}
                      disabled={room.hostUserId !== user?.id || room.members.length < 2}
                     >
                       {room.hostUserId === user?.id ? 'Start Match' : 'Waiting for Host...'}
                     </Button>
                   )}
                </div>

                {status ? (
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-center text-xs font-bold text-rose-400">
                    {status}
                  </div>
                ) : null}
             </div>
          </div>
        )}

        {!room && !status && (
           <div className="flex h-64 items-center justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-2 border-primary border-t-transparent" />
           </div>
        )}
      </section>
    </AppShell>
  );
}
