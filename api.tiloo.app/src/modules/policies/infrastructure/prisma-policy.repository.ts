import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { PolicyRepository, Policy, CreatePolicyInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaPolicyRepository extends BaseRepository implements PolicyRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'policy');
  }

  async findCurrentByChild(childId: string): Promise<Policy | null> {
    const records = await this.findMany({ where: { childId, status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1 });
    if (!records || records.length === 0) return null;
    return this.mapToDomain(records[0]);
  }

  async findById(id: string): Promise<Policy | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreatePolicyInput): Promise<Policy> {
    const record = await this.create({ data: { ...data, version: 1 } } as any);
    return this.mapToDomain(record);
  }

  async updateWithOptimisticLock(id: string, expectedVersion: number, data: { status?: string }): Promise<Policy> {
    const record = await this.update({
      where: { id, version: expectedVersion },
      data: { ...(data.status !== undefined && { status: data.status }), version: { increment: 1 } },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Policy {
    return {
      id: record.id,
      childId: record.childId,
      familyId: record.familyId,
      version: record.version,
      status: record.status,
      publishedAt: record.publishedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
