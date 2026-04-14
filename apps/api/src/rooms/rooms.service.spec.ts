import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ForbiddenException } from '@nestjs/common';
import { RoomStatus } from '@prisma/client';
import { RoomsService } from './rooms.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { ContestsService } from '../contests/contests.service';

jest.mock('argon2', () => ({
  hash: jest.fn().mockResolvedValue('hashed-room-password'),
  verify: jest.fn().mockResolvedValue(true),
}));

describe('RoomsService', () => {
  let service: RoomsService;

  const mockPrisma = {
    room: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    roomMember: {
      create: jest.fn(),
      deleteMany: jest.fn(),
      findMany: jest.fn(),
    },
  };

  const mockContests = {
    create: jest.fn(),
  };

  const mockConfig = {
    get: jest.fn().mockReturnValue('http://localhost:3000'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ContestsService, useValue: mockContests },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('hides passwordHash and exposes share metadata when fetching a room', async () => {
    mockPrisma.room.findUnique.mockResolvedValue({
      id: 'room-1',
      code: 'ABC12345',
      hostUserId: 'host-1',
      contestId: null,
      status: RoomStatus.WAITING,
      maxPlayers: 4,
      topic: 'arrays',
      difficulty: 'EASY',
      passwordHash: 'secret-hash',
      createdAt: new Date(),
      host: { id: 'host-1', username: 'host', rating: 1200 },
      members: [{ userId: 'host-1', user: { id: 'host-1', username: 'host', rating: 1200 } }],
      contest: null,
    });

    const room = await service.findByCode('abc12345');

    expect(room).not.toHaveProperty('passwordHash');
    expect(room.hasPassword).toBe(true);
    expect(room.shareUrl).toBe('http://localhost:3000/rooms/ABC12345');
  });

  it('prevents joining rooms that are already active', async () => {
    mockPrisma.room.findUnique.mockResolvedValue({
      id: 'room-1',
      code: 'ROOMCODE',
      hostUserId: 'host-1',
      contestId: 'contest-1',
      status: RoomStatus.ACTIVE,
      maxPlayers: 4,
      topic: null,
      difficulty: 'EASY',
      passwordHash: null,
      createdAt: new Date(),
      host: { id: 'host-1', username: 'host', rating: 1200 },
      members: [],
      contest: { id: 'contest-1' },
    });

    await expect(service.join('ROOMCODE', 'user-2', {})).rejects.toThrow(ForbiddenException);
    expect(mockPrisma.roomMember.create).not.toHaveBeenCalled();
  });

  it('reassigns the host when the current host leaves and members remain', async () => {
    mockPrisma.room.findUnique.mockResolvedValue({
      id: 'room-1',
      code: 'ROOMCODE',
      hostUserId: 'host-1',
      contestId: null,
      status: RoomStatus.WAITING,
      maxPlayers: 4,
      topic: null,
      difficulty: 'EASY',
      passwordHash: null,
      createdAt: new Date(),
      host: { id: 'host-1', username: 'host', rating: 1200 },
      members: [
        { userId: 'host-1', user: { id: 'host-1', username: 'host', rating: 1200 } },
        { userId: 'user-2', user: { id: 'user-2', username: 'mate', rating: 1150 } },
      ],
      contest: null,
    });
    mockPrisma.roomMember.findMany.mockResolvedValue([{ userId: 'user-2' }]);

    const result = await service.leave('ROOMCODE', 'host-1');

    expect(result).toEqual({ status: 'LEFT' });
    expect(mockPrisma.room.update).toHaveBeenCalledWith({
      where: { id: 'room-1' },
      data: { hostUserId: 'user-2' },
    });
  });
});
