'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/Button';
import { SelectField } from '@/components/Field';
import { TestCaseManager } from '@/components/TestCaseManager';
import { api } from '@/lib/api';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface Problem {
  id: string;
  title: string;
  difficulty: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  topicTags: string[];
  starterCode: Record<string, string>;
  testCases: Array<{ id: string; input: string; expectedOutput: string }>;
}

export function ProblemWorkspace({ problem, contestId }: { problem: Problem; contestId?: string }) {
  const [language, setLanguage] = useState('PYTHON');
  const [code, setCode] = useState(problem.starterCode.PYTHON ?? '');
  const [verdict, setVerdict] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'testcases' | 'submissions'>('description');
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  // Custom Monaco Theme Definition (Refined for Amber Palette)
  const handleEditorWillMount = (monaco: any) => {
    monaco.editor.defineTheme('battle-pro', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '52525b', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'f59e0b' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'string', foreground: 'd4d4d8' },
        { token: 'operator', foreground: 'f59e0b' },
      ],
      colors: {
        'editor.background': '#050505',
        'editor.lineHighlightBackground': '#ffffff04',
        'editorCursor.foreground': '#f59e0b',
        'editorIndentGuide.background': '#ffffff08',
        'editorIndentGuide.activeBackground': '#f59e0b30',
        'editor.selectionBackground': '#f59e0b20',
        'editorLineNumber.foreground': '#ffffff10',
        'editorLineNumber.activeForeground': '#f59e0b',
      },
    });
  };

  function onLanguageChange(nextLanguage: string) {
    setLanguage(nextLanguage);
    setCode(problem.starterCode[nextLanguage] ?? '');
  }

  async function submit() {
    setLoading(true);
    setVerdict('Initializing validation sequence...');
    try {
      const submission = await api<{ id: string; verdict: string }>('/submissions', {
        method: 'POST',
        body: JSON.stringify({
          problemId: problem.id,
          contestId,
          language,
          code,
        }),
      });
      setVerdict(`[SUCCESS] SUBMISSION_${submission.id.substring(0, 8)}: ${submission.verdict}`);
      setActiveTab('submissions');
    } catch (error) {
      setVerdict(`[ERROR] ${error instanceof Error ? error.message : 'System fault detected.'}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col lg:flex-row h-full w-full overflow-hidden p-4 gap-6 bg-background">
      {/* Left Column: Context & Evaluation */}
      <motion.section 
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col flex-1 min-w-0 glass-panel-heavy rounded-[2rem] overflow-hidden border border-white/5 bg-surface-elevated/20 transition-all duration-500 hover:border-white/10 shadow-2xl"
      >
        <div className="flex items-center gap-1 border-b border-white/5 bg-white/2 px-6 pt-6 pb-2 relative">
          {(['description', 'testcases', 'submissions'] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative z-10 ${
                  isActive ? 'text-black' : 'text-white/20 hover:text-white/40'
                }`}
              >
                <span className="relative z-10">{tab}</span>
                {isActive && (
                  <motion.div 
                    layoutId="workspace-tab-pill"
                    className="absolute inset-x-2 inset-y-1.5 bg-primary rounded-xl shadow-[0_0_20px_var(--primary)]"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-8 scroll-smooth custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'description' && (
              <motion.div 
                key="desc"
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="grid gap-8"
              >
                <header className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest border rounded-full ${
                      problem.difficulty === 'EASY' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' :
                      problem.difficulty === 'MEDIUM' ? 'text-primary border-primary/20 bg-primary/5' :
                      'text-rose-500 border-rose-500/20 bg-rose-500/5'
                    }`}>
                      {problem.difficulty}
                    </div>
                    <span className="text-[10px] font-bold text-white/10 tracking-[0.3em]">ID: {problem.id.substring(0, 8)}</span>
                  </div>
                  <h1 className="text-4xl font-black tracking-tighter text-white">
                    {problem.title}
                  </h1>
                </header>

                <div className="prose prose-invert max-w-none prose-p:text-white/40 prose-p:leading-relaxed">
                  <p className="whitespace-pre-wrap text-sm font-medium">{problem.description}</p>
                </div>

                <div className="grid gap-4">
                  {[
                    { label: 'Expectation', value: problem.inputFormat, color: 'text-primary' },
                    { label: 'Limitations', value: problem.constraints, color: 'text-white/60', isMono: true }
                  ].map((section) => (
                    <div key={section.label} className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 group hover:border-white/10 transition-all">
                      <h2 className="text-[9px] font-black uppercase tracking-[0.3em] mb-3 text-white/10">{section.label}</h2>
                      <p className={`text-xs ${section.color} ${section.isMono ? 'font-mono opacity-50' : 'font-medium'}`}>
                        {section.value}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'testcases' && (
              <motion.div 
                key="tests"
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="h-full"
              >
                <TestCaseManager testCases={problem.testCases} currentOutputs={testResults} />
              </motion.div>
            )}

            {activeTab === 'submissions' && (
              <motion.div 
                key="subs"
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col items-center justify-center h-full text-center py-12"
              >
                 {loading && (
                    <div className="mb-8 relative h-20 w-20 flex items-center justify-center">
                       <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-ping" />
                       <div className="absolute inset-0 border border-primary animate-spin rounded-full [animation-duration:3s]" />
                       <span className="text-xl">⚙️</span>
                    </div>
                 )}
                 <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/30 mb-2">
                   {loading ? 'Evaluating Protocol' : 'No Submissions History'}
                 </h3>
                 <p className="text-[10px] text-white/10 max-w-[200px] uppercase tracking-widest leading-loose">
                   Your solution history will appear here once submitted.
                 </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* Right Column: Code Arena & Console */}
      <motion.section 
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-[1.4] flex-col min-w-0 gap-6"
      >
        <div className="flex flex-col flex-1 glass-panel-heavy rounded-[2rem] overflow-hidden border border-white/5 bg-surface shadow-3xl">
          {/* Editor Header */}
          <div className="flex items-center justify-between border-b border-white/5 bg-white/2 px-8 py-4">
            <div className="flex items-center gap-6">
               <div className="min-w-40">
                  <SelectField 
                    label="" 
                    value={language} 
                    onChange={(event) => onLanguageChange(event.target.value)}
                    className="bg-transparent border-none text-[11px] font-black uppercase tracking-widest text-primary hover:text-white transition-all cursor-pointer"
                  >
                    <option value="PYTHON">Python_v3.12</option>
                    <option value="CPP">C++_v20_Arena</option>
                    <option value="JAVA">Java_v17_LTS</option>
                    <option value="JAVASCRIPT">NodeJS_v20</option>
                  </SelectField>
               </div>
            </div>
            <button 
              onClick={() => setCode(problem.starterCode[language] ?? '')}
              className="px-4 py-2 rounded-lg bg-white/5 text-[9px] font-black uppercase tracking-widest text-white/30 hover:bg-white/10 hover:text-white transition-all"
            >
              Reset Interface
            </button>
          </div>

          {/* Monaco Area */}
          <div className="flex-1 min-h-0 relative">
            <MonacoEditor
              language={language === 'PYTHON' ? 'python' : language.toLowerCase()}
              value={code}
              theme="battle-pro"
              beforeMount={handleEditorWillMount}
              onChange={(value) => setCode(value ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: '"JetBrains Mono", monospace',
                scrollBeyondLastLine: false,
                padding: { top: 24, bottom: 24 },
                lineHeight: 1.8,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true,
                automaticLayout: true,
                letterSpacing: 0.5,
              }}
            />
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between border-t border-white/5 bg-white/2 px-8 py-5">
            <div className="flex flex-col gap-1">
               <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20">Metric_Monitor</span>
               <div className="flex items-center gap-4 text-[9px] font-mono text-white/40">
                  <span>CHR_{code.length.toString().padStart(5, '0')}</span>
                  <span>LN_{code.split('\n').length.toString().padStart(3, '0')}</span>
               </div>
            </div>
            <Button 
              onClick={submit} 
              disabled={loading} 
              className={`min-w-[200px] h-14 rounded-xl font-black uppercase tracking-[0.3em] text-[10px] transition-all shadow-xl ${
                loading ? 'opacity-50 cursor-not-allowed' : 'bg-primary text-black hover:shadow-[0_0_40px_rgba(245,158,11,0.3)]'
              }`}
            >
              {loading ? 'EXECUTING...' : 'RUN_SUBMISSION'}
            </Button>
          </div>
        </div>

        {/* Global Console Surface */}
        <div className="h-40 glass-panel-heavy rounded-[2rem] overflow-hidden border border-white/5 bg-black/40 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-6 py-3">
             <div className="flex items-center gap-3">
                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">System Standard Output</span>
             </div>
             <motion.span 
               animate={{ opacity: [0.1, 0.4, 0.1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="text-[8px] font-mono uppercase tracking-widest"
             >
               LOG_STREAM_LIVE
             </motion.span>
          </div>
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
             {verdict ? (
               <div className={`text-[11px] font-mono leading-relaxed ${verdict.startsWith('[ERROR]') ? 'text-rose-500' : 'text-primary'}`}>
                 {verdict}
               </div>
             ) : (
               <div className="h-full flex flex-col justify-center gap-2 opacity-10">
                  <div className="h-2 w-32 bg-white rounded-full" />
                  <div className="h-2 w-48 bg-white rounded-full" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] mt-2">Awaiting payload execution...</span>
               </div>
             )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
