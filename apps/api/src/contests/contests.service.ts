import { Injectable, NotFoundException } from '@nestjs/common';
import { ContestMode, ContestStatus, Difficulty, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { RatingService } from '../common/rating.service';
import { LeaderboardGateway } from '../leaderboard/leaderboard.gateway';

@Injectable()
export class ContestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rating: RatingService,
    private readonly gateway: LeaderboardGateway,
  ) {}

  async create(input: {
    mode: ContestMode;
    userIds: string[];
    problemId?: string;
    difficulty?: Difficulty;
    durationSeconds?: number;
  }) {
    const problem =
      input.problemId !== undefined
        ? await this.prisma.problem.findUnique({ where: { id: input.problemId } })
        : await this.prisma.problem.findFirst({
            where: {
              difficulty: input.difficulty,
              testCases: {
                some: {},
              },
            },
            orderBy: { createdAt: 'asc' },
          });

    if (!problem) {
      throw new NotFoundException('No problem found for this contest.');
    }

    const testCaseCount = await this.prisma.testCase.count({
      where: { problemId: problem.id },
    });

    if (testCaseCount === 0) {
      throw new NotFoundException('Selected problem is imported but does not have judge data yet.');
    }

    return this.prisma.contest.create({
      data: {
        mode: input.mode,
        status: ContestStatus.ACTIVE,
        startsAt: new Date(),
        durationSeconds: input.durationSeconds ?? 1800,
        problems: {
          create: {
            problemId: problem.id,
            orderIndex: 0,
          },
        },
        participants: {
          create: input.userIds.map((userId) => ({ userId })),
        },
      },
      include: this.contestInclude(),
    });
  }

  async findOne(id: string) {
    const contest = await this.prisma.contest.findUnique({
      where: { id },
      include: this.contestInclude(),
    });

    if (!contest) {
      throw new NotFoundException('Contest not found.');
    }

    return contest;
  }

  async end(id: string) {
    const contest = await this.prisma.contest.update({
      where: { id },
      data: {
        status: ContestStatus.ENDED,
        endsAt: new Date(),
      },
      include: this.contestInclude(),
    });

    // Apply Elo rating changes (only for matchmaking contests)
    await this.rating.applyRatingChanges(id);

    // Notify all connected clients that the contest has ended
    this.gateway.emitContestEnded(id);

    return contest;
  }

  async startGracePeriod(id: string, winner: { id: string; username: string }) {
    const contest = await this.prisma.contest.findUnique({
      where: { id },
      include: { participants: true },
    });

    if (!contest || contest.status !== ContestStatus.ACTIVE) return;
    if (contest.mode === ContestMode.PRACTICE) {
       // Solo practice ends instantly
       return this.end(id);
    }

    // Check if the match is already closing (don't reset the timer)
    // We can check if endsAt would be sooner than 3 mins already, but 180s is our standard grace.
    const expiresAt = new Date(Date.now() + 180 * 1000); 
    const startsAt = contest.startsAt ?? new Date();
    const durationSeconds = Math.floor((expiresAt.getTime() - startsAt.getTime()) / 1000);

    await this.prisma.contest.update({
      where: { id },
      data: {
        durationSeconds,
      },
    });

    this.gateway.emitWinnerFound(id, winner, expiresAt);

    // Schedule the definitive end
    setTimeout(() => {
       void this.end(id).catch(err => console.error(`Failed to end contest ${id} after grace:`, err));
    }, 180 * 1000);
  }

  private contestInclude() {
    return {
      problems: {
        include: {
          problem: {
            include: {
              testCases: {
                where: { isHidden: false },
                select: {
                  id: true,
                  input: true,
                  expectedOutput: true,
                },
              },
            },
          },
        },
      },
      participants: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              rating: true,
            },
          },
        },
        orderBy: [{ rank: 'asc' }, { joinedAt: 'asc' }],
      },
    } satisfies Prisma.ContestInclude;
  }
}
