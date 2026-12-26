import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { UserAdminRoleRepository } from '../domain/interfaces.js';

@Injectable()
export class PrismaUserAdminRoleRepository implements UserAdminRoleRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findRolesByUserId(userId: string): Promise<string[]> {
    const result = await this.pool.query(
      `SELECT r.name FROM admin_roles r
       JOIN user_admin_roles uar ON uar.role_id = r.id
       WHERE uar.user_id = $1`,
      [userId],
    );
    return result.rows.map((r: any) => r.name);
  }

  async assign(userId: string, roleId: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO user_admin_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [userId, roleId],
    );
  }

  async remove(userId: string, roleId: string): Promise<void> {
    await this.pool.query(
      `DELETE FROM user_admin_roles WHERE user_id = $1 AND role_id = $2`,
      [userId, roleId],
    );
  }
}
