import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsUUID, IsObject } from 'class-validator';

export class SyncEventDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  deviceId: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  occurredAt: Date;

  @ApiProperty()
  schemaVersion: string;

  @ApiProperty()
  @IsObject()
  payload: any;

  @ApiPropertyOptional()
  processedAt?: Date;

  @ApiProperty()
  createdAt: Date;
}

export class CreateSyncEventDto {
  @ApiProperty()
  @IsUUID()
  deviceId: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsDateString()
  occurredAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  schemaVersion?: string;

  @ApiProperty()
  @IsObject()
  payload: any;
}

export class OutboxDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  aggregateType: string;

  @ApiProperty()
  aggregateId: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  @IsObject()
  payload: any;

  @ApiProperty()
  published: boolean;

  @ApiPropertyOptional()
  publishedAt?: Date;

  @ApiProperty()
  createdAt: Date;
}

export class CreateOutboxDto {
  @ApiProperty()
  @IsString()
  aggregateType: string;

  @ApiProperty()
  @IsString()
  aggregateId: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  payload: any;
}
