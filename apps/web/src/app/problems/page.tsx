'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/Button';
import { SelectField, Field } from '@/components/Field';
import { CardSkeleton } from '@/components/Skeleton';
import { api } from '@/lib/api';

interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
  topicTags: string[];
}

const TOPICS = [
  'arrays', 'strings', 'hash-map', 'sorting', 'binary-search',
  'two-pointers', 'stack', 'queue', 'recursion', 'dynamic-programming',
  'graphs', 'trees', 'linked-list', 'greedy', 'math',
];

const PAGE_SIZE = 30;

const DIFF_COLORS: Record<string, string> = {
  EASY: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  MEDIUM: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  HARD: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (difficulty) params.set('difficulty', difficulty);
      if (topic) params.set('topic', topic);
      if (search) params.set('search', search);
      params.set('skip', String(page * PAGE_SIZE));
      params.set('take', String(PAGE_SIZE));

      const result = await api<{ items: Problem[]; total: number }>(
        `/problems?${params.toString()}`,
      );
      setProblems(result.items);
      setTotal(result.total);
    } catch {
      setProblems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [difficulty, topic, search, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function resetFilters() {
    setDifficulty('');
    setTopic('');
    setSearch('');
    setPage(0);
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <AppShell>
      {/* Background Aurora overlay just for this section */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[-20%] left-[10%] w-[50%] h-[40%] bg-primary/20 rounded-full blur-[150px] mix-blend-screen animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[150px] mix-blend-screen animate-blob animation-delay-4000"></div>
      </div>

      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col gap-10 mt-8 mb-24">
        
        {/* Header */}
        <div className="text-center animate-slideUp">
          <p className="font-black text-xs uppercase tracking-[0.2em] text-primary drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">The Training Grounds</p>
          <h1 className="mt-4 text-5xl md:text-6xl font-black text-white tracking-tighter drop-shadow-xl">Global Problem Set</h1>
          <p className="mt-3 text-lg font-medium text-text-muted">
            {total} Problem{total !== 1 ? 's' : ''} Online. Prepare Yourself.
          </p>
        </div>

        {/* Filters Panel - Glassmorphic Pill Container */}
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-surface/40 p-4 shadow-xl backdrop-blur-3xl animate-slideUp" style={{ animationDelay: '0.1s' }}>
          
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]">
              <Field
                label=""
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                placeholder="Search by title..."
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-text placeholder-text-muted outline-none transition-all focus:border-primary/50 focus:bg-black/60 focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <div className="w-[140px]">
              <SelectField
                label=""
                value={difficulty}
                onChange={(e) => { setDifficulty(e.target.value); setPage(0); }}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-text outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Any Difficulty</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </SelectField>
            </div>

            <div className="w-[160px]">
              <SelectField
                label=""
                value={topic}
                onChange={(e) => { setTopic(e.target.value); setPage(0); }}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-text outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Any Topic</option>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t.replace('-', ' ')}
                  </option>
                ))}
              </SelectField>
            </div>
          </div>

          <button
            onClick={resetFilters}
            className="rounded-2xl border border-transparent bg-white/5 px-6 py-3 text-sm font-bold tracking-wide text-text-muted transition-all hover:bg-white/10 hover:text-white shrink-0"
          >
            Clear Filters
          </button>
        </div>

        {/* Problem list */}
        <div className="grid gap-4 mt-4 relative animate-slideUp" style={{ animationDelay: '0.2s' }}>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            : problems.map((problem) => (
                <Link
                  key={problem.id}
                  href={`/problems/${problem.slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-white/5 bg-surface/30 p-6 backdrop-blur-md transition-all duration-300 hover:border-primary/40 hover:bg-white/5 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:-translate-y-1 block"
                >
                  <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100 mix-blend-screen pointer-events-none"></div>
                  
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-xl font-bold tracking-tight text-white transition-colors group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-primary">
                      {problem.title}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-4 py-1 text-[10px] font-black uppercase tracking-[0.1em] shadow-inner ${DIFF_COLORS[problem.difficulty] ?? 'border-border bg-surface text-text-muted'}`}
                    >
                      {problem.difficulty}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {problem.topicTags.map(tag => (
                      <span key={tag} className="rounded-md border border-white/5 bg-black/30 px-3 py-1 text-xs font-semibold text-text-muted shadow-sm transition-colors group-hover:border-white/10 group-hover:text-text">
                        {tag.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}

          {!loading && problems.length === 0 && (
            <div className="rounded-3xl border border-white/5 bg-surface/20 p-12 text-center backdrop-blur-md">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/5 shadow-inner mb-4">
                 <span className="text-2xl">👻</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No problems found</h3>
              <p className="text-text-muted font-medium max-w-sm mx-auto">Try loosening your search or clearing the filters.</p>
            </div>
          )}
        </div>

        {/* Pagination Glass Nav */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="!rounded-full !px-6 !py-2.5 text-sm"
            >
              ← Previous
            </Button>
            <div className="rounded-full border border-white/10 bg-surface/50 px-5 py-2.5 backdrop-blur-md">
              <span className="text-sm font-bold tracking-wide text-white">
                Page {page + 1} <span className="text-text-muted font-medium mx-1">/</span> {totalPages}
              </span>
            </div>
            <Button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="!rounded-full !px-6 !py-2.5 text-sm"
            >
              Next Page →
            </Button>
          </div>
        )}
      </section>
    </AppShell>
  );
}
