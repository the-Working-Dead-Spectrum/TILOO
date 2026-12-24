var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { DeviceService } from './application/device.service.js';
import { DevicesController } from './presentation/devices.controller.js';
import { PrismaDeviceRepository } from './infrastructure/prisma-device.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let DevicesModule = class DevicesModule {
};
DevicesModule = __decorate([
    Module({
        providers: [
            DeviceService,
            PrismaService,
            { provide: 'DeviceRepository', useClass: PrismaDeviceRepository },
        ],
        controllers: [DevicesController],
        exports: [DeviceService],
    })
], DevicesModule);
export { DevicesModule };
//# sourceMappingURL=devices.module.js.map