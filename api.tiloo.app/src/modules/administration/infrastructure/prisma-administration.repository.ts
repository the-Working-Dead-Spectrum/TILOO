import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { AdminRepository, Family, AdminFamilyFilter, AuditLogEntry, AdminAuditFilter } from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRepository extends BaseRepository implements AdminRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'family');
  }

  async findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]> {
    const where: any = {};
    if (filters.search) {
      where.name = { contains: filters.search };
    }
    if (filters.isSuspended !== undefined) {
      where.isSuspended = filters.isSuspended;
    }
    const records = await this.findMany({ where });
    return records.map((r: any) => this.mapToFamily(r));
  }

  async suspendFamily(familyId: string): Promise<void> {
    await this.update({ where: { id: familyId }, data: { isSuspended: true } });
  }

  async findAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]> {
    // Create a separate pool for querying audit_log table
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (filters.familyId) {
      conditions.push(`family_id = $${paramIndex++}`);
      values.push(filters.familyId);
    }
    if (filters.guardianId) {
      conditions.push(`guardian_id = $${paramIndex++}`);
      values.push(filters.guardianId);
    }
    if (filters.action) {
      conditions.push(`action = $${paramIndex++}`);
      values.push(filters.action);
    }
    if (filters.startDate) {
      conditions.push(`created_at >= $${paramIndex++}`);
      values.push(filters.startDate);
    }
    if (filters.endDate) {
      conditions.push(`created_at <= $${paramIndex++}`);
      values.push(filters.endDate);
    }
    
    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const text = `SELECT * FROM audit_log${whereClause} ORDER BY created_at DESC`;
    
    const result = await pool.query(text, values);
    await pool.end();
    return result.rows.map((r: any) => this.mapToAuditLog(r));
  }

  private mapToFamily(record: any): Family {
    return {
      id: record.id,
      name: record.name,
      timezone: record.timezone,
      isSuspended: record.is_suspended,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
    };
  }

  private mapToAuditLog(record: any): AuditLogEntry {
    return {
      id: record.id,
      familyId: record.family_id,
      guardianId: record.guardian_id,
      action: record.action,
      entity: record.entity,
      entityId: record.entity_id,
      details: record.details,
      createdAt: record.created_at,
    };
  }
}
