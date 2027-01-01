import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DeviceSyncService } from '../application/device-sync.service.js';
import { DeviceTokenGuard } from '../../../shared/infrastructure/guards/device-token.guard.js';
import { DeviceUsageDto } from './dtos/device-usage.dto.js';
import { DeviceAvatarDto } from './dtos/device-avatar.dto.js';

// The device is identified by its token only, never by an id it sends.
@ApiTags('device')
@Controller('api/v1/device')
@UseGuards(DeviceTokenGuard)
export class DeviceSyncController {
  constructor(private readonly syncService: DeviceSyncService) {}

  @Get('sync')
  async sync(@Request() req: { device: { id: string } }) {
    return this.syncService.sync(req.device.id);
  }

  @Put('children/:childId/avatar')
  async avatar(
    @Request() req: { device: { id: string } },
    @Param('childId', ParseUUIDPipe) childId: string,
    @Body() dto: DeviceAvatarDto,
  ) {
    await this.syncService.setAvatar(req.device.id, childId, dto.avatar);
  }

  @Post('usage')
  async usage(@Request() req: { device: { id: string } }, @Body() dto: DeviceUsageDto) {
    await this.syncService.recordUsage(req.device.id, dto.childId, dto.date, dto.minutes);
  }
}
