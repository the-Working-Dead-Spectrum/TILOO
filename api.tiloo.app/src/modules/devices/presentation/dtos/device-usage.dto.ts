import { IsInt, IsUUID, Matches, Max, Min } from 'class-validator';

export class DeviceUsageDto {
  @IsUUID()
  childId: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @IsInt()
  @Min(0)
  @Max(1440)
  minutes: number;
}
