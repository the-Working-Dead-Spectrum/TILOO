import { Module } from '@nestjs/common';
import { NotificationsService } from './application/notifications.service.js';
import { NotificationsController } from './presentation/notifications.controller.js';
import { PrismaNotificationRepository, PrismaPushTokenRepository } from './infrastructure/prisma-notifications.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    NotificationsService,
    PrismaService,
    { provide: 'NotificationRepository', useClass: PrismaNotificationRepository },
    { provide: 'PushTokenRepository', useClass: PrismaPushTokenRepository },
  ],
  controllers: [NotificationsController],
  exports: [NotificationsService],
})
export class NotificationsModule {}
