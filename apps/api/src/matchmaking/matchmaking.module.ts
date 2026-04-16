import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ContestsModule } from '../contests/contests.module';
import { AuthModule } from '../auth/auth.module';
import { MatchmakingController } from './matchmaking.controller';
import { MatchmakingService } from './matchmaking.service';
import { MatchmakingGateway } from './matchmaking.gateway';

@Module({
  imports: [ConfigModule, ContestsModule, AuthModule],
  controllers: [MatchmakingController],
  providers: [MatchmakingService, MatchmakingGateway],
  exports: [MatchmakingService, MatchmakingGateway],
})
export class MatchmakingModule {}
