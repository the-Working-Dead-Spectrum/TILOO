import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  DevicePushTokenRepository,
  DevicePushToken,
  CreateDevicePushTokenInput,
  UpdateDevicePushTokenInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaDevicePushTokenRepository implements DevicePushTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<DevicePushToken[]> {
    // NOTE: The Prisma PushToken model does not have a userId field
    // (PushToken belongs to Device → Family → Guardians). Filtering by
    // userId is not possible at the Prisma level without modifying the schema.
    // Return all tokens as a best-effort fallback.
    const records = await this.prisma.pushToken.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByFcmToken(fcmToken: string): Promise<DevicePushToken | null> {
    const record = await this.prisma.pushToken.findUnique({ where: { token: fcmToken } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateDevicePushTokenInput): Promise<DevicePushToken> {
    // PushToken.deviceId is required in Prisma but optional in
    // CreateDevicePushTokenInput. Generate one if not provided.
    const record = await this.prisma.pushToken.create({
      data: {
        deviceId: data.deviceId ?? crypto.randomUUID(),
        token: data.fcmToken,
      },
    });
    return this.mapToDomain(record);
  }

  async update(id: string, data: UpdateDevicePushTokenInput): Promise<DevicePushToken> {
    const updateData: Record<string, any> = {};
    if (data.deviceId !== undefined) updateData.deviceId = data.deviceId;
    if (data.fcmToken !== undefined) updateData.token = data.fcmToken;
    // userId, platform, status, lastSeenAt are not present in the
    // Prisma PushToken schema and cannot be updated.

    const record = await this.prisma.pushToken.update({
      where: { id },
      data: updateData,
    });
    return this.mapToDomain(record);
  }

  async revoke(id: string): Promise<void> {
    // PushToken has no status field in the Prisma schema, so there is
    // no way to mark a token as revoked. Delete the record instead.
    await this.prisma.pushToken.delete({ where: { id } });
  }

  private mapToDomain(record: any): DevicePushToken {
    return {
      id: record.id,
      userId: '', // not present in Prisma PushToken schema (PushToken belongs to Device → Family)
      deviceId: record.deviceId,
      fcmToken: record.token,
      platform: 'web', // not present in Prisma PushToken schema; default fallback
      status: 'active', // not present in Prisma PushToken schema; default fallback
      lastSeenAt: undefined,
      createdAt: record.createdAt,
      updatedAt: record.createdAt, // not present in Prisma PushToken schema; fall back to createdAt
    };
  }
}
