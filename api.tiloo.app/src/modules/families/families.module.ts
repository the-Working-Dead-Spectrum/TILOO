import { Module } from '@nestjs/common';
import { FamilyService } from './application/family.service.js';
import { FamilyController } from './presentation/family.controller.js';
import { PrismaFamilyRepository } from './infrastructure/prisma-family.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    FamilyService,
    PrismaService,
    { provide: 'FamilyRepository', useClass: PrismaFamilyRepository },
  ],
  controllers: [FamilyController],
  exports: [FamilyService],
})
export class FamiliesModule {}
