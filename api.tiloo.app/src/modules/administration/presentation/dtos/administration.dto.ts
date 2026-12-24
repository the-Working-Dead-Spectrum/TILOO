import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class FamilyDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  name?: string;

  @ApiProperty()
  timezone: string;

  @ApiProperty()
  isSuspended: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class AdminFamilyFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isSuspended?: boolean;
}

export class AuditLogDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  familyId?: string;

  @ApiPropertyOptional()
  guardianId?: string;

  @ApiProperty()
  action: string;

  @ApiPropertyOptional()
  entity?: string;

  @ApiPropertyOptional()
  entityId?: string;

  @ApiPropertyOptional()
  details?: any;

  @ApiProperty()
  createdAt: Date;
}

export class AdminAuditFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  guardianId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional()
  @IsOptional()
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  endDate?: Date;
}
