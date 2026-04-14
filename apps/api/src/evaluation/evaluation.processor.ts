import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../common/prisma/prisma.service';
import { LeaderboardGateway } from '../leaderboard/leaderboard.gateway';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { SUBMISSION_QUEUE } from '../submissions/submissions.service';
import { Judge0Service } from './judge0.service';

@Injectable()
@Processor(SUBMISSION_QUEUE)
export class EvaluationProcessor extends WorkerHost {
  private readonly logger = new Logger(EvaluationProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly judge0: Judge0Service,
    private readonly leaderboard: LeaderboardService,
    private readonly gateway: LeaderboardGateway,
  ) {
    super();
  }

  async process(job: Job<{ submissionId: string }>) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: job.data.submissionId },
      include: {
        problem: {
          include: {
            testCases: true,
          },
        },
        contest: true,
      },
    });

    if (!submission) {
      this.logger.warn(`Submission ${job.data.submissionId} was not found.`);
      return;
    }

    await this.prisma.submission.update({
      where: { id: submission.id },
      data: { verdict: 'RUNNING' },
    });

    const result = await this.judge0.evaluate({
      language: submission.language,
      code: submission.code,
      testCases: submission.problem.testCases.map((testCase) => ({
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
      })),
    });

    const updatedSubmission = await this.prisma.submission.update({
      where: { id: submission.id },
      data: {
        verdict: result.verdict,
        runtimeMs: result.runtimeMs,
        memoryKb: result.memoryKb,
        errorMessage: result.errorMessage,
        judgedAt: new Date(),
      },
    });

    if (submission.contestId) {
      this.gateway.emitSubmissionUpdated(submission.contestId, updatedSubmission);

      if (result.verdict === 'ACCEPTED') {
        const entries = await this.leaderboard.applyAcceptedSubmission({
          contestId: submission.contestId,
          userId: submission.userId,
          submittedAt: submission.submittedAt,
          contestStartedAt: submission.contest?.startsAt ?? null,
          problemId: submission.problemId,
        });
        this.gateway.emitLeaderboard(submission.contestId, entries);
      } else {
        const entries = await this.leaderboard.applySubmissionPenalty({
          contestId: submission.contestId,
          userId: submission.userId,
          verdict: result.verdict,
        });
        this.gateway.emitLeaderboard(submission.contestId, entries);
      }
    }
  }
}
