'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/Button';
import { Field, SelectField } from '@/components/Field';
import { api } from '@/lib/api';
import { useToast } from '@/components/Toast';

export default function CreateProblemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    difficulty: 'EASY',
    description: '',
    inputFormat: '',
    outputFormat: '',
    constraints: '',
    topicTags: [] as string[],
    starterCode: {
      PYTHON: 'def solve():\n    # Your code here\n    pass',
      CPP: '#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}',
      JAVA: 'public class Solution {\n    public static void main(String[] args) {\n        \n    }\n}',
      JAVASCRIPT: 'function solve() {\n    \n}'
    },
    testCases: [
      { input: '', expectedOutput: '', isHidden: false, weight: 1 }
    ]
  });

  const [tagInput, setTagInput] = useState('');

  function handleAddTag() {
    if (tagInput && !form.topicTags.includes(tagInput)) {
      setForm({ ...form, topicTags: [...form.topicTags, tagInput] });
      setTagInput('');
    }
  }

  function handleAddTestCase() {
    setForm({
      ...form,
      testCases: [...form.testCases, { input: '', expectedOutput: '', isHidden: true, weight: 1 }]
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api('/admin/problems', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      toast('Problem created successfully.', 'success');
      router.push('/admin/problems');
    } catch {
      toast('Failed to create problem. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-12 animate-slideUp max-w-4xl pb-20">
      <header className="space-y-2 border-b border-white/5 pb-8">
        <h2 className="text-3xl font-black tracking-tight text-white uppercase italic">Create New Problem</h2>
        <p className="text-xs font-bold text-white/20 uppercase tracking-[0.3em]">Problem_Creator_v1.0</p>
      </header>

      {/* Basic Metadata */}
      <section className="grid md:grid-cols-2 gap-8 p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 tactical-corners">
        <div className="md:col-span-2">
            <Field 
              label="Problem Title" 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
              placeholder="e.g. Invert Binary Tree"
              className="bg-white/5 border-white/10"
            />
        </div>
        <Field 
          label="URL Slug (Unique)" 
          value={form.slug} 
          onChange={e => setForm({...form, slug: e.target.value})} 
          placeholder="invert-binary-tree"
          className="bg-white/5 border-white/10"
        />
        <SelectField 
          label="Difficulty Level" 
          value={form.difficulty} 
          onChange={e => setForm({...form, difficulty: e.target.value})}
          className="bg-white/5 border-white/10"
        >
          <option value="EASY">Beginner (Easy)</option>
          <option value="MEDIUM">Intermediate (Medium)</option>
          <option value="HARD">Advanced (Hard)</option>
        </SelectField>
      </section>

      {/* Description & Technicals */}
      <section className="space-y-8">
        <div className="flex flex-col gap-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Problem Description</label>
            <textarea 
              className="w-full h-48 p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 text-sm leading-relaxed text-white/80 focus:border-primary/50 focus:bg-white/[0.04] transition-all custom-scrollbar outline-none"
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Explain the problem requirements and logic here..."
            />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <Field label="Input Format" value={form.inputFormat} onChange={e => setForm({...form, inputFormat: e.target.value})} placeholder="Standard Input specification..." className="bg-white/5 border-white/10" />
            <Field label="Output Format" value={form.outputFormat} onChange={e => setForm({...form, outputFormat: e.target.value})} placeholder="Standard Output specification..." className="bg-white/5 border-white/10" />
        </div>
        <Field label="Constraints" value={form.constraints} onChange={e => setForm({...form, constraints: e.target.value})} placeholder="Memory/Time/Range constraints..." className="bg-white/5 border-white/10" />
      </section>

      {/* Topic Tags */}
      <section className="space-y-4">
        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-4">Topics & Categories</label>
        <div className="flex flex-wrap gap-3 mb-4">
            {form.topicTags.map(tag => (
                <span key={tag} className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/30 text-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    {tag}
                    <button type="button" onClick={() => setForm({...form, topicTags: form.topicTags.filter(t => t !== tag)})} className="hover:text-white">×</button>
                </span>
            ))}
        </div>
        <div className="flex gap-4">
            <Field label="" value={tagInput} onChange={e => setTagInput(e.target.value)} placeholder="Add topic (e.g. dynamic-programming)" className="bg-white/5 border-white/10 flex-1" />
            <Button type="button" onClick={handleAddTag} className="!h-14">Add</Button>
        </div>
      </section>

      {/* Test Cases */}
      <section className="space-y-8">
        <header className="flex items-center justify-between border-b border-white/5 pb-4 px-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Test Cases (Validation)</h3>
            <Button type="button" variant="outline" onClick={handleAddTestCase} className="text-[10px]">Add Test Case</Button>
        </header>

        <div className="grid gap-6">
            {form.testCases.map((tc, idx) => (
                <div key={idx} className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 grid md:grid-cols-2 gap-6 relative group">
                    <button 
                      type="button" 
                      onClick={() => setForm({...form, testCases: form.testCases.filter((_, i) => i !== idx)})}
                      className="absolute top-4 right-6 text-white/10 hover:text-accent transition-colors opacity-0 group-hover:opacity-100"
                    >
                      Delete Case
                    </button>
                    <Field label="Input" value={tc.input} onChange={e => {
                        const next = [...form.testCases];
                        next[idx].input = e.target.value;
                        setForm({...form, testCases: next});
                    }} className="bg-black/40 border-white/5 font-mono text-xs" />
                    <Field label="Expected Output" value={tc.expectedOutput} onChange={e => {
                        const next = [...form.testCases];
                        next[idx].expectedOutput = e.target.value;
                        setForm({...form, testCases: next});
                    }} className="bg-black/40 border-white/5 font-mono text-xs" />
                </div>
            ))}
        </div>
      </section>

      <footer className="pt-12 border-t border-white/5 flex justify-end gap-6">
          <Button variant="ghost" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button disabled={loading} className="min-w-[240px] !h-16 !rounded-2xl text-black bg-primary font-black uppercase tracking-[0.2em] shadow-[0_0_30px_var(--primary)] hover:scale-[1.02] transition-all">
            {loading ? 'Creating...' : 'Create Problem'}
          </Button>
      </footer>
    </form>
  );
}
