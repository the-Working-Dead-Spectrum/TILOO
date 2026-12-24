import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaActivityRepository extends BaseRepository implements ActivityRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'activity');
  }

  async findByChild(childId: string): Promise<Activity[]> {
    return this.findMany({ where: { childId } });
  }

  async findByDevice(deviceId: string): Promise<Activity[]> {
    return this.findMany({ where: { deviceId } });
  }

  async create(data: CreateActivityInput): Promise<Activity> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Activity {
    return {
      id: record.id,
      childId: record.childId,
      deviceId: record.deviceId,
      type: record.type,
      occurredAt: record.occurredAt,
      payload: record.payload,
      createdAt: record.createdAt,
    };
  }
}
