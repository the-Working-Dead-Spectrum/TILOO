import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type {
  AppRuleRepository,
  AppRule,
  CreateAppRuleInput,
  UpdateAppRuleInput,
  InstalledAppRepository,
  InstalledApp,
  CreateInstalledAppInput,
  UpsertInstalledAppInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAppRuleRepository extends BaseRepository implements AppRuleRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'app_rule');
  }

  async findByChild(childId: string): Promise<AppRule[]> {
    return this.findMany({ where: { childId } });
  }

  async findByDevice(deviceId: string): Promise<AppRule[]> {
    return this.findMany({ where: { deviceId } });
  }

  async create(data: CreateAppRuleInput): Promise<AppRule> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async createInstalledApp(data: CreateInstalledAppInput): Promise<InstalledApp> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record) as any;
  }

  async upsert(data: UpsertInstalledAppInput): Promise<InstalledApp> {
    const record = await this.upsert({
      where: { deviceId: data.deviceId, packageName: data.packageName },
      update: { appName: data.appName, isLaunchable: data.isLaunchable, lastSeenAt: new Date() },
      create: data,
    } as any);
    return this.mapToDomain(record) as any;
  }

  async update(args: { where: { id: string }; data: UpdateAppRuleInput }): Promise<AppRule> {
    const record = await BaseRepository.prototype.update.call(this, args);
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.delete({ where: { id } } as any);
  }

  private mapToDomain(record: any): AppRule {
    return {
      id: record.id,
      policyId: record.policyId,
      childId: record.childId,
      appName: record.appName,
      packageName: record.packageName,
      state: record.state,
      dailyLimit: record.dailyLimit,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

@Injectable()
export class PrismaInstalledAppRepository extends BaseRepository implements InstalledAppRepository {
  constructor() {
    super(new Pool({ connectionString: process.env.DATABASE_URL }), 'installed_app');
  }

  async findByDevice(deviceId: string): Promise<InstalledApp[]> {
    return this.findMany({ where: { deviceId } });
  }

  async create(data: CreateInstalledAppInput): Promise<InstalledApp> {
    const record = await this.create({ data } as any);
    return this.mapToDomain(record);
  }

  async upsert(data: UpsertInstalledAppInput): Promise<InstalledApp> {
    const record = await this.upsert({
      where: { deviceId: data.deviceId, packageName: data.packageName },
      update: { appName: data.appName, isLaunchable: data.isLaunchable, lastSeenAt: new Date() },
      create: data,
    } as any);
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): InstalledApp {
    return {
      id: record.id,
      deviceId: record.deviceId,
      appName: record.appName,
      packageName: record.packageName,
      isLaunchable: record.isLaunchable,
      firstSeenAt: record.firstSeenAt,
      lastSeenAt: record.lastSeenAt,
    };
  }
}
