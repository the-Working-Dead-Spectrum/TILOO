import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { AuditRepository, AuditEntry, AuditFilter, CreateAuditEntryInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaAuditRepository implements AuditRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: AuditFilter, familyId: string): Promise<AuditEntry[]> {
    // Enforce familyId ownership: a guardian can only see audit entries for their own family
    const where: Record<string, unknown> = { familyId };
    if (filters.guardianId) where.guardianId = filters.guardianId;
    if (filters.action) where.action = filters.action;

    const records = await this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 100,
      skip: filters.offset ?? 0,
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateAuditEntryInput): Promise<AuditEntry> {
    const record = await this.prisma.auditLog.create({
      data: {
        familyId: data.familyId,
        guardianId: data.guardianId,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        details: data.details,
      },
    });
    return this.mapToDomain(record);
  }

  async countByAction(action: string): Promise<number> {
    return this.prisma.auditLog.count({ where: { action } });
  }

  private mapToDomain(record: any): AuditEntry {
    return {
      id: record.id,
      familyId: record.familyId ?? undefined,
      guardianId: record.guardianId ?? undefined,
      action: record.action,
      entity: record.entity ?? undefined,
      entityId: record.entityId ?? undefined,
      details: record.details,
      createdAt: record.createdAt,
    };
  }
}
