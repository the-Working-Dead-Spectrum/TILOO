import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  AdminRoleRepository,
  AdminRole,
  CreateAdminRoleInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRoleRepository implements AdminRoleRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(): Promise<AdminRole[]> {
    const result = await this.pool.query(
      `SELECT * FROM admin_roles ORDER BY name`,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<AdminRole | null> {
    const result = await this.pool.query(
      `SELECT * FROM admin_roles WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async findByName(name: string): Promise<AdminRole | null> {
    const result = await this.pool.query(
      `SELECT * FROM admin_roles WHERE name = $1`,
      [name],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<AdminRole[]> {
    const result = await this.pool.query(
      `SELECT r.* FROM admin_roles r
       JOIN user_admin_roles uar ON uar.role_id = r.id
       WHERE uar.user_id = $1`,
      [userId],
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async create(data: CreateAdminRoleInput): Promise<AdminRole> {
    const result = await this.pool.query(
      `INSERT INTO admin_roles (name, description) VALUES ($1, $2) RETURNING *`,
      [data.name, data.description],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async assignToUser(userId: string, roleId: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO user_admin_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [userId, roleId],
    );
  }

  async removeFromUser(userId: string, roleId: string): Promise<void> {
    await this.pool.query(
      `DELETE FROM user_admin_roles WHERE user_id = $1 AND role_id = $2`,
      [userId, roleId],
    );
  }

  private mapToDomain(record: any): AdminRole {
    return {
      id: record.id,
      name: record.name,
      description: record.description,
      createdAt: record.created_at,
    };
  }
}
