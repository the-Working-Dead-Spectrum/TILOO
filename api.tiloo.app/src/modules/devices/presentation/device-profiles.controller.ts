import { Controller, Get, NotFoundException, Param, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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
  async getProfiles(
    @Param('deviceId') deviceId: string,
    @Request() req: { device: { id: string } },
  ) {
    // A device may only read its own profiles.
    if (req.device.id !== deviceId) throw new NotFoundException('Device not found');
    return this.pairingService.getDeviceProfiles(deviceId);
  }
}
