import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaDeviceRepository extends BaseRepository implements DeviceRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'device');
  }

  async findById(id: string): Promise<Device | null> {
    const record = await this.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByFamily(familyId: string): Promise<Device[]> {
    return this.findMany({ where: { familyId } });
  }

  async create(data: CreateDeviceInput): Promise<Device> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.delete({ where: { id } } as any);
  }

  private mapToDomain(record: any): Device {
    return {
      id: record.id,
      familyId: record.familyId,
      name: record.name,
      deviceToken: record.deviceToken,
      isActive: record.isActive,
      lastSyncAt: record.lastSyncAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
