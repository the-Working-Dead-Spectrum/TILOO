var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { AdministrationService } from './application/administration.service.js';
import { AdministrationController } from './presentation/administration.controller.js';
import { PrismaAdminRepository } from './infrastructure/prisma-administration.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let AdministrationModule = class AdministrationModule {
};
AdministrationModule = __decorate([
    Module({
        providers: [
            AdministrationService,
            PrismaService,
            { provide: 'AdminRepository', useClass: PrismaAdminRepository },
        ],
        controllers: [AdministrationController],
        exports: [AdministrationService],
    })
], AdministrationModule);
export { AdministrationModule };
//# sourceMappingURL=administration.module.js.map