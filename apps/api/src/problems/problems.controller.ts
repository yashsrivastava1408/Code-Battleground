import { Controller, Get, Param, Query } from '@nestjs/common';
import { Difficulty } from '@prisma/client';
import { ProblemsService } from './problems.service';

@Controller('problems')
export class ProblemsController {
  constructor(private readonly problems: ProblemsService) {}

  @Get()
  findMany(
    @Query('difficulty') difficulty?: Difficulty,
    @Query('topic') topic?: string,
    @Query('search') search?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.problems.findMany({
      difficulty,
      topic,
      search,
      skip: Number(skip) || 0,
      take: Number(take) || 30,
    });
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.problems.findBySlug(slug);
  }
}
