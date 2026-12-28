import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  NotificationRepository,
  Notification,
  CreateNotificationInput,
  PushTokenRepository,
  PushToken,
  CreatePushTokenInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaNotificationRepository implements NotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByGuardian(guardianId: string): Promise<Notification[]> {
    const records = await this.prisma.notification.findMany({
      where: { guardianId },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string): Promise<Notification[]> {
    const records = await this.prisma.notification.findMany({
      where: { deviceId },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateNotificationInput): Promise<Notification> {
    const record = await this.prisma.notification.create({
      data: {
        guardianId: data.guardianId ?? null,
        deviceId: data.deviceId ?? null,
        type: data.type,
        title: data.title,
        body: data.body,
      },
    });
    return this.mapToDomain(record);
  }

  async markRead(id: string): Promise<void> {
    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  private mapToDomain(record: any): Notification {
    return {
      id: record.id,
      guardianId: record.guardianId ?? undefined,
      deviceId: record.deviceId ?? undefined,
      type: record.type,
      title: record.title,
      body: record.body,
      isRead: record.isRead,
      createdAt: record.createdAt,
    };
  }
}

@Injectable()
export class PrismaPushTokenRepository implements PushTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDevice(deviceId: string): Promise<PushToken | null> {
    const record = await this.prisma.pushToken.findFirst({
      where: { deviceId },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreatePushTokenInput): Promise<PushToken> {
    const record = await this.prisma.pushToken.create({
      data: {
        deviceId: data.deviceId,
        token: data.token,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(deviceId: string): Promise<void> {
    await this.prisma.pushToken.deleteMany({ where: { deviceId } });
  }

  private mapToDomain(record: any): PushToken {
    return {
      id: record.id,
      deviceId: record.deviceId,
      token: record.token,
      createdAt: record.createdAt,
    };
  }
}
