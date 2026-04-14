import { Module } from '@nestjs/common';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { SubmissionsModule } from '../submissions/submissions.module';
import { EvaluationProcessor } from './evaluation.processor';
import { Judge0Service } from './judge0.service';

@Module({
  imports: [SubmissionsModule, LeaderboardModule],
  providers: [Judge0Service, EvaluationProcessor],
})
export class EvaluationModule {}
