import { Injectable, Logger } from '@nestjs/common';
import { ContestMode } from '@prisma/client';
import { PrismaService } from './prisma/prisma.service';

const K = 32;

@Injectable()
export class RatingService {
  private readonly logger = new Logger(RatingService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Apply Elo-style rating changes for all participants once a contest ends.
   * Only matchmaking contests affect ratings; private rooms are for fun.
   */
  async applyRatingChanges(contestId: string) {
    const contest = await this.prisma.contest.findUnique({
      where: { id: contestId },
      include: {
        participants: {
          include: {
            user: { select: { id: true, rating: true } },
          },
          orderBy: [{ score: 'desc' }, { penaltySeconds: 'asc' }],
        },
      },
    });

    if (!contest) {
      this.logger.warn(`Contest ${contestId} not found for rating update.`);
      return;
    }

    if (contest.mode !== ContestMode.MATCHMAKING) {
      this.logger.log(`Skipping rating update for non-matchmaking contest ${contestId}.`);
      return;
    }

    const participants = contest.participants;
    const n = participants.length;

    if (n < 2) {
      this.logger.log(`Skipping rating update — fewer than 2 participants in ${contestId}.`);
      return;
    }

    // Assign ranks based on sorted order (already sorted by score desc, penalty asc)
    const ranked = participants.map((p, index) => ({
      ...p,
      rank: index + 1,
    }));

    // Calculate expected and actual scores, then Elo delta
    const deltas: Array<{ userId: string; delta: number }> = [];

    for (const player of ranked) {
      let expectedScore = 0;

      for (const opponent of ranked) {
        if (opponent.userId === player.userId) continue;
        const qPlayer = Math.pow(10, player.user.rating / 400);
        const qOpponent = Math.pow(10, opponent.user.rating / 400);
        expectedScore += qPlayer / (qPlayer + qOpponent);
      }

      // Actual score: number of opponents beaten + 0.5 * tied
      let actualScore = 0;
      for (const opponent of ranked) {
        if (opponent.userId === player.userId) continue;
        if (player.rank < opponent.rank) {
          actualScore += 1;
        } else if (player.rank === opponent.rank) {
          actualScore += 0.5;
        }
      }

      const delta = Math.round((K * (actualScore - expectedScore)) / (n - 1));
      deltas.push({ userId: player.userId, delta });
    }

    // Apply rating changes in a transaction
    await this.prisma.$transaction(
      deltas.map(({ userId, delta }) =>
        this.prisma.user.update({
          where: { id: userId },
          data: { rating: { increment: delta } },
        }),
      ),
    );

    // Store ratingDelta on each participant record
    await this.prisma.$transaction(
      deltas.map(({ userId, delta }) =>
        this.prisma.contestParticipant.update({
          where: {
            contestId_userId: { contestId, userId },
          },
          data: { ratingDelta: delta },
        }),
      ),
    );

    this.logger.log(
      `Applied rating changes for contest ${contestId}: ${deltas.map((d) => `${d.userId}=${d.delta > 0 ? '+' : ''}${d.delta}`).join(', ')}`,
    );

    return deltas;
  }
}
