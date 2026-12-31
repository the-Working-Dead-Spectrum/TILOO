import { Module } from '@nestjs/common';
import { DeviceService } from './application/device.service.js';
import { DevicesController } from './presentation/devices.controller.js';
import { DevicePairingService } from './application/device-pairing.service.js';
import { DevicePairingController } from './presentation/device-pairing.controller.js';
import { PrismaDeviceRepository } from './infrastructure/prisma-device.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    DeviceService,
    DevicePairingService,
    PrismaService,
    { provide: 'DeviceRepository', useClass: PrismaDeviceRepository },
  ],
  controllers: [DevicesController, DevicePairingController],
  exports: [DeviceService],
})
export class DevicesModule {}
