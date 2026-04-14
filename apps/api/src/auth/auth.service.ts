import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import { hash, verify } from 'argon2';
import { PrismaService } from '../common/prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    try {
      const user = await this.prisma.user.create({
        data: {
          username: dto.username,
          email: dto.email.toLowerCase(),
          passwordHash: await hash(dto.password),
        },
        select: this.safeUserSelect(),
      });

      return this.withToken(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Username or email already exists.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user || !(await verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.withToken({
      id: user.id,
      username: user.username,
      email: user.email,
      rating: user.rating,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    });
  }

  private async withToken(user: {
    id: string;
    username: string;
    email: string;
    rating: number;
    avatarUrl: string | null;
    createdAt: Date;
  }) {
    const expiresIn = this.config.get<string>('JWT_EXPIRES_IN') ?? '7d';
    const jwtOptions: JwtSignOptions = {
      expiresIn: expiresIn as JwtSignOptions['expiresIn'],
    };

    const accessToken = await this.jwt.signAsync(
      {
        sub: user.id,
        email: user.email,
        username: user.username,
      },
      jwtOptions,
    );

    return { user, accessToken };
  }

  private safeUserSelect() {
    return {
      id: true,
      username: true,
      email: true,
      rating: true,
      avatarUrl: true,
      createdAt: true,
    } satisfies Prisma.UserSelect;
  }
}
