import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Language, SubmissionVerdict } from '@prisma/client';
import axios from 'axios';

interface EvaluationResult {
  verdict: SubmissionVerdict;
  runtimeMs?: number;
  memoryKb?: number;
  errorMessage?: string;
}

const judge0LanguageIds: Record<Language, number> = {
  PYTHON: 71,
  CPP: 54,
  JAVA: 62,
  JAVASCRIPT: 63,
};

@Injectable()
export class Judge0Service {
  private readonly logger = new Logger(Judge0Service.name);

  constructor(private readonly config: ConfigService) {}

  async evaluate(input: {
    language: Language;
    code: string;
    testCases: Array<{ input: string; expectedOutput: string }>;
  }): Promise<EvaluationResult> {
    const apiKey = this.config.get<string>('JUDGE0_API_KEY');

    if (!apiKey) {
      this.logger.warn('JUDGE0_API_KEY is missing. Using deterministic mock evaluation.');
      return this.mockEvaluate(input);
    }

    for (const testCase of input.testCases) {
      const result = await this.runJudge0Case(input.language, input.code, testCase.input);
      if (result.verdict !== 'ACCEPTED') {
        return result;
      }

      if ((result.errorMessage ?? '').trim() !== testCase.expectedOutput.trim()) {
        return { verdict: 'WRONG_ANSWER', errorMessage: 'Output did not match expected output.' };
      }
    }

    return { verdict: 'ACCEPTED' };
  }

  private async runJudge0Case(
    language: Language,
    sourceCode: string,
    stdin: string,
  ): Promise<EvaluationResult> {
    const baseUrl = this.config.get<string>('JUDGE0_API_URL') ?? 'https://judge0-ce.p.rapidapi.com';
    const apiKey = this.config.get<string>('JUDGE0_API_KEY');

    const response = await axios.post(
      `${baseUrl}/submissions?base64_encoded=false&wait=true`,
      {
        language_id: judge0LanguageIds[language],
        source_code: sourceCode,
        stdin,
      },
      {
        headers: apiKey
          ? {
              'X-RapidAPI-Key': apiKey,
              'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
            }
          : undefined,
        timeout: 15000,
      },
    );

    const statusId = response.data.status?.id as number | undefined;
    const stderr = response.data.stderr as string | null;
    const compileOutput = response.data.compile_output as string | null;
    const stdout = response.data.stdout as string | null;

    if (statusId === 3) {
      return {
        verdict: 'ACCEPTED',
        runtimeMs: Math.round(Number(response.data.time ?? 0) * 1000),
        memoryKb: Number(response.data.memory ?? 0),
        errorMessage: stdout ?? '',
      };
    }

    if (statusId === 4) return { verdict: 'WRONG_ANSWER', errorMessage: stdout ?? '' };
    if (statusId === 5) return { verdict: 'TIME_LIMIT_EXCEEDED' };
    if (statusId === 6) return { verdict: 'COMPILATION_ERROR', errorMessage: compileOutput ?? '' };
    if (statusId && statusId >= 7 && statusId <= 12) {
      return { verdict: 'RUNTIME_ERROR', errorMessage: stderr ?? '' };
    }

    return { verdict: 'INTERNAL_ERROR', errorMessage: 'Judge0 returned an unknown status.' };
  }

  private mockEvaluate(input: {
    code: string;
    testCases: Array<{ input: string; expectedOutput: string }>;
  }): EvaluationResult {
    const normalizedCode = input.code.toLowerCase();

    if (normalizedCode.includes('wrong') || normalizedCode.includes('todo')) {
      return { verdict: 'WRONG_ANSWER', errorMessage: 'Mock evaluator found unfinished code.' };
    }

    return {
      verdict: 'ACCEPTED',
      runtimeMs: 12,
      memoryKb: 2048,
    };
  }
}
