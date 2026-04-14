import { Controller, Get, Param } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('contests/:contestId/leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  findByContest(@Param('contestId') contestId: string) {
    return this.leaderboard.getContestLeaderboard(contestId);
  }
}
