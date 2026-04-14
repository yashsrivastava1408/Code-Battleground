import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../common/admin.guard';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateProblemDto, UpdateProblemDto } from './admin-problems.dto';

@Controller('admin/problems')
@UseGuards(AdminGuard)
export class AdminProblemsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.problem.findMany({
      include: {
        _count: {
          select: { testCases: true, contestProblems: true, submissions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.problem.findUniqueOrThrow({
      where: { id },
      include: { testCases: true },
    });
  }

  @Post()
  async create(@Body() dto: CreateProblemDto) {
    return this.prisma.problem.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        difficulty: dto.difficulty,
        description: dto.description,
        inputFormat: dto.inputFormat,
        outputFormat: dto.outputFormat,
        constraints: dto.constraints,
        topicTags: dto.topicTags,
        starterCode: dto.starterCode,
        timeLimitMs: dto.timeLimitMs,
        memoryLimitMb: dto.memoryLimitMb,
        testCases: {
          create: dto.testCases.map((tc) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden ?? true,
            weight: tc.weight ?? 1,
          })),
        },
      },
      include: {
        testCases: true,
      },
    });
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProblemDto) {
    return this.prisma.problem.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.difficulty !== undefined && { difficulty: dto.difficulty }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.inputFormat !== undefined && { inputFormat: dto.inputFormat }),
        ...(dto.outputFormat !== undefined && { outputFormat: dto.outputFormat }),
        ...(dto.constraints !== undefined && { constraints: dto.constraints }),
        ...(dto.topicTags !== undefined && { topicTags: dto.topicTags }),
        ...(dto.starterCode !== undefined && { starterCode: dto.starterCode }),
        ...(dto.timeLimitMs !== undefined && { timeLimitMs: dto.timeLimitMs }),
        ...(dto.memoryLimitMb !== undefined && { memoryLimitMb: dto.memoryLimitMb }),
      },
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.prisma.problem.delete({ where: { id } });
    return { deleted: true };
  }
}
