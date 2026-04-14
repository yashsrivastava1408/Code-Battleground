import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma, RoomStatus } from '@prisma/client';
import { hash, verify } from 'argon2';
import { randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma/prisma.service';
import { ContestsService } from '../contests/contests.service';
import { CreateRoomDto, JoinRoomDto } from './dto';

@Injectable()
export class RoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly contests: ContestsService,
    private readonly config: ConfigService,
  ) {}

  async create(hostUserId: string, dto: CreateRoomDto) {
    const passwordHash = dto.password ? await hash(dto.password) : undefined;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const room = await this.prisma.room.create({
          data: {
            code: nanoid(8).toUpperCase(),
            hostUserId,
            maxPlayers: dto.maxPlayers,
            topic: dto.topic,
            difficulty: dto.difficulty,
            passwordHash,
            members: {
              create: { userId: hostUserId },
            },
          },
          include: this.roomInclude(),
        });

        return this.serializeRoom(room);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002' &&
          Array.isArray(error.meta?.target) &&
          error.meta.target.includes('code')
        ) {
          continue;
        }

        throw error;
      }
    }

    throw new ServiceUnavailableException('Could not allocate a unique room code. Please try again.');
  }

  async findByCode(code: string) {
    const room = await this.prisma.room.findUnique({
      where: { code: code.toUpperCase() },
      include: this.roomInclude(),
    });

    if (!room) {
      throw new NotFoundException('Room not found.');
    }

    return this.serializeRoom(room);
  }

  async join(code: string, userId: string, dto: JoinRoomDto) {
    const room = await this.findRoomRecord(code);

    if (room.status !== RoomStatus.WAITING) {
      throw new ForbiddenException('This room is no longer accepting new players.');
    }

    if (room.passwordHash && !(await verify(room.passwordHash, dto.password ?? ''))) {
      throw new ForbiddenException('Invalid room password.');
    }

    const isMember = room.members.some((member) => member.userId === userId);

    if (!isMember && room.members.length >= room.maxPlayers) {
      throw new ForbiddenException('Room is full.');
    }

    if (!isMember) {
      await this.prisma.roomMember.create({
        data: {
          roomId: room.id,
          userId,
        },
      });
    }

    return this.findByCode(code);
  }

  async leave(code: string, userId: string) {
    const room = await this.findRoomRecord(code);

    await this.prisma.roomMember.deleteMany({
      where: {
        roomId: room.id,
        userId,
      },
    });

    const remainingMembers = await this.prisma.roomMember.findMany({
      where: { roomId: room.id },
      orderBy: { joinedAt: 'asc' },
      select: { userId: true },
    });

    if (remainingMembers.length === 0) {
      await this.prisma.room.update({
        where: { id: room.id },
        data: { status: RoomStatus.CLOSED },
      });
      return { status: 'CLOSED' };
    }

    if (room.hostUserId === userId) {
      const nextHost = remainingMembers[0];
      await this.prisma.room.update({
        where: { id: room.id },
        data: { hostUserId: nextHost!.userId },
      });
    }

    return { status: 'LEFT' };
  }

  async start(code: string, userId: string) {
    const room = await this.findRoomRecord(code);

    if (room.hostUserId !== userId) {
      throw new ForbiddenException('Only the host can start this room.');
    }

    if (room.status !== RoomStatus.WAITING) {
      throw new ForbiddenException('This room has already started.');
    }

    if (room.members.length < 2) {
      throw new ForbiddenException('At least two players are required to start a room.');
    }

    const contest = await this.contests.create({
      mode: 'PRIVATE_ROOM',
      userIds: room.members.map((member) => member.userId),
      difficulty: room.difficulty ?? 'EASY',
    });

    const updatedRoom = await this.prisma.room.update({
      where: { id: room.id },
      data: {
        status: RoomStatus.ACTIVE,
        contestId: contest.id,
      },
      include: this.roomInclude(),
    });

    return this.serializeRoom(updatedRoom);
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

  private async findRoomRecord(code: string) {
    const room = await this.prisma.room.findUnique({
      where: { code: code.toUpperCase() },
      include: this.roomInclude(),
    });

    if (!room) {
      throw new NotFoundException('Room not found.');
    }

    return room;
  }

  private serializeRoom(room: Prisma.RoomGetPayload<{ include: ReturnType<RoomsService['roomInclude']> }>) {
    const { passwordHash, ...safeRoom } = room;
    const baseUrl = this.config.get<string>('WEB_APP_URL') ?? 'http://localhost:3000';

    return {
      ...safeRoom,
      hasPassword: Boolean(passwordHash),
      shareUrl: `${baseUrl.replace(/\/$/, '')}/rooms/${room.code}`,
    };
  }
}

function nanoid(size: number) {
  return randomBytes(size).toString('base64url').slice(0, size);
}
