var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ActivitiesService } from './application/activities.service.js';
import { ActivitiesController } from './presentation/activities.controller.js';
import { PrismaActivityRepository } from './infrastructure/prisma-activities.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let ActivitiesModule = class ActivitiesModule {
};
ActivitiesModule = __decorate([
    Module({
        providers: [
            ActivitiesService,
            PrismaService,
            { provide: 'ActivityRepository', useClass: PrismaActivityRepository },
        ],
        controllers: [ActivitiesController],
        exports: [ActivitiesService],
    })
], ActivitiesModule);
export { ActivitiesModule };
//# sourceMappingURL=activities.module.js.map