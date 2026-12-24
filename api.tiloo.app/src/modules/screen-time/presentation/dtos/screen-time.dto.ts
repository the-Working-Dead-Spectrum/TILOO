import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, Min, IsDateString } from 'class-validator';

export class TimeGrantDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  grantedBy: string;

  @ApiProperty()
  @IsInt()
  @Min(0)
  minutes: number;

  @ApiProperty()
  @IsDateString()
  expiresAt: Date;

  @ApiProperty()
  isUsed: boolean;

  @ApiProperty()
  createdAt: Date;
}

export class CreateTimeGrantDto {
  @ApiProperty()
  @IsString()
  childId: string;

  @ApiProperty()
  @IsString()
  grantedBy: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  minutes: number;

  @ApiProperty()
  @IsDateString()
  expiresAt: Date;
}

export class UpdateTimeGrantDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  minutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  isUsed?: boolean;
}

export class UsageSessionDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  deviceId: string;

  @ApiPropertyOptional()
  appName?: string;

  @ApiProperty()
  startAt: Date;

  @ApiPropertyOptional()
  endAt?: Date;

  @ApiProperty()
  @IsInt()
  @Min(0)
  duration: number;

  @ApiProperty()
  createdAt: Date;
}

export class CreateUsageSessionDto {
  @ApiProperty()
  @IsString()
  childId: string;

  @ApiProperty()
  @IsString()
  deviceId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  appName?: string;

  @ApiProperty()
  @IsDateString()
  startAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endAt?: Date;

  @ApiProperty()
  @IsInt()
  @Min(0)
  duration: number;
}

export class UpdateUsageSessionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  duration?: number;
}
