import { InjectQueue } from '@nestjs/bullmq';
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContestStatus } from '@prisma/client';
import { Queue } from 'bullmq';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateSubmissionDto } from './dto';

export const SUBMISSION_QUEUE = 'submissions';

@Injectable()
export class SubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(SUBMISSION_QUEUE) private readonly queue: Queue,
  ) {}

  async create(userId: string, dto: CreateSubmissionDto) {
    await this.ensureSubmissionAllowed(userId, dto);

    const submission = await this.prisma.submission.create({
      data: {
        userId,
        problemId: dto.problemId,
        contestId: dto.contestId,
        language: dto.language,
        code: dto.code,
      },
    });

    await this.queue.add(
      'evaluate',
      { submissionId: submission.id },
      {
        attempts: 2,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 1000,
        removeOnFail: 1000,
      },
    );

    return submission;
  }

  findOne(id: string) {
    return this.prisma.submission.findUnique({
      where: { id },
      include: {
        problem: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  findByContest(contestId: string) {
    return this.prisma.submission.findMany({
      where: { contestId },
      orderBy: { submittedAt: 'desc' },
      include: {
        user: {
          select: { id: true, username: true },
        },
        problem: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  private async ensureSubmissionAllowed(userId: string, dto: CreateSubmissionDto) {
    const problem = await this.prisma.problem.findUnique({
      where: { id: dto.problemId },
      select: {
        id: true,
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

    if (problem._count.testCases === 0) {
      throw new ConflictException(
        'This imported problem does not have judge data yet. Curate tests before allowing submissions.',
      );
    }

    if (!dto.contestId) {
      return;
    }

    const contest = await this.prisma.contest.findUnique({
      where: { id: dto.contestId },
      include: {
        participants: {
          where: { userId },
          select: { userId: true },
        },
        problems: {
          where: { problemId: dto.problemId },
          select: { problemId: true },
        },
      },
    });

    if (!contest) {
      throw new NotFoundException('Contest not found.');
    }

    if (contest.status !== ContestStatus.ACTIVE) {
      throw new ForbiddenException('This contest is not accepting submissions.');
    }

    if (contest.participants.length === 0) {
      throw new ForbiddenException('You are not a participant in this contest.');
    }

    if (contest.problems.length === 0) {
      throw new ForbiddenException('This problem is not part of the contest.');
    }

    const previousAccepted = await this.prisma.submission.findFirst({
      where: {
        userId,
        contestId: dto.contestId,
        problemId: dto.problemId,
        verdict: 'ACCEPTED',
      },
      select: { id: true },
    });

    if (previousAccepted) {
      throw new ConflictException('You have already solved this problem in the contest.');
    }
  }
}
