import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsDateString, IsObject } from 'class-validator';

export class ActivityDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  deviceId: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  occurredAt: Date;

  @ApiProperty()
  @IsObject()
  payload: any;

  @ApiProperty()
  createdAt: Date;
}

export class CreateActivityDto {
  @ApiProperty()
  @IsUUID()
  childId: string;

  @ApiProperty()
  @IsUUID()
  deviceId: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  occurredAt?: Date;

  @ApiProperty()
  @IsObject()
  payload: any;
}
