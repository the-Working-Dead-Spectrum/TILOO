import { Module } from '@nestjs/common';
import { SynchronizationService } from './application/synchronization.service.js';
import { SynchronizationController } from './presentation/synchronization.controller.js';
import { PrismaSyncEventRepository, PrismaOutboxRepository } from './infrastructure/prisma-synchronization.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    SynchronizationService,
    PrismaService,
    { provide: 'SyncEventRepository', useClass: PrismaSyncEventRepository },
    { provide: 'OutboxRepository', useClass: PrismaOutboxRepository },
  ],
  controllers: [SynchronizationController],
  exports: [SynchronizationService],
})
export class SynchronizationModule {}
