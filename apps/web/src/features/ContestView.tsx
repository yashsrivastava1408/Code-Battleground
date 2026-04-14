'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { ProblemWorkspace } from './ProblemWorkspace';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';

interface Contest {
  id: string;
  status: string;
  startsAt: string | null;
  durationSeconds: number;
  problems: Array<{ problem: any }>;
  participants: Array<{
    user: { id: string; username: string; rating: number };
    score: number;
    penaltySeconds: number;
    rank: number | null;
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

export function ContestView({ contest }: { contest: Contest }) {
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
  const problem = contest.problems[0]?.problem;
  const [tick, setTick] = useState(Date.now());

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socket.emit('contest:join', { contestId: contest.id });
    socket.on('leaderboard:updated', setLeaderboard);

    const timer = window.setInterval(() => setTick(Date.now()), 1000);

    return () => {
      socket.disconnect();
      window.clearInterval(timer);
    };
  }, [contest.id]);

  const remainingSeconds = useMemo(() => {
    if (!contest.startsAt) return contest.durationSeconds;
    const elapsed = Math.floor((tick - new Date(contest.startsAt).getTime()) / 1000);
    return Math.max(0, contest.durationSeconds - elapsed);
  }, [contest.durationSeconds, contest.startsAt, tick]);

  return (
    <div className="grid gap-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-white p-4">
        <div>
          <p className="text-sm font-black text-mint">Contest</p>
          <h1 className="text-2xl font-black">{contest.id}</h1>
        </div>
        <div className="text-right">
          <p className="text-sm font-black text-steel">Time Left</p>
          <p className="text-2xl font-black">{Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}</p>
        </div>
      </section>
      <section className="grid gap-4 rounded border border-line bg-white p-4">
        <h2 className="text-2xl font-black">Leaderboard</h2>
        <div className="grid gap-2">
          {leaderboard.map((entry) => (
            <div key={entry.userId} className="grid grid-cols-[50px_1fr_90px_90px] gap-3 rounded border border-line p-3 text-sm">
              <span className="font-black">#{entry.rank}</span>
              <span className="font-bold">{entry.username}</span>
              <span>{entry.score} pts</span>
              <span>{entry.penaltySeconds}s</span>
            </div>
          ))}
        </div>
      </section>
      {problem ? <ProblemWorkspace problem={problem} contestId={contest.id} /> : null}
    </div>
  );
}
