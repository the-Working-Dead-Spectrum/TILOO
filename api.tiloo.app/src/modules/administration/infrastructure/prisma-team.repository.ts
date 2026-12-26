import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  TeamRepository,
  TeamMember,
  TeamFilter,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaTeamRepository implements TeamRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: TeamFilter): Promise<TeamMember[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.isActive !== undefined) {
      conditions.push(`is_active = $${paramIndex++}`);
      values.push(filters.isActive);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const result = await this.pool.query(
      `SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<TeamMember | null> {
    const result = await this.pool.query(
      `SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async findByEmail(email: string): Promise<TeamMember | null> {
    const result = await this.pool.query(
      `SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin WHERE email = $1`,
      [email],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateTeamMemberInput): Promise<TeamMember> {
    const result = await this.pool.query(
      `INSERT INTO admin (email, password_hash, roles, family_id, is_active, mfa_enabled, created_at, updated_at)
       VALUES ($1, $2, $3, $4, true, false, NOW(), NOW())
       RETURNING id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
                 last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"`,
      [data.email, data.passwordHash, JSON.stringify(data.roles), data.familyId],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateTeamMemberInput): Promise<TeamMember> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.roles !== undefined) {
      setClause.push(`roles = $${paramIndex++}`);
      values.push(JSON.stringify(data.roles));
    }
    if (data.isActive !== undefined) {
      setClause.push(`is_active = $${paramIndex++}`);
      values.push(data.isActive);
    }
    if (data.mfaEnabled !== undefined) {
      setClause.push(`mfa_enabled = $${paramIndex++}`);
      values.push(data.mfaEnabled);
    }
    if (data.mfaSecret !== undefined) {
      setClause.push(`mfa_secret = $${paramIndex++}`);
      values.push(data.mfaSecret);
    }

    setClause.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE admin SET ${setClause.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
                 last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async deactivate(id: string): Promise<void> {
    await this.pool.query(`UPDATE admin SET is_active = false, updated_at = NOW() WHERE id = $1`, [id]);
  }

  async reactivate(id: string): Promise<void> {
    await this.pool.query(`UPDATE admin SET is_active = true, updated_at = NOW() WHERE id = $1`, [id]);
  }

  async revokeAllSessions(guardianId: string): Promise<void> {
    await this.pool.query(
      `UPDATE admin_session SET revoked_at = NOW() WHERE guardian_id = $1 AND revoked_at IS NULL`,
      [guardianId],
    );
  }

  private mapToDomain(record: any): TeamMember {
    return {
      id: record.id,
      email: record.email,
      roles: typeof record.roles === 'string' ? JSON.parse(record.roles) : record.roles,
      isActive: record.isActive,
      mfaEnabled: record.mfaEnabled,
      lastLoginAt: record.lastLoginAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
