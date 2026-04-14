import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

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

  async applyAcceptedSubmission(input: {
    contestId: string;
    userId: string;
    submittedAt: Date;
    contestStartedAt: Date | null;
  }) {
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

    await Promise.all(
      entries.map((entry) =>
        this.prisma.contestParticipant.update({
          where: {
            contestId_userId: {
              contestId: input.contestId,
              userId: entry.userId,
            },
          },
          data: { rank: entry.rank },
        }),
      ),
    );

    return entries;
  }
}
