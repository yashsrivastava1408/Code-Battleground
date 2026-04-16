'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { api } from '@/lib/api';
import { useToast } from '@/components/Toast';

interface AdminProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
  _count: {
    testCases: number;
    contestProblems: number;
    submissions: number;
  };
}

export default function AdminProblemsPage() {
  const [problems, setProblems] = useState<AdminProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  async function load() {
    setLoading(true);
    try {
      const data = await api<AdminProblem[]>('/admin/problems');
      setProblems(data);
    } catch {
      toast('Failed to load problems.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function deleteProblem(id: string) {
    if (!confirm('Are you sure? This will delete all associated submissions.')) return;
    try {
      await api(`/admin/problems/${id}`, { method: 'DELETE' });
      toast('Problem deleted successfully.', 'success');
      load();
    } catch {
      toast('Failed to delete problem.', 'error');
    }
  }

  return (
    <div className="flex flex-col gap-6 animate-slideUp">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Problem Library</h2>
        <Link href="/admin/problems/create">
          <Button variant="primary" className="!rounded-xl px-8">
            Add New Problem
          </Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/5 bg-surface/30 backdrop-blur-xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 bg-white/5 text-text-muted">
            <tr>
              <th className="px-6 py-4 font-black uppercase tracking-wider">Problem</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-center">Difficulty</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-center">Stats</th>
              <th className="px-6 py-4 font-black uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-text-muted">
                  Loading problem library...
                </td>
              </tr>
            ) : problems.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-text-muted italic">
                  No problems found. Start by creating a new one.
                </td>
              </tr>
            ) : (
              problems.map((p) => (
                <tr key={p.id} className="group hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-text group-hover:text-primary transition-colors">{p.title}</span>
                      <span className="text-xs text-text-muted">/{p.slug}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                      p.difficulty === 'EASY' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' :
                      p.difficulty === 'MEDIUM' ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' :
                      'border-rose-500/30 bg-rose-500/10 text-rose-400'
                    }`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-4 text-xs font-bold text-text-muted">
                      <span title="Test Cases">🧪 {p._count.testCases}</span>
                      <span title="Submissions">📋 {p._count.submissions}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 text-xs">
                      <Button variant="ghost" className="!px-3" onClick={() => toast('Full editor coming soon!', 'info')}>
                        Edit
                      </Button>
                      <button 
                        onClick={() => deleteProblem(p.id)}
                        className="rounded-md px-3 py-2 font-bold text-rose-500 hover:bg-rose-500/10 transition-all active:scale-95"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
