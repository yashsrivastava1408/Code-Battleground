import { Difficulty } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateRoomDto {
  @IsInt()
  @Min(2)
  @Max(50)
  maxPlayers: number;

  @IsOptional()
  @IsString()
  topic?: string;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsOptional()
  @IsString()
  @MinLength(4)
  password?: string;
}

export class JoinRoomDto {
  @IsOptional()
  @IsString()
  password?: string;
}
