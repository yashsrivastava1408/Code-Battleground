import { Difficulty } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class JoinMatchmakingDto {
  @IsEnum(Difficulty)
  difficulty: Difficulty;

  @IsOptional()
  @IsString()
  topic?: string;

  @IsInt()
  @Min(2)
  @Max(50)
  roomSize: number;
}
