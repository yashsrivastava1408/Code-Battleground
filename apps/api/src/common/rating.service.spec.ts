import { Test, TestingModule } from '@nestjs/testing';
import { ContestMode } from '@prisma/client';
import { RatingService } from './rating.service';
import { PrismaService } from './prisma/prisma.service';

describe('RatingService', () => {
  let service: RatingService;
  let prisma: PrismaService;

  const mockPrisma = {
    contest: {
      findUnique: jest.fn(),
    },
    user: {
      update: jest.fn(),
    },
    contestParticipant: {
      update: jest.fn(),
    },
    $transaction: jest.fn((promises) => Promise.all(promises)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<RatingService>(RatingService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('applyRatingChanges', () => {
    it('should calculate and apply Elo changes correctly for matchmaking contests', async () => {
      const contestId = 'test-contest';
      const mockContest = {
        id: contestId,
        mode: ContestMode.MATCHMAKING,
        participants: [
          {
            userId: 'user1',
            score: 100,
            penaltySeconds: 300,
            user: { id: 'user1', rating: 1000 },
          },
          {
            userId: 'user2',
            score: 0,
            penaltySeconds: 0,
            user: { id: 'user2', rating: 1000 },
          },
        ],
      };

      mockPrisma.contest.findUnique.mockResolvedValue(mockContest);

      const deltas = await service.applyRatingChanges(contestId);

      // With K=32 and equal ratings:
      // Expected score for player 1 = 1 / (1 + 1) = 0.5
      // Actual score for player 1 = 1 (beat player 2)
      // Delta = 32 * (1 - 0.5) = +16
      
      expect(deltas).toEqual([
        { userId: 'user1', delta: 16 },
        { userId: 'user2', delta: -16 },
      ]);

      expect(mockPrisma.user.update).toHaveBeenCalledTimes(2);
      expect(mockPrisma.contestParticipant.update).toHaveBeenCalledTimes(2);
    });

    it('should skip update for non-matchmaking contests', async () => {
      const contestId = 'practice-contest';
      mockPrisma.contest.findUnique.mockResolvedValue({
        id: contestId,
        mode: ContestMode.PRACTICE,
      });

      const deltas = await service.applyRatingChanges(contestId);
      expect(deltas).toBeUndefined();
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it('should skip update if fewer than 2 participants', async () => {
      const contestId = 'empty-contest';
      mockPrisma.contest.findUnique.mockResolvedValue({
        id: contestId,
        mode: ContestMode.MATCHMAKING,
        participants: [{ userId: 'user1' }],
      });

      const deltas = await service.applyRatingChanges(contestId);
      expect(deltas).toBeUndefined();
    });
  });
});
