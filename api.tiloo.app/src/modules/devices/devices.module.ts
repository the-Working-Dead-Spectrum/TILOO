import { Module } from '@nestjs/common';
import { DeviceService } from './application/device.service.js';
import { DevicesController } from './presentation/devices.controller.js';
import { DevicePairingService } from './application/device-pairing.service.js';
import { DevicePairingController } from './presentation/device-pairing.controller.js';
import { DeviceProfilesController } from './presentation/device-profiles.controller.js';
import { PrismaDeviceRepository } from './infrastructure/prisma-device.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
import { DeviceSyncService } from './application/device-sync.service.js';
import { DeviceSyncController } from './presentation/device-sync.controller.js';

@Module({
  providers: [
    DeviceService,
    DevicePairingService,
    DeviceSyncService,
    PrismaService,
    { provide: 'DeviceRepository', useClass: PrismaDeviceRepository },
  ],
  controllers: [DevicesController, DevicePairingController, DeviceProfilesController, DeviceSyncController],
  exports: [DeviceService],
})
export class DevicesModule {}
