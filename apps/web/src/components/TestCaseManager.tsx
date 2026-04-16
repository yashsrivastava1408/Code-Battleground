'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

interface TestCaseManagerProps {
  testCases: TestCase[];
  currentOutputs?: Record<string, { verdict: string; output: string; expected: string }>;
}

export function TestCaseManager({ testCases, currentOutputs }: TestCaseManagerProps) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="flex flex-col h-full bg-surface-elevated rounded-2xl overflow-hidden border border-white/5 animate-slideUp">
      {/* Tabs Header */}
      <div className="flex items-center gap-1 border-b border-white/5 bg-white/2 px-4 py-3 overflow-x-auto custom-scrollbar">
        {testCases.map((test, index) => {
          const result = currentOutputs?.[test.id];
          const isCorrect = result?.verdict === 'ACCEPTED';
          const isError = result && !isCorrect;
          const isActive = activeTab === index;

          return (
            <button
              key={test.id}
              onClick={() => setActiveTab(index)}
              className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap group ${
                isActive ? 'text-black' : 'text-white/30 hover:text-white/60'
              }`}
            >
              <span className="relative z-10">Case_{index + 1}</span>
              {result && (
                <div className={`relative z-10 h-1.5 w-1.5 rounded-full ${isCorrect ? 'bg-emerald-500' : isError ? 'bg-rose-500' : 'bg-primary'}`} />
              )}
              
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-primary rounded-xl"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
            </button>
          );
        })}
        <button className="p-2 rounded-lg bg-white/5 text-white/20 hover:bg-white/10 transition-colors">
           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
           </svg>
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-6"
          >
            {/* Input Form */}
            <div className="space-y-3">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 ml-1">Test Input</label>
              <div className="relative group">
                <div className="absolute top-0 left-0 w-1 h-0 bg-primary transition-all group-hover:h-full" />
                <textarea 
                  value={testCases[activeTab]?.input}
                  readOnly
                  className="w-full p-4 rounded-xl bg-black/40 border border-white/5 text-xs font-mono text-white/80 focus:outline-none focus:border-primary/30 transition-all min-h-[100px] resize-none"
                />
              </div>
            </div>

            {/* Output vs Expected */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <p className="text-[9px] font-black uppercase tracking-widest text-primary/60 ml-1">Expected Output</p>
                <pre className="p-4 rounded-xl bg-black/40 border border-white/10 text-[11px] font-mono text-white/80 overflow-auto min-h-[60px]">{testCases[activeTab]?.expectedOutput}</pre>
              </div>

              <div className="space-y-3">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">Actual Result</p>
                <div className={`p-4 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono min-h-[60px] flex items-center justify-center overflow-hidden`}>
                  {currentOutputs?.[testCases[activeTab]?.id] ? (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.8 }}
                    >
                      {currentOutputs[testCases[activeTab].id].output}
                    </motion.span>
                  ) : (
                    <span className="text-white/10 italic">---</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-3 border-t border-white/5 bg-white/[0.01] flex items-center justify-between">
         <span className="text-[8px] font-mono text-white/10 tracking-[0.3em]">JUDGE_CHANNEL_01</span>
         {currentOutputs?.[testCases[activeTab]?.id] && (
           <span className="text-[8px] font-black uppercase tracking-widest text-primary animate-pulse">
             {currentOutputs[testCases[activeTab].id].verdict}
           </span>
         )}
      </div>
    </div>
  );
}
