import { Module } from '@nestjs/common';
import { AuditService } from './application/audit.service.js';
import { AuditController } from './presentation/audit.controller.js';
import { PrismaAuditRepository } from './infrastructure/prisma-audit.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    AuditService,
    PrismaService,
    { provide: 'AuditRepository', useClass: PrismaAuditRepository },
  ],
  controllers: [AuditController],
  exports: [AuditService],
})
export class AuditModule {}
