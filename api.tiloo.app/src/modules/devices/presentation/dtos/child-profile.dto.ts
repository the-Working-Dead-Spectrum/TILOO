import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class ChildProfileDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  pseudonym: string;

  @ApiPropertyOptional()
  @IsString()
  avatar?: string;

  @ApiProperty()
  @IsString()
  ageBand: string;

  @ApiProperty()
  @IsString()
  language: string;

  @ApiProperty()
  @IsBoolean()
  isActive: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  dailyLimitMinutes?: number;
}
