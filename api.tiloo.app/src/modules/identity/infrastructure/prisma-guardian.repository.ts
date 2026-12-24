import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  GuardianRepository,
  Guardian,
  CreateGuardianInput,
  UpdateGuardianInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaGuardianRepository extends BaseRepository implements GuardianRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'guardian');
  }

  async findByEmail(email: string): Promise<Guardian | null> {
    const record = await this.findUnique({ where: { email } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<Guardian | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateGuardianInput): Promise<Guardian> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateGuardianInput }): Promise<Guardian> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    await this.update({ where: { id }, data: {} });
  }

  async resetFailedAttempts(id: string): Promise<void> {
    await this.update({ where: { id }, data: {} });
  }

  private mapToDomain(record: any): Guardian {
    return {
      id: record.id,
      email: record.email,
      passwordHash: record.passwordHash,
      familyId: record.familyId,
      role: record.role,
      isActive: record.isActive,
      mfaEnabled: record.mfaEnabled,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      lastLoginAt: record.lastLoginAt,
    };
  }
}
