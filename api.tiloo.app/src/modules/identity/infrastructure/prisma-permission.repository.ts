import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  PermissionRepository,
  Permission,
  CreatePermissionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaPermissionRepository implements PermissionRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(): Promise<Permission[]> {
    const result = await this.pool.query(
      `SELECT * FROM permissions ORDER BY code`,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findByCode(code: string): Promise<Permission | null> {
    const result = await this.pool.query(
      `SELECT * FROM permissions WHERE code = $1`,
      [code],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async findByRoleId(roleId: string): Promise<Permission[]> {
    const result = await this.pool.query(
      `SELECT p.* FROM permissions p
       JOIN admin_role_permissions arp ON arp.permission_id = p.id
       WHERE arp.role_id = $1`,
      [roleId],
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async create(data: CreatePermissionInput): Promise<Permission> {
    const result = await this.pool.query(
      `INSERT INTO permissions (code, description) VALUES ($1, $2) RETURNING *`,
      [data.code, data.description],
    );
    return this.mapToDomain(result.rows[0]);
  }

  private mapToDomain(record: any): Permission {
    return {
      id: record.id,
      code: record.code,
      description: record.description,
      createdAt: record.created_at,
    };
  }
}
