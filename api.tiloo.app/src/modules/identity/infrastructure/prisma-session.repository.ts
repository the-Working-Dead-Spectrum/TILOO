import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  SessionRepository,
  Session,
  CreateSessionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSessionRepository implements SessionRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async create(data: CreateSessionInput): Promise<Session> {
    const result = await this.pool.query(
      `INSERT INTO user_sessions (user_id, device_id, expires_at, created_at, last_activity_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [data.userId, data.deviceId, data.expiresAt],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async findById(id: string): Promise<Session | null> {
    const result = await this.pool.query(
      `SELECT * FROM user_sessions WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async revoke(id: string): Promise<void> {
    await this.pool.query(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE id = $1 AND revoked_at IS NULL`,
      [id],
    );
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.pool.query(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`,
      [userId],
    );
  }

  async findActiveByUser(userId: string): Promise<Session[]> {
    const result = await this.pool.query(
      `SELECT * FROM user_sessions WHERE user_id = $1 AND revoked_at IS NULL ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  private mapToDomain(record: any): Session {
    return {
      id: record.id,
      userId: record.user_id,
      deviceId: record.device_id,
      lastActivityAt: record.last_activity_at,
      revokedAt: record.revoked_at,
      createdAt: record.created_at,
      expiresAt: record.expires_at,
    };
  }
}
