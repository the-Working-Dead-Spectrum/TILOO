import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { DevicePairingService } from '../application/device-pairing.service.js';
import { PairDeviceDto } from './dtos/pair-device.dto.js';

// Deliberately unauthenticated, hence the strict rate limit.
@ApiTags('devices')
@Controller('api/v1/devices')
export class DevicePairingController {
  constructor(private readonly pairingService: DevicePairingService) {}

  @Post('pair')
  @Throttle({
    short: { limit: 2, ttl: 1000 },
    medium: { limit: 5, ttl: 60000 },
    long: { limit: 20, ttl: 600000 },
  })
  @ApiOperation({ summary: 'Pair a device using a family code' })
  async pair(@Body() dto: PairDeviceDto) {
    return this.pairingService.redeem(dto.code, dto.name);
  }
}
