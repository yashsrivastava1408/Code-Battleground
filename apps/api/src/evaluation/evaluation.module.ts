import { Module } from '@nestjs/common';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { SubmissionsModule } from '../submissions/submissions.module';
import { ContestsModule } from '../contests/contests.module';
import { EvaluationProcessor } from './evaluation.processor';
import { Judge0Service } from './judge0.service';

@Module({
  imports: [SubmissionsModule, LeaderboardModule, ContestsModule],
  providers: [Judge0Service, EvaluationProcessor],
})
export class EvaluationModule {}
