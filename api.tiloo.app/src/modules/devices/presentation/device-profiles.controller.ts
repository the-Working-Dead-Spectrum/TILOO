import {
  Controller,
  Get,
  Param,
  UseGuards,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/common';
import { DevicePairingService } from '../application/device-pairing.service.js';
import { DeviceTokenGuard } from '../../../shared/infrastructure/guards/device-token.guard.js';
import { ChildProfileDto } from './dtos/child-profile.dto.js';

@ApiTags('devices')
@Controller('api/v1/devices')
export class DeviceProfilesController {
  constructor(private readonly pairingService: DevicePairingService) {}

  @Get(':deviceId/profiles')
  @UseGuards(DeviceTokenGuard)
  @ApiOperation({ summary: 'Liste les profils enfants liés à un appareil' })
  @ApiResponse({ status: 200, type: [ChildProfileDto] })
  async getProfiles(@Param('deviceId') deviceId: string) {
    return this.pairingService.getDeviceProfiles(deviceId);
  }
}
