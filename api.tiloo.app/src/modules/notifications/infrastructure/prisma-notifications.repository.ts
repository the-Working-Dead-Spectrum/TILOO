import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findByDevice(deviceId: string, familyId?: string): Promise<Notification[]> {
    const where: any = { deviceId };
    if (familyId) {
      where.device = { familyId };
    }
    const records = await this.prisma.notification.findMany({ where });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateNotificationInput & { familyId?: string }): Promise<Notification> {
    // Verify ownership: guardianId must match the family, or device must belong to the family
    if (data.familyId && data.guardianId) {
      const guardian = await this.prisma.guardian.findUnique({
        where: { id: data.guardianId, familyId: data.familyId },
      });
      if (!guardian) {
        throw new Error('Guardian not found or does not belong to this family');
      }
    }
    if (data.familyId && data.deviceId) {
      const owned = await this.prisma.device.findFirst({
        where: { id: data.deviceId, familyId: data.familyId },
        select: { id: true },
      });
      if (!owned) throw new NotFoundException('Device not found');
    }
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

  async markRead(id: string, familyId?: string): Promise<void> {
    const where: any = { id };
    if (familyId) {
      where.OR = [{ guardian: { familyId } }, { guardianId: null, device: { familyId } }];
    }
    await this.prisma.notification.update({
      where,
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

  async create(data: CreatePushTokenInput & { familyId?: string }): Promise<PushToken> {
    // Verify the device belongs to the family before registering a push token
    if (data.familyId) {
      const device = await this.prisma.device.findUnique({
        where: { id: data.deviceId, familyId: data.familyId },
      });
      if (!device) {
        throw new Error('Device not found or does not belong to this family');
      }
    }
    const record = await this.prisma.pushToken.create({
      data: {
        deviceId: data.deviceId,
        token: data.token,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(deviceId: string, familyId?: string): Promise<void> {
    const where: any = { deviceId };
    if (familyId) {
      where.device = { familyId };
    }
    await this.prisma.pushToken.deleteMany({ where });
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
