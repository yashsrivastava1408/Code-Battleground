import { Controller, Get, Param, Patch, Body, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../common/admin.guard';
import { PrismaService } from '../common/prisma/prisma.service';

@Controller('admin/users')
@UseGuards(AdminGuard)
export class AdminUsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        rating: true,
        isAdmin: true,
        createdAt: true,
        _count: {
          select: { submissions: true, participations: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Patch(':id/role')
  async toggleAdmin(@Param('id') id: string, @Body('isAdmin') isAdmin: boolean) {
    return this.prisma.user.update({
      where: { id },
      data: { isAdmin },
      select: { id: true, username: true, isAdmin: true },
    });
  }
}
