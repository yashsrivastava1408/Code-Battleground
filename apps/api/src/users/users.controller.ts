import { Controller, Get, Param, Query } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.users.findOne(id);
  }

  @Get(':id/stats')
  stats(@Param('id') id: string) {
    return this.users.stats(id);
  }

  @Get(':id/matches')
  matches(
    @Param('id') id: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.users.matches(id, Number(skip) || 0, Number(take) || 20);
  }

  @Get(':id/solved')
  solved(@Param('id') id: string) {
    return this.users.solvedProblems(id);
  }
}
