var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ApplicationService } from './application/application.service.js';
import { ApplicationsController, DeviceAppsController } from './presentation/applications.controller.js';
import { PrismaAppRuleRepository, PrismaInstalledAppRepository } from './infrastructure/prisma-application.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let ApplicationsModule = class ApplicationsModule {
};
ApplicationsModule = __decorate([
    Module({
        providers: [
            ApplicationService,
            PrismaService,
            { provide: 'AppRuleRepository', useClass: PrismaAppRuleRepository },
            { provide: 'InstalledAppRepository', useClass: PrismaInstalledAppRepository },
        ],
        controllers: [ApplicationsController, DeviceAppsController],
        exports: [ApplicationService],
    })
], ApplicationsModule);
export { ApplicationsModule };
//# sourceMappingURL=applications.module.js.map