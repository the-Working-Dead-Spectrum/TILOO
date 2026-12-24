import { Injectable, Inject } from '@nestjs/common';
import type { NotificationRepository, Notification, CreateNotificationInput } from '../domain/interfaces.js';
import type { PushTokenRepository, PushToken, CreatePushTokenInput } from '../domain/interfaces.js';

@Injectable()
export class NotificationsService {
  constructor(
    @Inject('NotificationRepository') private readonly notificationRepository: NotificationRepository,
    @Inject('PushTokenRepository') private readonly pushTokenRepository: PushTokenRepository,
  ) {}

  async listByGuardian(guardianId: string): Promise<Notification[]> {
    return this.notificationRepository.findByGuardian(guardianId);
  }

  async listByDevice(deviceId: string): Promise<Notification[]> {
    return this.notificationRepository.findByDevice(deviceId);
  }

  async create(data: CreateNotificationInput): Promise<Notification> {
    return this.notificationRepository.create(data);
  }

  async markRead(id: string): Promise<void> {
    await this.notificationRepository.markRead(id);
  }

  async registerPushToken(data: CreatePushTokenInput): Promise<PushToken> {
    return this.pushTokenRepository.create(data);
  }

  async unregisterPushToken(deviceId: string): Promise<void> {
    await this.pushTokenRepository.delete(deviceId);
  }
}
