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
  EASY: 'border-secondary/30 bg-secondary/10 text-secondary',
  MEDIUM: 'border-primary/30 bg-primary/10 text-primary',
  HARD: 'border-accent/30 bg-accent/10 text-accent',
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
      <section className="full-width-container py-20 animate-slideUp space-y-16">
        
        {/* Header Module */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/5 pb-16">
          <div className="flex flex-col gap-6 relative">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Systems Registry_v4.0</p>
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="text-6xl md:text-[5rem] font-black tracking-tighter text-white drop-shadow-2xl leading-[0.8]">
                Problem Set
              </h1>
              <p className="text-sm font-medium text-white/20 tracking-[0.2em] uppercase mt-4 italic">
                {total} Synchronized modules detected in target substrate.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
             <span className="text-[10px] font-black text-white/20 tracking-[0.3em] uppercase">Status</span>
             <div className="flex items-center gap-3 text-secondary">
                <div className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
                <span className="text-xl font-black tracking-widest">LIVE_ARRAY</span>
             </div>
          </div>
        </header>

        {/* Tactical Control Panel (Filters) */}
        <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.01] p-10 backdrop-blur-3xl tactical-corners">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div className="flex flex-1 flex-wrap items-center gap-6">
              <div className="flex-1 min-w-[280px]">
                <Field
                  label=""
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                  placeholder="System Identification Hash (Search)..."
                  className="!h-14 bg-white/[0.03] border-white/10 text-sm tracking-widest placeholder:text-white/10"
                />
              </div>
              
              <div className="w-full md:w-[200px]">
                <SelectField
                  label=""
                  value={difficulty}
                  onChange={(e) => { setDifficulty(e.target.value); setPage(0); }}
                  className="!h-14 bg-white/[0.03] border-white/10 text-[10px] font-black uppercase tracking-widest"
                >
                  <option value="">Any Severity</option>
                  <option value="EASY">Low Hazard (Easy)</option>
                  <option value="MEDIUM">Mid Shield (Medium)</option>
                  <option value="HARD">High Threat (Hard)</option>
                </SelectField>
              </div>

              <div className="w-full md:w-[220px]">
                <SelectField
                  label=""
                  value={topic}
                  onChange={(e) => { setTopic(e.target.value); setPage(0); }}
                  className="!h-14 bg-white/[0.03] border-white/10 text-[10px] font-black uppercase tracking-widest"
                >
                  <option value="">Any Circuit</option>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t.replace('-', ' ')}
                    </option>
                  ))}
                </SelectField>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={resetFilters}
              className="!h-14 !px-8 !rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-white/10 hover:border-accent/40 hover:text-accent"
            >
              Purge Filters
            </Button>
          </div>
        </div>

        {/* Grid Display */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                      {problem.topicTags.map(tag => (
                        <span key={tag} className="text-[10px] font-black uppercase tracking-widest text-white/20 group-hover:text-white/40 transition-colors">
                          #{tag.replace('-', '_')}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* Background Detail */}
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] font-black text-6xl pointer-events-none tracking-tighter italic select-none">MODULE</div>
                </Link>
              ))}
        </div>

        {!loading && problems.length === 0 && (
          <div className="rounded-[3rem] border border-white/5 bg-white/[0.01] p-24 text-center backdrop-blur-3xl flex flex-col items-center justify-center gap-6">
            <div className="h-20 w-20 rounded-3xl border border-dashed border-white/10 flex items-center justify-center">
               <span className="text-4xl opacity-20">📡</span>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white/40 uppercase">Signal Lost</h3>
              <p className="text-white/10 text-xs font-black uppercase tracking-widest">No matching entities found in this sector.</p>
            </div>
            <Button onClick={resetFilters} variant="primary" className="!rounded-full px-10">Re-init search</Button>
          </div>
        )}

        {/* Global Nav Control (Pagination) */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-12 py-10">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="group flex flex-col items-center gap-2 disabled:opacity-20 transition-all"
            >
              <span className="text-2xl group-hover:-translate-x-2 transition-transform">←</span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">Previous</span>
            </button>
            
            <div className="h-16 w-32 glass-panel rounded-2xl flex items-center justify-center border-white/10">
              <span className="text-xl font-black text-white tabular-nums tracking-tighter">
                {String(page + 1).padStart(2, '0')} <span className="text-white/20 text-xs">/ {String(totalPages).padStart(2, '0')}</span>
              </span>
            </div>

            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="group flex flex-col items-center gap-2 disabled:opacity-20 transition-all"
            >
              <span className="text-2xl group-hover:translate-x-2 transition-transform">→</span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">Next</span>
            </button>
          </div>
        )}
      </section>
    </AppShell>
  );
}
