import { Module } from '@nestjs/common';
import { ApplicationService } from './application/application.service.js';
import { ApplicationsController, DeviceAppsController } from './presentation/applications.controller.js';
import { PrismaAppRuleRepository, PrismaInstalledAppRepository } from './infrastructure/prisma-application.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    ApplicationService,
    PrismaService,
    { provide: 'AppRuleRepository', useClass: PrismaAppRuleRepository },
    { provide: 'InstalledAppRepository', useClass: PrismaInstalledAppRepository },
  ],
  controllers: [ApplicationsController, DeviceAppsController],
  exports: [ApplicationService],
})
export class ApplicationsModule {}
