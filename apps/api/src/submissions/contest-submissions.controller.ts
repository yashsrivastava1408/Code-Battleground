import { Controller, Get, Param } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';

@Controller('contests/:contestId/submissions')
export class ContestSubmissionsController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Get()
  findByContest(@Param('contestId') contestId: string) {
    return this.submissions.findByContest(contestId);
  }
}
