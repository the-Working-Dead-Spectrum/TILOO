var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { EducationService } from './application/education.service.js';
import { EducationController } from './presentation/education.controller.js';
import { PrismaContentRepository, PrismaContentProgressRepository } from './infrastructure/prisma-education.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let EducationModule = class EducationModule {
};
EducationModule = __decorate([
    Module({
        providers: [
            EducationService,
            PrismaService,
            { provide: 'ContentRepository', useClass: PrismaContentRepository },
            { provide: 'ContentProgressRepository', useClass: PrismaContentProgressRepository },
        ],
        controllers: [EducationController],
        exports: [EducationService],
    })
], EducationModule);
export { EducationModule };
//# sourceMappingURL=education.module.js.map