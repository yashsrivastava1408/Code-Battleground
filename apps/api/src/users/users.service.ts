import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        rating: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }

  async stats(id: string) {
    const [accepted, submissions, contests] = await Promise.all([
      this.prisma.submission.count({ where: { userId: id, verdict: 'ACCEPTED' } }),
      this.prisma.submission.count({ where: { userId: id } }),
      this.prisma.contestParticipant.count({ where: { userId: id } }),
    ]);

    return {
      accepted,
      submissions,
      contests,
      acceptanceRate: submissions === 0 ? 0 : Math.round((accepted / submissions) * 100),
    };
  }

  async matches(id: string, skip = 0, take = 20) {
    const [items, total] = await Promise.all([
      this.prisma.contestParticipant.findMany({
        where: { userId: id },
        include: {
          contest: {
            select: {
              id: true,
              mode: true,
              status: true,
              startsAt: true,
              endsAt: true,
              durationSeconds: true,
            },
          },
        },
        orderBy: { joinedAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.contestParticipant.count({ where: { userId: id } }),
    ]);

    return {
      items: items.map((p) => ({
        contestId: p.contestId,
        mode: p.contest.mode,
        status: p.contest.status,
        startsAt: p.contest.startsAt,
        endsAt: p.contest.endsAt,
        score: p.score,
        penaltySeconds: p.penaltySeconds,
        rank: p.rank,
        ratingDelta: p.ratingDelta,
        joinedAt: p.joinedAt,
      })),
      total,
    };
  }

  async solvedProblems(id: string) {
    const accepted = await this.prisma.submission.findMany({
      where: { userId: id, verdict: 'ACCEPTED' },
      select: {
        problem: {
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
          },
        },
      },
      distinct: ['problemId'],
      orderBy: { submittedAt: 'desc' },
    });

    return accepted.map((s) => s.problem);
  }
}
