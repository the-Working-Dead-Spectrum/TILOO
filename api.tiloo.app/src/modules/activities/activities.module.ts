import { Module } from '@nestjs/common';
import { ActivitiesService } from './application/activities.service.js';
import { ActivitiesController } from './presentation/activities.controller.js';
import { PrismaActivityRepository } from './infrastructure/prisma-activities.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    ActivitiesService,
    PrismaService,
    { provide: 'ActivityRepository', useClass: PrismaActivityRepository },
  ],
  controllers: [ActivitiesController],
  exports: [ActivitiesService],
})
export class ActivitiesModule {}
