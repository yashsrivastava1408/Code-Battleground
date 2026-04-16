'use client';

import Link from 'next/link';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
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
      setTimeout(() => setLoading(false), 300); // Slight delay for smoother finish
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

  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const { currentTarget, clientX, clientY } = e;
    const { left, top } = currentTarget.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;
    currentTarget.style.setProperty('--mouse-x', `${x}px`);
    currentTarget.style.setProperty('--mouse-y', `${y}px`);
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <AppShell>
      <section className="full-width-container py-20 space-y-16">
        
        {/* Header Module */}
        <motion.header 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/5 pb-16"
        >
          <div className="flex flex-col gap-6 relative">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-primary/40" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Problem Library_v4.0.1</p>
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="text-6xl md:text-[5rem] font-black tracking-tighter text-white drop-shadow-2xl leading-[0.8]">
                Arena Set
              </h1>
              <p className="text-sm font-medium text-white/20 tracking-[0.2em] uppercase mt-4 italic">
                {total} Challenges available in the database.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
             <span className="text-[10px] font-black text-white/20 tracking-[0.3em] uppercase">Status</span>
             <div className="flex items-center gap-3 text-secondary">
                <div className="h-2 w-2 rounded-full bg-secondary animate-pulse shadow-[0_0_10px_var(--secondary)]" />
                <span className="text-xl font-black tracking-widest text-glow-secondary">ACTIVE_SET</span>
             </div>
          </div>
        </motion.header>

        {/* Global Search & Filters */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[2.5rem] border border-white/5 bg-white/[0.01] p-10 backdrop-blur-3xl transition-all hover:bg-white/[0.02] relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="flex flex-wrap items-center justify-between gap-8 relative z-10">
            <div className="flex flex-1 flex-wrap items-center gap-6">
              <div className="flex-1 min-w-[280px]">
                <Field
                  label=""
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                  placeholder="Seach by title or ID..."
                  className="!h-14 bg-white/[0.03] border-white/10 text-sm tracking-widest placeholder:text-white/10 uppercase focus:border-primary/50 transition-colors"
                />
              </div>
              
              <div className="w-full md:w-[200px]">
                <SelectField
                  label=""
                  value={difficulty}
                  onChange={(e) => { setDifficulty(e.target.value); setPage(0); }}
                  className="!h-14 bg-white/[0.03] border-white/10 text-[10px] font-black uppercase tracking-widest focus:border-primary/50 transition-colors"
                >
                  <option value="">Any Difficulty</option>
                  <option value="EASY">Beginner (Easy)</option>
                  <option value="MEDIUM">Intermediate (Medium)</option>
                  <option value="HARD">Advanced (Hard)</option>
                </SelectField>
              </div>

              <div className="w-full md:w-[220px]">
                <SelectField
                  label=""
                  value={topic}
                  onChange={(e) => { setTopic(e.target.value); setPage(0); }}
                  className="!h-14 bg-white/[0.03] border-white/10 text-[10px] font-black uppercase tracking-widest focus:border-primary/50 transition-colors"
                >
                  <option value="">All Topics</option>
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
              className="!h-14 !px-8 !rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-white/10 hover:border-accent/40 hover:text-accent font-mono transition-all hover:scale-105"
            >
              Clear Filters
            </Button>
          </div>
        </motion.div>

        {/* Grid Display */}
        <LayoutGroup>
          <motion.div 
            layout
            className="grid gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 min-h-[400px]"
          >
            <AnimatePresence mode='popLayout'>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <motion.div
                    key={`skeleton-${i}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4 }}
                  >
                    <CardSkeleton />
                  </motion.div>
                ))
              ) : (
                problems.map((problem, idx) => (
                  <motion.div
                    key={problem.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ 
                      duration: 0.6, 
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1] 
                    }}
                  >
                    <Link
                      href={`/problems/${problem.slug}`}
                      onMouseMove={handleMouseMove}
                      className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-10 backdrop-blur-3xl transition-all duration-500 hover:border-primary/50 hover:bg-white/[0.04] hover:-translate-y-2 hover:shadow-[0_20px_80px_rgba(168,85,247,0.15)] tactical-corners magnetic-glow h-full flex flex-col"
                    >
                      <div className="relative z-10 flex flex-col h-full gap-8">
                        <div className="flex items-start justify-between gap-4">
                          <div className={`rounded-xl border px-4 py-1.5 text-[10px] font-black tracking-[0.2em] shadow-lg transition-all group-hover:scale-105 ${DIFF_COLORS[problem.difficulty]}`}>
                            {problem.difficulty}
                          </div>
                          <div className="h-10 w-10 glass-panel rounded-xl flex items-center justify-center border-white/10 group-hover:border-primary/30 transition-all">
                            <span className="text-lg opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all font-bold group-hover:text-primary">→</span>
                          </div>
                        </div>

                        <div className="space-y-4 flex-1">
                          <h3 className="text-3xl font-black text-white tracking-tight leading-tight group-hover:text-primary transition-colors">
                            {problem.title}
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {problem.topicTags.map((tag) => (
                              <span key={tag} className="text-[9px] font-black uppercase tracking-widest text-white/20 group-hover:text-white/40 transition-colors bg-white/5 px-2 py-1 rounded-md">
                                #{tag.replace('-', '_')}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {/* Background Detail */}
                      <div className="absolute top-0 right-0 p-8 opacity-[0.03] font-black text-6xl pointer-events-none tracking-tighter italic select-none group-hover:opacity-[0.05] transition-opacity">PROBLEM</div>
                    </Link>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {!loading && problems.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-[3rem] border border-white/5 bg-white/[0.01] p-24 text-center backdrop-blur-3xl flex flex-col items-center justify-center gap-6"
          >
            <div className="h-20 w-20 rounded-3xl border border-dashed border-white/10 flex items-center justify-center">
               <span className="text-4xl opacity-20">🔎</span>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white/40 uppercase">No Problems Found</h3>
              <p className="text-white/10 text-xs font-black uppercase tracking-widest">Try adjusting your filters or search terms.</p>
            </div>
            <Button onClick={resetFilters} variant="primary" className="!rounded-full px-10">Clear Search</Button>
          </motion.div>
        )}

        {/* Global Nav Control (Pagination) */}
        {totalPages > 1 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-12 py-10"
          >
            <button
              onClick={() => {
                setPage((p) => Math.max(0, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
              onClick={() => {
                setPage((p) => Math.min(totalPages - 1, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={page >= totalPages - 1}
              className="group flex flex-col items-center gap-2 disabled:opacity-20 transition-all"
            >
              <span className="text-2xl group-hover:translate-x-2 transition-transform">→</span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">Next</span>
            </button>
          </motion.div>
        )}
      </section>
    </AppShell>
  );
}
