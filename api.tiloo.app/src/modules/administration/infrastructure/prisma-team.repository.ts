import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
import type {
  TeamRepository,
  TeamMember,
  TeamFilter,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaTeamRepository implements TeamRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: TeamFilter): Promise<TeamMember[]> {
    const conditions: any[] = [];
    if (filters.isActive !== undefined) {
      conditions.push(sql`is_active = ${filters.isActive}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<TeamMember | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin WHERE id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async findByEmail(email: string): Promise<TeamMember | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin WHERE email = ${email}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async create(data: CreateTeamMemberInput): Promise<TeamMember> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO admin (email, password_hash, roles, family_id, is_active, mfa_enabled, created_at, updated_at)
      VALUES (${data.email}, ${data.passwordHash}, ${JSON.stringify(data.roles)}, ${data.familyId}, true, false, NOW(), NOW())
      RETURNING id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
                last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
    `);
    return this.mapToDomain((result as any[])[0]);
  }

  async update(id: string, data: UpdateTeamMemberInput): Promise<TeamMember> {
    const setParts: any[] = [];

    if (data.roles !== undefined) {
      setParts.push(sql`roles = ${JSON.stringify(data.roles)}`);
    }
    if (data.isActive !== undefined) {
      setParts.push(sql`is_active = ${data.isActive}`);
    }
    if (data.mfaEnabled !== undefined) {
      setParts.push(sql`mfa_enabled = ${data.mfaEnabled}`);
    }
    if (data.mfaSecret !== undefined) {
      setParts.push(sql`mfa_secret = ${data.mfaSecret}`);
    }

    setParts.push(sql`updated_at = NOW()`);

    const result = await this.prisma.$queryRaw(sql`
      UPDATE admin SET ${sql.join(setParts, ', ')}
      WHERE id = ${id}
      RETURNING id, email, roles, is_active as "isActive", mfa_enabled as "mfaEnabled",
                last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async deactivate(id: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE admin SET is_active = false, updated_at = NOW() WHERE id = ${id}
    `);
  }

  async reactivate(id: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE admin SET is_active = true, updated_at = NOW() WHERE id = ${id}
    `);
  }

  async revokeAllSessions(guardianId: string): Promise<void> {
    await this.prisma.$queryRaw(sql`
      UPDATE admin_session SET revoked_at = NOW() WHERE guardian_id = ${guardianId} AND revoked_at IS NULL
    `);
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
