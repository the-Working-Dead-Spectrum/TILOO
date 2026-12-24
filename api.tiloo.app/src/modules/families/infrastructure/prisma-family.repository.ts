import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  FamilyRepository,
  Family,
  CreateFamilyInput,
  UpdateFamilyInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaFamilyRepository extends BaseRepository implements FamilyRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'family');
  }

  async findById(id: string): Promise<Family | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByGuardian(guardianId: string): Promise<Family | null> {
    const records = await this.findMany({ where: { guardianId }, take: 1 });
    if (!records || records.length === 0) return null;
    return this.mapToDomain(records[0]);
  }

  async create(data: CreateFamilyInput): Promise<Family> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateFamilyInput }): Promise<Family> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Family {
    return {
      id: record.id,
      name: record.name,
      timezone: record.timezone,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
