import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { AuditRepository, AuditEntry, AuditFilter, CreateAuditEntryInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaAuditRepository extends BaseRepository implements AuditRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'audit_log');
  }

  async findAll(filters: AuditFilter): Promise<AuditEntry[]> {
    const where: any = {};
    if (filters.familyId) where.familyId = filters.familyId;
    if (filters.guardianId) where.guardianId = filters.guardianId;
    if (filters.action) where.action = filters.action;
    
    const records = await this.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 100,
      skip: filters.offset ?? 0,
    });
    return records.map((r: any) => this.mapToDomain(r));
  }

  async create(data: CreateAuditEntryInput): Promise<AuditEntry> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async countByAction(action: string): Promise<number> {
    const records = await this.count({ where: { action } });
    return records;
  }

  private mapToDomain(record: any): AuditEntry {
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
