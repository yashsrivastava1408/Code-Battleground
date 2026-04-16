import { Injectable } from '@nestjs/common';
import { SubmissionVerdict } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

const WRONG_SUBMISSION_PENALTY_SECONDS = 20 * 60;

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getContestLeaderboard(contestId: string) {
    const participants = await this.prisma.contestParticipant.findMany({
      where: { contestId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            rating: true,
          },
        },
      },
      orderBy: [{ score: 'desc' }, { penaltySeconds: 'asc' }, { joinedAt: 'asc' }],
    });

    return participants.map((participant, index) => ({
      userId: participant.userId,
      username: participant.user.username,
      rating: participant.user.rating,
      score: participant.score,
      penaltySeconds: participant.penaltySeconds,
      rank: index + 1,
    }));
  }

  async getGlobalLeaderboard() {
    return this.prisma.user.findMany({
      take: 100,
      select: {
        id: true,
        username: true,
        rating: true,
        avatarUrl: true,
        _count: {
          select: { submissions: { where: { verdict: 'ACCEPTED' } } },
        },
      },
      orderBy: { rating: 'desc' },
    });
  }

  async applyAcceptedSubmission(input: {
    contestId: string;
    userId: string;
    submittedAt: Date;
    contestStartedAt: Date | null;
    problemId: string;
  }) {
    const existingAccepted = await this.prisma.submission.count({
      where: {
        contestId: input.contestId,
        userId: input.userId,
        problemId: input.problemId,
        verdict: 'ACCEPTED',
      },
    });

    if (existingAccepted > 1) {
      return this.getContestLeaderboard(input.contestId);
    }

    const penaltySeconds = input.contestStartedAt
      ? Math.max(0, Math.floor((input.submittedAt.getTime() - input.contestStartedAt.getTime()) / 1000))
      : 0;

    await this.prisma.contestParticipant.update({
      where: {
        contestId_userId: {
          contestId: input.contestId,
          userId: input.userId,
        },
      },
      data: {
        score: { increment: 100 },
        penaltySeconds: { increment: penaltySeconds },
      },
    });

    const entries = await this.getContestLeaderboard(input.contestId);

    await this.persistRanks(input.contestId, entries);

    return entries;
  }

  async applySubmissionPenalty(input: {
    contestId: string;
    userId: string;
    verdict: SubmissionVerdict;
  }) {
    if (input.verdict === 'ACCEPTED' || input.verdict === 'PENDING' || input.verdict === 'RUNNING') {
      return this.getContestLeaderboard(input.contestId);
    }

    await this.prisma.contestParticipant.update({
      where: {
        contestId_userId: {
          contestId: input.contestId,
          userId: input.userId,
        },
      },
      data: {
        penaltySeconds: {
          increment: WRONG_SUBMISSION_PENALTY_SECONDS,
        },
      },
    });

    const entries = await this.getContestLeaderboard(input.contestId);
    await this.persistRanks(input.contestId, entries);
    return entries;
  }

  private async persistRanks(
    contestId: string,
    entries: Array<{ userId: string; rank: number }>,
  ) {
    await Promise.all(
      entries.map((entry) =>
        this.prisma.contestParticipant.update({
          where: {
            contestId_userId: {
              contestId,
              userId: entry.userId,
            },
          },
          data: { rank: entry.rank },
        }),
      ),
    );
  }
}
