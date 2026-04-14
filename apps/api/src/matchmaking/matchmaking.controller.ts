import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { JoinMatchmakingDto } from './dto';
import { MatchmakingService } from './matchmaking.service';

@UseGuards(JwtAuthGuard)
@Controller('matchmaking')
export class MatchmakingController {
  constructor(private readonly matchmaking: MatchmakingService) {}

  @Post('join')
  join(@CurrentUser() user: { id: string }, @Body() dto: JoinMatchmakingDto) {
    return this.matchmaking.join(user.id, dto);
  }

  @Post('leave')
  leave(@CurrentUser() user: { id: string }, @Body() dto: JoinMatchmakingDto) {
    return this.matchmaking.leave(user.id, dto);
  }
}
