import { Difficulty } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateContestDto {
  @IsOptional()
  @IsString()
  problemId?: string;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsOptional()
  @IsInt()
  @Min(300)
  @Max(7200)
  durationSeconds?: number;
}
