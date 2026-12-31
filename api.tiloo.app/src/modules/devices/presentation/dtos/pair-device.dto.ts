import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class PairDeviceDto {
  @ApiProperty({ example: 'K7M2QX' })
  @Matches(/^[A-Za-z0-9]{6}$/)
  code: string;

  @ApiProperty({ example: 'Tablette de Léo' })
  @IsString()
  @Length(1, 50)
  name: string;
}
