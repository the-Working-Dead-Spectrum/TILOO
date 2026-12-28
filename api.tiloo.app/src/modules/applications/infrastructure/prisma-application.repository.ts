import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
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
export class PrismaAppRuleRepository implements AppRuleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChild(childId: string): Promise<AppRule[]> {
    const records = await this.prisma.appRule.findMany({ where: { childId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string): Promise<AppRule[]> {
    // AppRule schema has no deviceId field; filtering by childId instead.
    const records = await this.prisma.appRule.findMany({ where: { childId: deviceId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateAppRuleInput): Promise<AppRule> {
    const record = await this.prisma.appRule.create({
      data: {
        policyId: data.policyId,
        childId: data.childId,
        appName: data.appName,
        packageName: data.packageName ?? null,
        state: data.state ?? 'BLOCKED',
        dailyLimit: data.dailyLimit ?? null,
      },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateAppRuleInput }): Promise<AppRule> {
    const record = await this.prisma.appRule.update({
      where: { id: args.where.id },
      data: {
        appName: args.data.appName ?? undefined,
        packageName: args.data.packageName ?? undefined,
        state: args.data.state ?? undefined,
        dailyLimit: args.data.dailyLimit ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.appRule.delete({ where: { id } });
  }

  private mapToDomain(record: any): AppRule {
    return {
      id: record.id,
      policyId: record.policyId,
      childId: record.childId,
      appName: record.appName,
      packageName: record.packageName ?? undefined,
      state: record.state,
      dailyLimit: record.dailyLimit ?? undefined,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

@Injectable()
export class PrismaInstalledAppRepository implements InstalledAppRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByDevice(deviceId: string): Promise<InstalledApp[]> {
    const records = await this.prisma.installedApp.findMany({ where: { deviceId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateInstalledAppInput): Promise<InstalledApp> {
    const record = await this.prisma.installedApp.create({
      data: {
        deviceId: data.deviceId,
        appName: data.appName,
        packageName: data.packageName,
        isLaunchable: data.isLaunchable ?? true,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
      },
    });
    return this.mapToDomain(record);
  }

  async upsert(data: UpsertInstalledAppInput): Promise<InstalledApp> {
    const existing = await this.prisma.installedApp.findFirst({
      where: { deviceId: data.deviceId, packageName: data.packageName },
    });
    if (existing) {
      const record = await this.prisma.installedApp.update({
        where: { id: existing.id },
        data: {
          appName: data.appName,
          isLaunchable: data.isLaunchable ?? true,
          lastSeenAt: new Date(),
        },
      });
      return this.mapToDomain(record);
    }
    const record = await this.prisma.installedApp.create({
      data: {
        deviceId: data.deviceId,
        appName: data.appName,
        packageName: data.packageName,
        isLaunchable: data.isLaunchable ?? true,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
      },
    });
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
