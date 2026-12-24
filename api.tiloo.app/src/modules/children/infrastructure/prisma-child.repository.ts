import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  ChildRepository,
  Child,
  CreateChildInput,
  UpdateChildInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaChildRepository extends BaseRepository implements ChildRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'child');
  }

  async findById(id: string): Promise<Child | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByFamily(familyId: string): Promise<Child[]> {
    return this.findMany({ where: { familyId } });
  }

  async create(data: CreateChildInput): Promise<Child> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateChildInput }): Promise<Child> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.delete({ where: { id } } as any);
  }

  private mapToDomain(record: any): Child {
    return {
      id: record.id,
      familyId: record.familyId,
      pseudonym: record.pseudonym,
      avatar: record.avatar,
      ageBand: record.ageBand,
      language: record.language,
      profileCode: record.profileCode,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
