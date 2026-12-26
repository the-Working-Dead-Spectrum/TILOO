import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  DevicePushTokenRepository,
  DevicePushToken,
  CreateDevicePushTokenInput,
  UpdateDevicePushTokenInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaDevicePushTokenRepository implements DevicePushTokenRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findByUserId(userId: string): Promise<DevicePushToken[]> {
    const result = await this.pool.query(
      `SELECT * FROM device_push_tokens WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findByFcmToken(fcmToken: string): Promise<DevicePushToken | null> {
    const result = await this.pool.query(
      `SELECT * FROM device_push_tokens WHERE fcm_token = $1`,
      [fcmToken],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateDevicePushTokenInput): Promise<DevicePushToken> {
    const result = await this.pool.query(
      `INSERT INTO device_push_tokens (user_id, device_id, fcm_token, platform, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'active', NOW(), NOW())
       RETURNING *`,
      [data.userId, data.deviceId, data.fcmToken, data.platform],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateDevicePushTokenInput): Promise<DevicePushToken> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      deviceId: 'device_id',
      fcmToken: 'fcm_token',
      platform: 'platform',
      status: 'status',
      lastSeenAt: 'last_seen_at',
    };

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      setClause.push(`${dbField} = $${paramIndex++}`);
      values.push(value);
    }

    setClause.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE device_push_tokens SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values,
    );
    return this.mapToDomain(result.rows[0]);
  }

  async revoke(id: string): Promise<void> {
    await this.pool.query(
      `UPDATE device_push_tokens SET status = 'revoked', updated_at = NOW() WHERE id = $1`,
      [id],
    );
  }

  private mapToDomain(record: any): DevicePushToken {
    return {
      id: record.id,
      userId: record.user_id,
      deviceId: record.device_id,
      fcmToken: record.fcm_token,
      platform: record.platform,
      status: record.status,
      lastSeenAt: record.last_seen_at,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
    };
  }
}
