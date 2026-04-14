import { Module } from '@nestjs/common';
import { RatingModule } from '../common/rating.module';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { ContestsController } from './contests.controller';
import { ContestsService } from './contests.service';

@Module({
  imports: [RatingModule, LeaderboardModule],
  controllers: [ContestsController],
  providers: [ContestsService],
  exports: [ContestsService],
})
export class ContestsModule {}
