import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsIn, IsInt, Min } from 'class-validator';

export class AppRuleDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  appName: string;

  @ApiPropertyOptional()
  packageName?: string;

  @ApiProperty({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'] })
  state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  dailyLimit?: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CreateAppRuleDto {
  @ApiProperty()
  @IsString()
  childId: string;

  @ApiProperty()
  @IsString()
  policyId: string;

  @ApiProperty()
  @IsString()
  appName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  packageName?: string;

  @ApiProperty({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'], default: 'BLOCKED' })
  @IsOptional()
  @IsIn(['ALLOWED', 'BLOCKED', 'LIMITED'])
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  dailyLimit?: number;
}

export class UpdateAppRuleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  appName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  packageName?: string;

  @ApiPropertyOptional({ enum: ['ALLOWED', 'BLOCKED', 'LIMITED'] })
  @IsOptional()
  @IsIn(['ALLOWED', 'BLOCKED', 'LIMITED'])
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  dailyLimit?: number;
}

export class InstalledAppDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  deviceId: string;

  @ApiProperty()
  appName: string;

  @ApiProperty()
  packageName: string;

  @ApiProperty()
  isLaunchable: boolean;

  @ApiProperty()
  firstSeenAt: Date;

  @ApiProperty()
  lastSeenAt: Date;
}

export class UpsertInstalledAppDto {
  @ApiProperty()
  @IsString()
  deviceId: string;

  @ApiProperty()
  @IsString()
  appName: string;

  @ApiProperty()
  @IsString()
  packageName: string;

  @ApiPropertyOptional()
  @IsOptional()
  isLaunchable?: boolean;
}
