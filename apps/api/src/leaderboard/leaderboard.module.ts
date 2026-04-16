import { Module } from '@nestjs/common';
import { LeaderboardController } from './leaderboard.controller';
import { GlobalLeaderboardController } from './global-leaderboard.controller';
import { LeaderboardGateway } from './leaderboard.gateway';
import { LeaderboardService } from './leaderboard.service';

@Module({
  controllers: [LeaderboardController, GlobalLeaderboardController],
  providers: [LeaderboardService, LeaderboardGateway],
  exports: [LeaderboardService, LeaderboardGateway],
})
export class LeaderboardModule {}
