import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

class TestCaseDto {
  @IsString()
  @IsNotEmpty()
  input: string;

  @IsString()
  @IsNotEmpty()
  expectedOutput: string;

  @IsBoolean()
  @IsOptional()
  isHidden?: boolean;

  @IsInt()
  @Min(1)
  @IsOptional()
  weight?: number;
}

export class CreateProblemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  slug: string;

  @IsEnum(Difficulty)
  difficulty: Difficulty;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  inputFormat: string;

  @IsString()
  @IsNotEmpty()
  outputFormat: string;

  @IsString()
  @IsNotEmpty()
  constraints: string;

  @IsArray()
  @IsString({ each: true })
  topicTags: string[];

  @IsObject()
  starterCode: Record<string, string>;

  @IsInt()
  @Min(100)
  @IsOptional()
  timeLimitMs?: number;

  @IsInt()
  @Min(16)
  @IsOptional()
  memoryLimitMb?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestCaseDto)
  testCases: TestCaseDto[];
}

export class UpdateProblemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  @IsOptional()
  title?: string;

  @IsEnum(Difficulty)
  @IsOptional()
  difficulty?: Difficulty;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  inputFormat?: string;

  @IsString()
  @IsOptional()
  outputFormat?: string;

  @IsString()
  @IsOptional()
  constraints?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  topicTags?: string[];

  @IsObject()
  @IsOptional()
  starterCode?: Record<string, string>;

  @IsInt()
  @Min(100)
  @IsOptional()
  timeLimitMs?: number;

  @IsInt()
  @Min(16)
  @IsOptional()
  memoryLimitMb?: number;
}
