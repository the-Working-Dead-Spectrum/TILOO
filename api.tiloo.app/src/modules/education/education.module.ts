import { Module } from '@nestjs/common';
import { EducationService } from './application/education.service.js';
import { EducationController } from './presentation/education.controller.js';
import { PrismaContentRepository, PrismaContentProgressRepository } from './infrastructure/prisma-education.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
import { AdministrationModule } from '../administration/administration.module.js';

@Module({
  imports: [AdministrationModule],
  providers: [
    EducationService,
    PrismaService,
    { provide: 'ContentRepository', useClass: PrismaContentRepository },
    { provide: 'ContentProgressRepository', useClass: PrismaContentProgressRepository },
  ],
  controllers: [EducationController],
  exports: [EducationService],
})
export class EducationModule {}
