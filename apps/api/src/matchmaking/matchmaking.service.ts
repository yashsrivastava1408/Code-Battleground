import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContestMode } from '@prisma/client';
import Redis from 'ioredis';
import { ContestsService } from '../contests/contests.service';
import { JoinMatchmakingDto } from './dto';
import { MatchmakingGateway } from './matchmaking.gateway';

@Injectable()
export class MatchmakingService {
  private readonly redis: Redis;

  constructor(
    config: ConfigService,
    private readonly contests: ContestsService,
    private readonly gateway: MatchmakingGateway,
  ) {
    this.redis = new Redis(config.get<string>('REDIS_URL') ?? 'redis://localhost:6379');
  }

  async join(userId: string, dto: JoinMatchmakingDto) {
    const key = this.queueKey(dto);

    await this.redis.sadd(key, userId);
    const size = await this.redis.scard(key);

    if (size < dto.roomSize) {
      return { status: 'WAITING', queueSize: size };
    }

    const userIds = await this.redis.spop(key, dto.roomSize);
    const contest = await this.contests.create({
      mode: ContestMode.MATCHMAKING,
      userIds,
      difficulty: dto.difficulty,
    });

    this.gateway.emitMatchFound(userIds, contest.id);

    return { status: 'MATCHED', contest };
  }

  async leave(userId: string, dto: JoinMatchmakingDto) {
    await this.redis.srem(this.queueKey(dto), userId);
    return { status: 'LEFT' };
  }

  private queueKey(dto: JoinMatchmakingDto) {
    return ['matchmaking', dto.difficulty, dto.topic ?? 'any'].join(':');
  }
}
