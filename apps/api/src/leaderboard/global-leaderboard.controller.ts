import { Controller, Get } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('leaderboard')
export class GlobalLeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get('global')
  getGlobal() {
    return this.leaderboard.getGlobalLeaderboard();
  }
}
