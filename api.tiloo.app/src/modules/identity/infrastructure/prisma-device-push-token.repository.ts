import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  DevicePushTokenRepository,
  DevicePushToken,
  CreateDevicePushTokenInput,
  UpdateDevicePushTokenInput,
} from '../domain/interfaces.js';

interface PushTokenRow {
  id: string;
  userId: string;
  deviceId: string | null;
  fcmToken: string;
  platform: string;
  status: string | null;
  lastSeenAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

@Injectable()
export class PrismaDevicePushTokenRepository implements DevicePushTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<DevicePushToken[]> {
    const records = await this.prisma.$queryRaw<PushTokenRow[]>(sql`
      SELECT id, user_id AS "userId", device_id AS "deviceId",
             fcm_token AS "fcmToken", platform, status,
             last_seen_at AS "lastSeenAt", created_at AS "createdAt",
             updated_at AS "updatedAt"
      FROM device_push_tokens
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `);
    return records.map((record) => this.mapToDomain(record));
  }

  async findByFcmToken(userId: string, fcmToken: string): Promise<DevicePushToken | null> {
    const records = await this.prisma.$queryRaw<PushTokenRow[]>(sql`
      SELECT id, user_id AS "userId", device_id AS "deviceId",
             fcm_token AS "fcmToken", platform, status,
             last_seen_at AS "lastSeenAt", created_at AS "createdAt",
             updated_at AS "updatedAt"
      FROM device_push_tokens
      WHERE user_id = ${userId} AND fcm_token = ${fcmToken}
      LIMIT 1
    `);
    return records[0] ? this.mapToDomain(records[0]) : null;
  }

  async create(data: CreateDevicePushTokenInput): Promise<DevicePushToken> {
    await this.assertDeviceOwnership(data.userId, data.deviceId);
    const existing = await this.prisma.$queryRaw<{ id: string }[]>(sql`
      SELECT id FROM device_push_tokens WHERE fcm_token = ${data.fcmToken} LIMIT 1
    `);
    if (existing.length > 0) {
      throw new ConflictException('Push token is already registered');
    }

    const records = await this.prisma.$queryRaw<PushTokenRow[]>(sql`
      INSERT INTO device_push_tokens (user_id, device_id, fcm_token, platform, status, created_at, updated_at)
      VALUES (${data.userId}, ${data.deviceId}, ${data.fcmToken}, ${data.platform}, 'active', NOW(), NOW())
      RETURNING id, user_id AS "userId", device_id AS "deviceId",
                fcm_token AS "fcmToken", platform, status,
                last_seen_at AS "lastSeenAt", created_at AS "createdAt",
                updated_at AS "updatedAt"
    `);
    if (!records[0]) throw new Error('Push token insert returned no row');
    return this.mapToDomain(records[0]);
  }

  async update(
    userId: string,
    id: string,
    data: UpdateDevicePushTokenInput,
  ): Promise<DevicePushToken> {
    const owned = await this.prisma.$queryRaw<{ id: string; deviceId: string | null }[]>(sql`
      SELECT id, device_id AS "deviceId"
      FROM device_push_tokens
      WHERE id = ${id} AND user_id = ${userId}
      LIMIT 1
    `);
    if (!owned[0]) throw new NotFoundException('Push token not found');
    if (data.deviceId !== undefined) {
      await this.assertDeviceOwnership(userId, data.deviceId);
    }

    const setParts = [sql`updated_at = NOW()`];
    if (data.deviceId !== undefined) setParts.push(sql`device_id = ${data.deviceId}`);
    if (data.fcmToken !== undefined) setParts.push(sql`fcm_token = ${data.fcmToken}`);
    if (data.platform !== undefined) setParts.push(sql`platform = ${data.platform}`);
    if (data.status !== undefined) setParts.push(sql`status = ${data.status}`);
    if (data.lastSeenAt !== undefined) setParts.push(sql`last_seen_at = ${data.lastSeenAt}`);

    const records = await this.prisma.$queryRaw<PushTokenRow[]>(sql`
      UPDATE device_push_tokens
      SET ${sql.join(setParts, ', ')}
      WHERE id = ${id} AND user_id = ${userId}
      RETURNING id, user_id AS "userId", device_id AS "deviceId",
                fcm_token AS "fcmToken", platform, status,
                last_seen_at AS "lastSeenAt", created_at AS "createdAt",
                updated_at AS "updatedAt"
    `);
    if (!records[0]) throw new NotFoundException('Push token not found');
    return this.mapToDomain(records[0]);
  }

  async revoke(userId: string, id: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE device_push_tokens
      SET status = 'revoked', updated_at = NOW()
      WHERE id = ${id} AND user_id = ${userId}
    `);
  }

  private async assertDeviceOwnership(userId: string, deviceId: string): Promise<void> {
    const users = await this.prisma.$queryRaw<{ familyId: string | null }[]>(sql`
      SELECT family_id AS "familyId" FROM users WHERE id = ${userId} LIMIT 1
    `);
    if (!users[0]) throw new NotFoundException('User not found');
    if (!users[0].familyId) throw new ForbiddenException('User is not associated with a family');

    const devices = await this.prisma.$queryRaw<{ id: string }[]>(sql`
      SELECT id FROM devices
      WHERE id = ${deviceId} AND family_id = ${users[0].familyId}
      LIMIT 1
    `);
    if (!devices[0]) throw new NotFoundException('Device not found for this family');
  }

  private mapToDomain(record: PushTokenRow): DevicePushToken {
    return {
      id: record.id,
      userId: record.userId,
      deviceId: record.deviceId ?? undefined,
      fcmToken: record.fcmToken,
      platform: record.platform,
      status: record.status,
      lastSeenAt: record.lastSeenAt ?? undefined,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
