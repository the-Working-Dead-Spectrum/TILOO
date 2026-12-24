import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { PrismaService } from './shared/infrastructure/database/prisma.service.js';
import { FamiliesModule } from './modules/families/families.module.js';
import { ChildrenModule } from './modules/children/children.module.js';
import { DevicesModule } from './modules/devices/devices.module.js';
import { PoliciesModule } from './modules/policies/policies.module.js';
import { ApplicationsModule } from './modules/applications/applications.module.js';
import { ScreenTimeModule } from './modules/screen-time/screen-time.module.js';
import { CommandsModule } from './modules/commands/commands.module.js';
import { SynchronizationModule } from './modules/synchronization/synchronization.module.js';
import { ActivitiesModule } from './modules/activities/activities.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { EducationModule } from './modules/education/education.module.js';
import { AdministrationModule } from './modules/administration/administration.module.js';
import { AuditModule } from './modules/audit/audit.module.js';

@Module({
  imports: [
    AppConfigModule,
    IdentityModule,
    FamiliesModule,
    ChildrenModule,
    DevicesModule,
    PoliciesModule,
    ApplicationsModule,
    ScreenTimeModule,
    CommandsModule,
    SynchronizationModule,
    ActivitiesModule,
    NotificationsModule,
    EducationModule,
    AdministrationModule,
    AuditModule,
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
