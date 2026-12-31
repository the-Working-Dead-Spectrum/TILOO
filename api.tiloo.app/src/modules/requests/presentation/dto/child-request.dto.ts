import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateChildRequestDto {
  @ApiPropertyOptional({ enum: ['TIME', 'APP', 'SITE'], default: 'TIME' })
  @IsOptional()
  @IsIn(['TIME', 'APP', 'SITE'])
  type?: string;

  @ApiPropertyOptional({ minimum: 1, description: 'Additional minutes in minutes' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  minutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetApp?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

export class ChildRequestDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  childName: string;

  @ApiProperty({ enum: ['TIME', 'APP', 'SITE'] })
  type: string;

  @ApiProperty({ enum: ['PENDING', 'APPROVED', 'DENIED', 'CANCELLED'] })
  status: string;

  @ApiPropertyOptional({ enum: ['APPROVED', 'DENIED', 'CANCELLED'] })
  decision?: string | null;

  @ApiPropertyOptional()
  minutes?: number | null;

  @ApiPropertyOptional()
  targetApp?: string | null;

  @ApiPropertyOptional()
  targetUrl?: string | null;

  @ApiPropertyOptional()
  note?: string | null;

  @ApiProperty()
  expiresAt: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  decidedAt?: Date | null;

  @ApiPropertyOptional()
  decidedBy?: string | null;
}