'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { Skeleton, TableSkeleton } from '@/components/Skeleton';
import { api } from '@/lib/api';

interface UserProfile {
  id: string;
  username: string;
  rating: number;
  avatarUrl: string | null;
  createdAt: string;
}

interface Stats {
  accepted: number;
  submissions: number;
  contests: number;
  acceptanceRate: number;
}

interface MatchEntry {
  contestId: string;
  mode: string;
  status: string;
  startsAt: string | null;
  score: number;
  penaltySeconds: number;
  rank: number | null;
  ratingDelta: number | null;
}

interface SolvedProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
}

const DIFF_COLORS: Record<string, string> = {
  EASY: 'text-emerald-600',
  MEDIUM: 'text-amber-600',
  HARD: 'text-rose-600',
};

function RatingSparkline({ ratings }: { ratings: number[] }) {
  if (ratings.length < 2) return null;

  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  const range = max - min || 1;
  const height = 60;
  const width = 260;
  const step = width / (ratings.length - 1);

  const points = ratings
    .map((r, i) => `${i * step},${height - ((r - min) / range) * (height - 8) - 4}`)
    .join(' ');

  return (
    <div className="rounded border border-line bg-white p-4">
      <p className="mb-2 text-xs font-black uppercase text-mint">Rating History</p>
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke="#1aa179"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* Endpoint dot */}
        {ratings.length > 0 && (
          <circle
            cx={(ratings.length - 1) * step}
            cy={height - ((ratings[ratings.length - 1]! - min) / range) * (height - 8) - 4}
            r="4"
            fill="#1aa179"
          />
        )}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-steel">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [matches, setMatches] = useState<MatchEntry[]>([]);
  const [solved, setSolved] = useState<SolvedProblem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [u, s, m, sol] = await Promise.all([
          api<UserProfile>(`/users/${params.id}`),
          api<Stats>(`/users/${params.id}/stats`),
          api<{ items: MatchEntry[]; total: number }>(`/users/${params.id}/matches?take=20`),
          api<SolvedProblem[]>(`/users/${params.id}/solved`),
        ]);
        setUser(u);
        setStats(s);
        setMatches(m.items);
        setSolved(sol);
      } catch {
        // User not found
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.id]);

  if (loading) {
    return (
      <AppShell>
        <section className="grid gap-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <TableSkeleton rows={5} />
        </section>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell>
        <p className="text-steel">User not found.</p>
      </AppShell>
    );
  }

  // Build rating deltas for sparkline
  let ratingHistory = [user.rating];
  if (matches.length > 0) {
    // Reconstruct from most recent backwards
    const reversed = [...matches].reverse();
    let current = user.rating;
    const history = [current];
    for (const m of reversed) {
      if (m.ratingDelta != null) {
        current -= m.ratingDelta;
        history.unshift(current);
      }
    }
    ratingHistory = history;
  }

  // Solved by difficulty
  const solvedByDiff = { EASY: 0, MEDIUM: 0, HARD: 0 };
  for (const p of solved) {
    if (p.difficulty in solvedByDiff) {
      solvedByDiff[p.difficulty as keyof typeof solvedByDiff]++;
    }
  }

  return (
    <AppShell>
      <section className="grid gap-6">
        {/* Header */}
        <div>
          <p className="font-bold text-mint">Profile</p>
          <h1 className="text-4xl font-black">{user.username}</h1>
          <p className="text-steel">
            Rating <span className="font-black text-ink">{user.rating}</span> · Joined{' '}
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Stats cards */}
        {stats && (
          <div className="grid gap-4 md:grid-cols-4">
            {([
              ['Accepted', stats.accepted],
              ['Submissions', stats.submissions],
              ['Contests', stats.contests],
              ['Acceptance', `${stats.acceptanceRate}%`],
            ] as const).map(([label, value]) => (
              <div key={label} className="rounded border border-line bg-white p-5">
                <p className="text-sm font-black text-mint">{label}</p>
                <p className="mt-2 text-3xl font-black">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Rating graph + Solved by difficulty */}
        <div className="grid gap-4 md:grid-cols-2">
          <RatingSparkline ratings={ratingHistory} />

          <div className="rounded border border-line bg-white p-4">
            <p className="mb-3 text-xs font-black uppercase text-mint">
              Solved Problems ({solved.length})
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(['EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
                <div key={d} className="text-center">
                  <p className={`text-2xl font-black ${DIFF_COLORS[d]}`}>{solvedByDiff[d]}</p>
                  <p className="text-xs font-semibold text-steel">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Match history */}
        {matches.length > 0 && (
          <div className="rounded border border-line bg-white p-4">
            <p className="mb-3 text-xs font-black uppercase text-mint">Recent Matches</p>
            <div className="grid gap-2">
              {matches.map((m) => (
                <div
                  key={m.contestId}
                  className="grid grid-cols-[1fr_80px_80px_80px] items-center gap-3 rounded border border-line p-3 text-sm"
                >
                  <div>
                    <span className="font-bold">{m.mode}</span>
                    <span className="ml-2 text-xs text-steel">
                      {m.startsAt ? new Date(m.startsAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <span className="text-center font-semibold">
                    #{m.rank ?? '—'}
                  </span>
                  <span className="text-center">{m.score} pts</span>
                  <span
                    className={`text-center font-bold ${
                      (m.ratingDelta ?? 0) > 0
                        ? 'text-emerald-600'
                        : (m.ratingDelta ?? 0) < 0
                          ? 'text-rose-600'
                          : 'text-steel'
                    }`}
                  >
                    {m.ratingDelta != null
                      ? `${m.ratingDelta > 0 ? '+' : ''}${m.ratingDelta}`
                      : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
}
