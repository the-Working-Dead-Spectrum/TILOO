import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findByChild(childId: string, familyId: string): Promise<AppRule[]> {
    const records = await this.prisma.appRule.findMany({
      where: { childId, child: { familyId } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string, familyId: string): Promise<AppRule[]> {
    const records = await this.prisma.appRule.findMany({
      where: { child: { familyId, devices: { some: { deviceId } } } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateAppRuleInput, familyId: string): Promise<AppRule> {
    const policy = await this.prisma.policy.findFirst({
      where: { id: data.policyId, childId: data.childId, familyId },
    });
    if (!policy) {
      throw new NotFoundException('Policy not found for this child');
    }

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

  async update(id: string, data: UpdateAppRuleInput, familyId: string): Promise<AppRule> {
    const result = await this.prisma.appRule.updateMany({
      where: { id, child: { familyId } },
      data: {
        appName: data.appName ?? undefined,
        packageName: data.packageName ?? undefined,
        state: data.state ?? undefined,
        dailyLimit: data.dailyLimit ?? undefined,
      },
    });
    if (result.count === 0) throw new NotFoundException('App rule not found');
    const record = await this.prisma.appRule.findUniqueOrThrow({ where: { id } });
    return this.mapToDomain(record);
  }

  async delete(id: string, familyId: string): Promise<void> {
    const result = await this.prisma.appRule.deleteMany({
      where: { id, child: { familyId } },
    });
    if (result.count === 0) throw new NotFoundException('App rule not found');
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

  async findByDevice(deviceId: string, familyId: string): Promise<InstalledApp[]> {
    const records = await this.prisma.installedApp.findMany({
      where: { deviceId, device: { familyId } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateInstalledAppInput, familyId: string): Promise<InstalledApp> {
    await this.assertDeviceBelongsToFamily(data.deviceId, familyId);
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

  async upsert(data: UpsertInstalledAppInput, familyId: string): Promise<InstalledApp> {
    await this.assertDeviceBelongsToFamily(data.deviceId, familyId);
    const existing = await this.prisma.installedApp.findFirst({
      where: {
        deviceId: data.deviceId,
        packageName: data.packageName,
        device: { familyId },
      },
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

  private async assertDeviceBelongsToFamily(deviceId: string, familyId: string): Promise<void> {
    const device = await this.prisma.device.findFirst({
      where: { id: deviceId, familyId },
      select: { id: true },
    });
    if (!device) throw new NotFoundException('Device not found');
  }
}
