import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ContestSubmissionsController } from './contest-submissions.controller';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService, SUBMISSION_QUEUE } from './submissions.service';

@Module({
  imports: [BullModule.registerQueue({ name: SUBMISSION_QUEUE })],
  controllers: [SubmissionsController, ContestSubmissionsController],
  providers: [SubmissionsService],
  exports: [SubmissionsService, BullModule],
})
export class SubmissionsModule {}
