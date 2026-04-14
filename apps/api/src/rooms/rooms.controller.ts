import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { CreateRoomDto, JoinRoomDto } from './dto';
import { RoomsService } from './rooms.service';

@UseGuards(JwtAuthGuard)
@Controller('rooms')
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateRoomDto) {
    return this.rooms.create(user.id, dto);
  }

  @Get(':code')
  findByCode(@Param('code') code: string) {
    return this.rooms.findByCode(code);
  }

  @Post(':code/join')
  join(@Param('code') code: string, @CurrentUser() user: { id: string }, @Body() dto: JoinRoomDto) {
    return this.rooms.join(code, user.id, dto);
  }

  @Post(':code/leave')
  leave(@Param('code') code: string, @CurrentUser() user: { id: string }) {
    return this.rooms.leave(code, user.id);
  }

  @Post(':code/start')
  start(@Param('code') code: string, @CurrentUser() user: { id: string }) {
    return this.rooms.start(code, user.id);
  }
}
