import { Module } from '@nestjs/common';
import { DeviceService } from './application/device.service.js';
import { DevicesController } from './presentation/devices.controller.js';
import { PrismaDeviceRepository } from './infrastructure/prisma-device.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    DeviceService,
    PrismaService,
    { provide: 'DeviceRepository', useClass: PrismaDeviceRepository },
  ],
  controllers: [DevicesController],
  exports: [DeviceService],
})
export class DevicesModule {}
