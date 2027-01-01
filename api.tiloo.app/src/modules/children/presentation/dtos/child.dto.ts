import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsString, IsOptional, IsIn, IsInt, Min } from 'class-validator';

export class ChildDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  pseudonym: string;

  @ApiPropertyOptional()
  avatar?: string;

  @ApiProperty()
  ageBand: string;

  @ApiProperty()
  language: string;

  @ApiPropertyOptional()
  profileCode?: string;

  @ApiProperty()
  dailyLimitMinutes: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CreateChildDto {
  @ApiProperty()
  @IsString()
  pseudonym: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ enum: ['3-5', '6-9', '10-13'] })
  @IsIn(['3-5', '6-9', '10-13'])
  ageBand: string;

  @ApiProperty({ default: 'fr' })
  @IsString()
  @IsOptional()
  language?: string;

  @ApiProperty({ minimum: 1, default: 120 })
  @IsInt()
  @Min(1)
  @IsOptional()
  dailyLimitMinutes?: number;
}

export class UpdateChildDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pseudonym?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({ enum: ['3-5', '6-9', '10-13'] })
  @IsOptional()
  @IsIn(['3-5', '6-9', '10-13'])
  ageBand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ minimum: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  dailyLimitMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
