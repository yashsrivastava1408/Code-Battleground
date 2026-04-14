import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import { ContestStatus } from '@prisma/client';
import { SubmissionsService, SUBMISSION_QUEUE } from './submissions.service';
import { PrismaService } from '../common/prisma/prisma.service';

describe('SubmissionsService', () => {
  let service: SubmissionsService;

  const mockPrisma = {
    problem: {
      findUnique: jest.fn(),
    },
    contest: {
      findUnique: jest.fn(),
    },
    submission: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  const mockQueue = {
    add: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmissionsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: getQueueToken(SUBMISSION_QUEUE), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<SubmissionsService>(SubmissionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('rejects submissions for missing problems', async () => {
    mockPrisma.problem.findUnique.mockResolvedValue(null);

    await expect(
      service.create('user-1', { problemId: 'problem-1', language: 'PYTHON', code: 'print(1)' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('rejects contest submissions from users outside the contest', async () => {
    mockPrisma.problem.findUnique.mockResolvedValue({ id: 'problem-1' });
    mockPrisma.contest.findUnique.mockResolvedValue({
      id: 'contest-1',
      status: ContestStatus.ACTIVE,
      participants: [],
      problems: [{ problemId: 'problem-1' }],
    });

    await expect(
      service.create('user-1', {
        contestId: 'contest-1',
        problemId: 'problem-1',
        language: 'PYTHON',
        code: 'print(1)',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects duplicate accepted submissions for the same contest problem', async () => {
    mockPrisma.problem.findUnique.mockResolvedValue({ id: 'problem-1' });
    mockPrisma.contest.findUnique.mockResolvedValue({
      id: 'contest-1',
      status: ContestStatus.ACTIVE,
      participants: [{ userId: 'user-1' }],
      problems: [{ problemId: 'problem-1' }],
    });
    mockPrisma.submission.findFirst.mockResolvedValue({ id: 'submission-accepted' });

    await expect(
      service.create('user-1', {
        contestId: 'contest-1',
        problemId: 'problem-1',
        language: 'PYTHON',
        code: 'print(1)',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('enqueues valid contest submissions', async () => {
    mockPrisma.problem.findUnique.mockResolvedValue({ id: 'problem-1' });
    mockPrisma.contest.findUnique.mockResolvedValue({
      id: 'contest-1',
      status: ContestStatus.ACTIVE,
      participants: [{ userId: 'user-1' }],
      problems: [{ problemId: 'problem-1' }],
    });
    mockPrisma.submission.findFirst.mockResolvedValue(null);
    mockPrisma.submission.create.mockResolvedValue({
      id: 'submission-1',
      userId: 'user-1',
      contestId: 'contest-1',
      problemId: 'problem-1',
      language: 'PYTHON',
      code: 'print(1)',
    });

    const result = await service.create('user-1', {
      contestId: 'contest-1',
      problemId: 'problem-1',
      language: 'PYTHON',
      code: 'print(1)',
    });

    expect(result.id).toBe('submission-1');
    expect(mockQueue.add).toHaveBeenCalledWith(
      'evaluate',
      { submissionId: 'submission-1' },
      expect.objectContaining({
        attempts: 2,
      }),
    );
  });
});
