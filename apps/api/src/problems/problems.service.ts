import { Injectable, NotFoundException } from '@nestjs/common';
import { Difficulty, Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

const SUPPORTED_LANGUAGES = ['PYTHON', 'CPP', 'JAVA', 'JAVASCRIPT'] as const;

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
          starterCode: true,
          _count: {
            select: {
              testCases: true,
            },
          },
        },
        orderBy: [{ difficulty: 'asc' }, { title: 'asc' }],
        skip: filters.skip ?? 0,
        take: filters.take ?? 30,
      }),
      this.prisma.problem.count({ where }),
    ]);

    return {
      items: items.map((problem) => this.serializeProblemSummary(problem)),
      total,
    };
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
        _count: {
          select: {
            testCases: true,
          },
        },
      },
    });

    if (!problem) {
      throw new NotFoundException('Problem not found.');
    }

    return {
      ...problem,
      supportedLanguages: supportedLanguages(problem.starterCode),
      isJudgeReady: problem._count.testCases > 0,
    };
  }

  private serializeProblemSummary(
    problem: Prisma.ProblemGetPayload<{
      select: {
        id: true;
        title: true;
        slug: true;
        difficulty: true;
        topicTags: true;
        timeLimitMs: true;
        memoryLimitMb: true;
        starterCode: true;
        _count: { select: { testCases: true } };
      };
    }>,
  ) {
    const { starterCode, _count, ...rest } = problem;

    return {
      ...rest,
      supportedLanguages: supportedLanguages(starterCode),
      isJudgeReady: _count.testCases > 0,
    };
  }
}

function supportedLanguages(starterCode: Prisma.JsonValue) {
  if (!starterCode || typeof starterCode !== 'object' || Array.isArray(starterCode)) {
    return [...SUPPORTED_LANGUAGES];
  }

  const keys = new Set(Object.keys(starterCode));
  const available = SUPPORTED_LANGUAGES.filter((language) => keys.has(language));
  return available.length > 0 ? available : [...SUPPORTED_LANGUAGES];
}
