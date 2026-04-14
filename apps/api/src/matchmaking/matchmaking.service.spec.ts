import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ContestMode } from '@prisma/client';
import { MatchmakingService } from './matchmaking.service';
import { ContestsService } from '../contests/contests.service';
import Redis from 'ioredis';

jest.mock('ioredis');

describe('MatchmakingService', () => {
  let service: MatchmakingService;
  let contests: ContestsService;
  let mockRedis: any;

  const mockContestsService = {
    create: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('redis://localhost:6379'),
  };

  beforeEach(async () => {
    mockRedis = {
      sadd: jest.fn(),
      scard: jest.fn(),
      spop: jest.fn(),
      srem: jest.fn(),
    };
    (Redis as unknown as jest.Mock).mockReturnValue(mockRedis);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchmakingService,
        { provide: ContestsService, useValue: mockContestsService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<MatchmakingService>(MatchmakingService);
    contests = module.get<ContestsService>(ContestsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('join', () => {
    const dto: any = { difficulty: 'EASY', roomSize: 2, topic: 'arrays' };

    it('should wait if the queue is not full', async () => {
      mockRedis.sadd.mockResolvedValue(1);
      mockRedis.scard.mockResolvedValue(1);

      const result = await service.join('user1', dto);

      expect(result).toEqual({ status: 'WAITING', queueSize: 1 });
      expect(mockRedis.sadd).toHaveBeenCalledWith('matchmaking:EASY:arrays', 'user1');
      expect(mockContestsService.create).not.toHaveBeenCalled();
    });

    it('should match and create a contest if the queue is full', async () => {
      mockRedis.sadd.mockResolvedValue(1);
      mockRedis.scard.mockResolvedValue(2);
      mockRedis.spop.mockResolvedValue(['user1', 'user2']);
      mockContestsService.create.mockResolvedValue({ id: 'contest-1' });

      const result = await service.join('user2', dto);

      expect(result.status).toBe('MATCHED');
      expect(result.contest).toEqual({ id: 'contest-1' });
      expect(mockContestsService.create).toHaveBeenCalledWith({
        mode: ContestMode.MATCHMAKING,
        userIds: ['user1', 'user2'],
        difficulty: 'EASY',
      });
    });
  });

  describe('leave', () => {
    it('should remove user from the specified queue', async () => {
      const dto: any = { difficulty: 'HARD', topic: 'dp' };
      mockRedis.srem.mockResolvedValue(1);

      const result = await service.leave('user1', dto);

      expect(result).toEqual({ status: 'LEFT' });
      expect(mockRedis.srem).toHaveBeenCalledWith('matchmaking:HARD:dp', 'user1');
    });
  });
});
