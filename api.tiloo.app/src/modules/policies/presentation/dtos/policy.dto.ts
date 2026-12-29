import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsIn, IsInt, Min, IsNotEmpty } from 'class-validator';

export class PolicyDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  childId: string;

  @ApiProperty()
  familyId: string;

  @ApiProperty()
  version: number;

  @ApiProperty()
  status: string;

  @ApiPropertyOptional()
  publishedAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class UpdatePolicyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status?: string;
}

export class UpdatePolicyRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @IsIn(['DRAFT', 'PUBLISHED'])
  status: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  version: number;
}
