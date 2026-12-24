import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsIn, IsUUID } from 'class-validator';

export class CommandDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  deviceId: string;

  @ApiProperty({ enum: ['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'] })
  type: string;

  @ApiProperty({ enum: ['PENDING', 'DELIVERED', 'APPLIED', 'FAILED', 'EXPIRED', 'CANCELLED'] })
  status: string;

  @ApiPropertyOptional()
  result?: string;

  @ApiProperty()
  expiresAt: Date;

  @ApiPropertyOptional()
  policyVersion?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CreateCommandDto {
  @ApiProperty()
  @IsString()
  deviceId: string;

  @ApiProperty({ enum: ['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'] })
  @IsString()
  @IsIn(['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'])
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  policyVersion?: string;
}

export class UpdateCommandDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['LOCK', 'UNLOCK', 'GRANT_TIME', 'POLICY_UPDATE'])
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['PENDING', 'DELIVERED', 'APPLIED', 'FAILED', 'EXPIRED', 'CANCELLED'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  result?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  policyVersion?: string;
}

export class CommandAckDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  commandId: string;

  @ApiProperty()
  deviceId: string;

  @ApiProperty()
  acknowledgedAt: Date;
}

export class CreateCommandAckDto {
  @ApiProperty()
  @IsUUID()
  commandId: string;

  @ApiProperty()
  @IsUUID()
  deviceId: string;
}
