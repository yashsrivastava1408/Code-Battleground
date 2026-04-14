'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { SelectField } from '@/components/Field';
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

  function onLanguageChange(nextLanguage: string) {
    setLanguage(nextLanguage);
    setCode(problem.starterCode[nextLanguage] ?? '');
  }

  async function submit() {
    setLoading(true);
    setVerdict('');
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
      setVerdict(`Queued submission ${submission.id}. Current status: ${submission.verdict}`);
    } catch (error) {
      setVerdict(error instanceof Error ? error.message : 'Submission failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="grid gap-4 rounded border border-line bg-white p-5">
        <div>
          <p className="text-sm font-black text-mint">{problem.difficulty}</p>
          <h1 className="text-3xl font-black">{problem.title}</h1>
          <p className="mt-2 text-sm font-semibold text-steel">{problem.topicTags.join(' / ')}</p>
        </div>
        <p className="leading-7">{problem.description}</p>
        <div>
          <h2 className="font-black">Input</h2>
          <p className="text-steel">{problem.inputFormat}</p>
        </div>
        <div>
          <h2 className="font-black">Output</h2>
          <p className="text-steel">{problem.outputFormat}</p>
        </div>
        <div>
          <h2 className="font-black">Constraints</h2>
          <p className="text-steel">{problem.constraints}</p>
        </div>
        {problem.testCases.map((test) => (
          <pre key={test.id} className="overflow-auto rounded border border-line bg-paper p-3 text-sm">
{`Input:
${test.input}
Expected:
${test.expectedOutput}`}
          </pre>
        ))}
      </section>
      <section className="grid gap-4">
        <SelectField label="Language" value={language} onChange={(event) => onLanguageChange(event.target.value)}>
          <option value="PYTHON">Python</option>
          <option value="CPP">C++</option>
          <option value="JAVA">Java</option>
          <option value="JAVASCRIPT">JavaScript</option>
        </SelectField>
        <div className="h-[520px] overflow-hidden rounded border border-line">
          <MonacoEditor
            language={language === 'PYTHON' ? 'python' : language.toLowerCase()}
            value={code}
            theme="vs-light"
            onChange={(value) => setCode(value ?? '')}
            options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={submit} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Code'}
          </Button>
          {verdict ? <p className="font-semibold text-steel">{verdict}</p> : null}
        </div>
      </section>
    </div>
  );
}
