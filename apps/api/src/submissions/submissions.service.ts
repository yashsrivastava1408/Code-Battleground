import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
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
}
