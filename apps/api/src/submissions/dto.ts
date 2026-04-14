import { Language } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSubmissionDto {
  @IsString()
  problemId: string;

  @IsOptional()
  @IsString()
  contestId?: string;

  @IsEnum(Language)
  language: Language;

  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  code: string;
}
