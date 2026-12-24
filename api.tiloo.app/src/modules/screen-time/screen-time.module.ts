import { Module } from '@nestjs/common';
import { ScreenTimeService } from './application/screen-time.service.js';
import { ScreenTimeController } from './presentation/screen-time.controller.js';
import { PrismaTimeGrantRepository, PrismaUsageSessionRepository } from './infrastructure/prisma-screen-time.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    ScreenTimeService,
    PrismaService,
    { provide: 'TimeGrantRepository', useClass: PrismaTimeGrantRepository },
    { provide: 'UsageSessionRepository', useClass: PrismaUsageSessionRepository },
  ],
  controllers: [ScreenTimeController],
  exports: [ScreenTimeService],
})
export class ScreenTimeModule {}
