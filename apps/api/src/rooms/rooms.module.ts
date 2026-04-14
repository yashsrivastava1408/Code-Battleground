import { Module } from '@nestjs/common';
import { ContestsModule } from '../contests/contests.module';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  imports: [ContestsModule],
  controllers: [RoomsController],
  providers: [RoomsService],
})
export class RoomsModule {}
