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

  async listByDevice(deviceId: string, familyId: string): Promise<Notification[]> {
    return this.notificationRepository.findByDevice(deviceId, familyId);
  }

  async create(data: CreateNotificationInput & { familyId?: string }): Promise<Notification> {
    return this.notificationRepository.create(data);
  }

  async markRead(id: string, familyId: string): Promise<void> {
    await this.notificationRepository.markRead(id, familyId);
  }

  async registerPushToken(data: CreatePushTokenInput & { familyId?: string }): Promise<PushToken> {
    return this.pushTokenRepository.create(data);
  }

  async unregisterPushToken(deviceId: string, familyId: string): Promise<void> {
    await this.pushTokenRepository.delete(deviceId, familyId);
  }
}
