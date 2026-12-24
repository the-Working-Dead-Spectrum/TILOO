import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  TimeGrantRepository,
  TimeGrant,
  CreateTimeGrantInput,
  UpdateTimeGrantInput,
  UsageSessionRepository,
  UsageSession,
  CreateUsageSessionInput,
  UpdateUsageSessionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaTimeGrantRepository extends BaseRepository implements TimeGrantRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'time_grant');
  }

  async findByChild(childId: string): Promise<TimeGrant[]> {
    return this.findMany({ where: { childId } });
  }

  async create(data: CreateTimeGrantInput): Promise<TimeGrant> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateTimeGrantInput }): Promise<TimeGrant> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.delete({ where: { id } } as any);
  }

  private mapToDomain(record: any): TimeGrant {
    return {
      id: record.id,
      childId: record.childId,
      grantedBy: record.grantedBy,
      minutes: record.minutes,
      expiresAt: record.expiresAt,
      isUsed: record.isUsed,
      createdAt: record.createdAt,
    };
  }
}

@Injectable()
export class PrismaUsageSessionRepository extends BaseRepository implements UsageSessionRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'usage_session');
  }

  async findByChild(childId: string): Promise<UsageSession[]> {
    return this.findMany({ where: { childId } });
  }

  async findByDevice(deviceId: string): Promise<UsageSession[]> {
    return this.findMany({ where: { deviceId } });
  }

  async create(data: CreateUsageSessionInput): Promise<UsageSession> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateUsageSessionInput }): Promise<UsageSession> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): UsageSession {
    return {
      id: record.id,
      childId: record.childId,
      deviceId: record.deviceId,
      appName: record.appName,
      startAt: record.startAt,
      endAt: record.endAt,
      duration: record.duration,
      createdAt: record.createdAt,
    };
  }
}
