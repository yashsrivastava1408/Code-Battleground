import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContestsService } from './contests.service';
import { CreateContestDto } from './dto';

@Controller('contests')
export class ContestsController {
  constructor(private readonly contests: ContestsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateContestDto) {
    return this.contests.create({
      mode: 'PRACTICE',
      userIds: [user.id],
      problemId: dto.problemId,
      difficulty: dto.difficulty,
      durationSeconds: dto.durationSeconds,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contests.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/end')
  end(@Param('id') id: string) {
    return this.contests.end(id);
  }
}
