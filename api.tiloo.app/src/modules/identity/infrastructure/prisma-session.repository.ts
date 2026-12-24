import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  SessionRepository,
  Session,
  CreateSessionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaSessionRepository extends BaseRepository implements SessionRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'session');
  }

  async create(data: CreateSessionInput): Promise<Session> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async findByRefreshToken(token: string): Promise<Session | null> {
    const record = await this.findUnique({ where: { refreshToken: token } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async revoke(token: string): Promise<void> {
    await this.update({ where: { refreshToken: token }, data: { revokedAt: new Date() } });
  }

  async revokeAllForGuardian(guardianId: string): Promise<void> {
    await this.pool.query(
      `UPDATE ${this.tableName} SET revoked_at = $1 WHERE guardian_id = $2 AND revoked_at IS NULL`,
      [new Date(), guardianId]
    );
  }

  private mapToDomain(record: any): Session {
    return {
      id: record.id,
      guardianId: record.guardian_id,
      refreshToken: record.refresh_token,
      expiresAt: record.expires_at,
      createdAt: record.created_at,
      revokedAt: record.revoked_at,
    };
  }
}
