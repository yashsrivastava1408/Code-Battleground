import { Injectable, NotFoundException } from '@nestjs/common';
import { Difficulty, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ProblemsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(filters: {
    difficulty?: Difficulty;
    topic?: string;
    search?: string;
    skip?: number;
    take?: number;
  }) {
    const where: Prisma.ProblemWhereInput = {
      difficulty: filters.difficulty,
      topicTags: filters.topic ? { has: filters.topic } : undefined,
      title: filters.search
        ? { contains: filters.search, mode: 'insensitive' }
        : undefined,
    };

    const [items, total] = await Promise.all([
      this.prisma.problem.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          difficulty: true,
          topicTags: true,
          timeLimitMs: true,
          memoryLimitMb: true,
        },
        orderBy: [{ difficulty: 'asc' }, { title: 'asc' }],
        skip: filters.skip ?? 0,
        take: filters.take ?? 30,
      }),
      this.prisma.problem.count({ where }),
    ]);

    return { items, total };
  }

  async findBySlug(slug: string) {
    const problem = await this.prisma.problem.findUnique({
      where: { slug },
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
    });

    if (!problem) {
      throw new NotFoundException('Problem not found.');
    }

    return problem;
  }
}
