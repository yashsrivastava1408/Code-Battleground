import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../common/prisma/prisma.service';
import { LeaderboardGateway } from '../leaderboard/leaderboard.gateway';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { ContestsService } from '../contests/contests.service';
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
    private readonly contests: ContestsService,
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
        user: { select: { id: true, username: true } },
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
        // Count accepted submissions BEFORE applying the new one to see if this is "First Blood"
        const acceptedCount = await this.prisma.submission.count({
          where: { 
            contestId: submission.contestId, 
            verdict: 'ACCEPTED',
            id: { not: submission.id }
          }
        });

        const entries = await this.leaderboard.applyAcceptedSubmission({
          contestId: submission.contestId,
          userId: submission.userId,
          submittedAt: submission.submittedAt,
          contestStartedAt: submission.contest?.startsAt ?? null,
          problemId: submission.problemId,
        });
        
        this.gateway.emitLeaderboard(submission.contestId, entries);

        // If this is the FIRST solution in the contest, start the 3rd minute grace period
        if (acceptedCount === 0) {
          void this.contests.startGracePeriod(submission.contestId, {
            id: submission.userId,
            username: submission.user.username,
          });
        } else {
          // Check if all participants are finished. If yes, end the contest immediately.
          const contest = await this.prisma.contest.findUnique({
            where: { id: submission.contestId },
            include: { participants: true }
          });
          
          if (contest) {
            const finishedCount = await this.prisma.submission.findMany({
              where: { 
                contestId: submission.contestId, 
                verdict: 'ACCEPTED' 
              },
              distinct: ['userId'],
              select: { userId: true }
            });

            if (finishedCount.length >= contest.participants.length) {
              void this.contests.end(submission.contestId);
            }
          }
        }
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
