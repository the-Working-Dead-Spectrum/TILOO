import { Module } from '@nestjs/common';
import { AdministrationService } from './application/administration.service.js';
import { AdministrationController } from './presentation/administration.controller.js';
import { PrismaAdminRepository } from './infrastructure/prisma-administration.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    AdministrationService,
    PrismaService,
    { provide: 'AdminRepository', useClass: PrismaAdminRepository },
  ],
  controllers: [AdministrationController],
  exports: [AdministrationService],
})
export class AdministrationModule {}
