import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RoomStatus } from '@prisma/client';
import { hash, verify } from 'argon2';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../common/prisma/prisma.service';
import { ContestsService } from '../contests/contests.service';
import { CreateRoomDto, JoinRoomDto } from './dto';

@Injectable()
export class RoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly contests: ContestsService,
  ) {}

  async create(hostUserId: string, dto: CreateRoomDto) {
    const room = await this.prisma.room.create({
      data: {
        code: nanoid(8).toUpperCase(),
        hostUserId,
        maxPlayers: dto.maxPlayers,
        topic: dto.topic,
        difficulty: dto.difficulty,
        passwordHash: dto.password ? await hash(dto.password) : undefined,
        members: {
          create: { userId: hostUserId },
        },
      },
      include: this.roomInclude(),
    });

    return room;
  }

  async findByCode(code: string) {
    const room = await this.prisma.room.findUnique({
      where: { code: code.toUpperCase() },
      include: this.roomInclude(),
    });

    if (!room) {
      throw new NotFoundException('Room not found.');
    }

    return room;
  }

  async join(code: string, userId: string, dto: JoinRoomDto) {
    const room = await this.findByCode(code);

    if (room.passwordHash && !(await verify(room.passwordHash, dto.password ?? ''))) {
      throw new ForbiddenException('Invalid room password.');
    }

    if (room.members.length >= room.maxPlayers) {
      throw new ForbiddenException('Room is full.');
    }

    await this.prisma.roomMember.upsert({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId,
        },
      },
      update: {},
      create: {
        roomId: room.id,
        userId,
      },
    });

    return this.findByCode(code);
  }

  async leave(code: string, userId: string) {
    const room = await this.findByCode(code);

    await this.prisma.roomMember.deleteMany({
      where: {
        roomId: room.id,
        userId,
      },
    });

    return { status: 'LEFT' };
  }

  async start(code: string, userId: string) {
    const room = await this.findByCode(code);

    if (room.hostUserId !== userId) {
      throw new ForbiddenException('Only the host can start this room.');
    }

    const contest = await this.contests.create({
      mode: 'PRIVATE_ROOM',
      userIds: room.members.map((member) => member.userId),
      difficulty: room.difficulty ?? 'EASY',
    });

    return this.prisma.room.update({
      where: { id: room.id },
      data: {
        status: RoomStatus.ACTIVE,
        contestId: contest.id,
      },
      include: this.roomInclude(),
    });
  }

  private roomInclude() {
    return {
      host: {
        select: { id: true, username: true, rating: true },
      },
      members: {
        include: {
          user: {
            select: { id: true, username: true, rating: true },
          },
        },
        orderBy: { joinedAt: 'asc' },
      },
      contest: true,
    } satisfies Prisma.RoomInclude;
  }
}

function nanoid(size: number) {
  return randomBytes(size).toString('base64url').slice(0, size);
}
