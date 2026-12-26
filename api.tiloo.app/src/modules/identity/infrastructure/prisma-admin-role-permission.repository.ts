import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { AdminRolePermissionRepository } from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRolePermissionRepository implements AdminRolePermissionRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async assign(roleId: string, permissionId: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO admin_role_permissions (role_id, permission_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [roleId, permissionId],
    );
  }

  async remove(roleId: string, permissionId: string): Promise<void> {
    await this.pool.query(
      `DELETE FROM admin_role_permissions WHERE role_id = $1 AND permission_id = $2`,
      [roleId, permissionId],
    );
  }

  async findPermissionsByRoleId(roleId: string): Promise<string[]> {
    const result = await this.pool.query(
      `SELECT p.code FROM permissions p
       JOIN admin_role_permissions arp ON arp.permission_id = p.id
       WHERE arp.role_id = $1`,
      [roleId],
    );
    return result.rows.map((r: any) => r.code);
  }
}
