'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Button } from '@/components/Button';
import { SelectField } from '@/components/Field';
import { AuraBackground } from '@/components/AuraBackground';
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

  // Custom Monaco Theme Definition
  const handleEditorWillMount = (monaco: any) => {
    monaco.editor.defineTheme('battle-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6272a4', fontStyle: 'italic' },
        { token: 'keyword', foreground: '06b6d4' },
        { token: 'number', foreground: '10b981' },
        { token: 'string', foreground: 'f43f5e' },
      ],
      colors: {
        'editor.background': '#00000000',
        'editor.lineHighlightBackground': '#ffffff08',
        'editorCursor.foreground': '#06b6d4',
        'editorIndentGuide.background': '#ffffff10',
        'editorIndentGuide.activeBackground': '#06b6d450',
        'editor.selectionBackground': '#06b6d430',
        'editorLineNumber.foreground': '#ffffff30',
        'editorLineNumber.activeForeground': '#06b6d4',
      },
    });
  };

  function onLanguageChange(nextLanguage: string) {
    setLanguage(nextLanguage);
    setCode(problem.starterCode[nextLanguage] ?? '');
  }

  async function submit() {
    setLoading(true);
    setVerdict('Initializing tactical substrate...');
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
      setVerdict(`[SYSTEM_FEED] Execution ${submission.id.substring(0, 8)} COMPLETE: ${submission.verdict}`);
      setActiveTab('submissions');
    } catch (error) {
      setVerdict(`[CRITICAL_ERROR] ${error instanceof Error ? error.message : 'Execution failed.'}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-[calc(100vh-64px)] flex-col lg:flex-row overflow-hidden p-4 gap-6">
      <AuraBackground />
      
      {/* Platform Aura Glow (Shifts based on status) */}
      <div className={`fixed bottom-0 right-0 w-[50vw] h-[50vh] blur-[150px] opacity-20 pointer-events-none transition-colors duration-1000 ${
        loading ? 'bg-primary' : verdict.includes('CRITICAL_ERROR') ? 'bg-accent' : verdict.includes('COMPLETE') ? 'bg-secondary' : 'bg-transparent'
      }`} />

      {/* Left Panel: Problem Details */}
      <section className="flex flex-col flex-1 min-w-0 glass-panel-heavy rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border-white/5 tactical-corners animate-slideUp">
        <div className="flex items-center gap-1 border-b border-white/5 bg-white/2 px-6 pt-6 pb-2">
          {(['description', 'testcases', 'submissions'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${
                activeTab === tab
                  ? 'text-primary'
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-primary shadow-[0_0_10px_var(--primary)]" />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-8 scroll-smooth custom-scrollbar">
          {activeTab === 'description' && (
            <div className="animate-slideUp grid gap-8">
              <header className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest border rounded-full backdrop-blur-md ${
                    problem.difficulty === 'EASY' ? 'text-secondary border-secondary/30 bg-secondary/5' :
                    problem.difficulty === 'MEDIUM' ? 'text-primary border-primary/30 bg-primary/5' :
                    'text-accent border-accent/30 bg-accent/5'
                  }`}>
                    {problem.difficulty}
                  </div>
                  <div className="h-1 w-1 rounded-full bg-white/20" />
                  <span className="text-[10px] font-bold text-white/30 tracking-widest uppercase">ID: {problem.id.substring(0, 8)}</span>
                </div>
                <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/40">
                  {problem.title}
                </h1>
                <div className="flex flex-wrap gap-2">
                  {problem.topicTags.map(tag => (
                    <span key={tag} className="text-[9px] font-black uppercase tracking-[0.15em] py-1.5 px-3 rounded-lg bg-white/5 border border-white/5 text-white/40">
                      {tag}
                    </span>
                  ))}
                </div>
              </header>

              <div className="prose prose-invert max-w-none prose-p:text-white/60 prose-p:leading-relaxed prose-p:text-lg">
                <p className="whitespace-pre-wrap">{problem.description}</p>
              </div>

              <div className="grid gap-6">
                {[
                  { label: 'Input Format', value: problem.inputFormat, color: 'text-primary' },
                  { label: 'Output Format', value: problem.outputFormat, color: 'text-secondary' },
                  { label: 'Constraints', value: problem.constraints, color: 'text-accent', isMono: true }
                ].map((section) => (
                  <div key={section.label} className="group relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                    <div className="absolute top-0 left-0 w-1 h-0 bg-primary transition-all group-hover:h-full" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-white/30">{section.label}</h2>
                    <p className={`text-sm ${section.color} ${section.isMono ? 'font-mono' : 'text-white/70'}`}>
                      {section.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'testcases' && (
            <div className="animate-slideUp grid gap-6">
              {problem.testCases.map((test, index) => (
                <div key={test.id} className="group grid gap-4 p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Module_{index + 1}</h3>
                    <div className="text-[10px] font-mono text-white/20">0x{(index + 1).toString(16).padStart(2, '0')}</div>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-secondary/60 ml-1">Input_Buffer</p>
                      <pre className="p-4 rounded-xl bg-black/40 border border-white/5 text-xs font-mono text-white/80 overflow-auto">{test.input}</pre>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-primary/60 ml-1">Expected_State</p>
                      <pre className="p-4 rounded-xl bg-black/40 border border-white/5 text-xs font-mono text-white/80 overflow-auto">{test.expectedOutput}</pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'submissions' && (
            <div className="animate-slideUp flex flex-col items-center justify-center h-full text-center py-12">
              <div className="relative h-24 w-24 mb-6">
                <div className="absolute inset-0 rounded-full border-2 border-white/5 animate-ping" />
                <div className="absolute inset-2 rounded-full border border-primary/20 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="h-8 w-8 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <h3 className="font-black uppercase tracking-[0.2em] text-white/60 mb-2">Satellite Uplink Standby</h3>
              <p className="text-sm text-white/30 max-w-[240px] font-medium leading-relaxed">System telemetry will manifest here upon tactical deployment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Right Panel: Editor and Console */}
      <section className="flex flex-[1.4] flex-col min-w-0 gap-6">
        {/* Editor Area */}
        <div className="flex flex-col flex-1 glass-panel-heavy rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border-white/5 tactical-corners animate-slideUp [animation-delay:100ms]">
          <div className="flex items-center justify-between border-b border-white/5 bg-white/2 px-8 py-5">
            <div className="flex items-center gap-6">
              <div className="flex gap-2">
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <div className="h-2 w-2 rounded-full bg-primary/40" />
                <div className="h-2 w-2 rounded-full bg-secondary/40" />
              </div>
              <div className="h-4 w-[1px] bg-white/10" />
              <div className="min-w-48 text-[10px] font-black uppercase tracking-widest">
                <SelectField 
                  label="" 
                  value={language} 
                  onChange={(event) => onLanguageChange(event.target.value)}
                  className="bg-transparent border-none text-primary hover:text-white transition-colors cursor-pointer"
                >
                  <option value="PYTHON">Python_3.12</option>
                  <option value="CPP">C++_20_Standard</option>
                  <option value="JAVA">Java_17_LTS</option>
                  <option value="JAVASCRIPT">Node_v20</option>
                </SelectField>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setCode(problem.starterCode[language] ?? '')} className="text-[10px] font-black uppercase tracking-widest text-white/30 hover:text-white">
                Purge_Cache
              </Button>
            </div>
          </div>
          
          <div className="flex-1 min-h-0 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
            <MonacoEditor
              language={language === 'PYTHON' ? 'python' : language.toLowerCase()}
              value={code}
              theme="battle-dark"
              beforeMount={handleEditorWillMount}
              onChange={(value) => setCode(value ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 15,
                fontFamily: '"JetBrains Mono", monospace',
                scrollBeyondLastLine: false,
                lineNumbersMinChars: 4,
                padding: { top: 24, bottom: 24 },
                lineHeight: 1.8,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true,
                roundedSelection: true,
                automaticLayout: true,
                letterSpacing: 0.5,
              }}
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/5 bg-white/2 px-8 py-5">
            <div className="flex items-center gap-6 font-mono text-[9px] text-white/30 uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <span className="text-primary font-black">CHARS:</span> {code.length.toString().padStart(5, '0')}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-secondary font-black">LINES:</span> {code.split('\n').length.toString().padStart(3, '0')}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                onClick={submit} 
                disabled={loading} 
                className={`min-w-[180px] font-black uppercase tracking-[0.2em] text-xs py-6 rounded-2xl transition-all shadow-lg ${
                  loading ? 'bg-white/10 text-white/30' : 'bg-primary text-black hover:scale-[1.02] hover:shadow-[0_0_30px_var(--primary)]'
                }`}
              >
                {loading ? 'INITIALIZING...' : 'DEPLOY_LOGIC'}
              </Button>
            </div>
          </div>
        </div>

        {/* Console Area */}
        <div className="h-48 glass-panel-heavy rounded-3xl overflow-hidden shadow-2xl flex flex-col border-white/5 tactical-corners animate-slideUp [animation-delay:200ms]">
          <div className="flex items-center justify-between border-b border-white/5 bg-white/2 px-6 py-3">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              Tactical_Satellite_Feed
            </span>
            <div className="text-[9px] font-mono text-white/10">0x00FF4A STATUS_LISTENING</div>
          </div>
          <div className="flex-1 p-6 font-mono text-xs overflow-y-auto bg-black/40 custom-scrollbar">
            {verdict ? (
              <div className={`whitespace-pre-wrap leading-relaxed ${verdict.startsWith('[CRITICAL_ERROR]') ? 'text-accent' : 'text-secondary'}`}>
                <span className="opacity-40">{new Date().toLocaleTimeString()} » </span>
                {verdict}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-20">
                  <span className="h-1 w-1 rounded-full bg-white" />
                  <div className="h-2 w-32 bg-white/20 rounded" />
                </div>
                <div className="flex items-center gap-2 opacity-10">
                  <span className="h-1 w-1 rounded-full bg-white" />
                  <div className="h-2 w-48 bg-white/20 rounded" />
                </div>
                <div className="text-[10px] text-white/10 uppercase tracking-widest mt-2 animate-pulse">
                  Waiting for deployment instructions...
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
