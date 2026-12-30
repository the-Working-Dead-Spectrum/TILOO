import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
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
export class PrismaTimeGrantRepository implements TimeGrantRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChild(childId: string, familyId: string): Promise<TimeGrant[]> {
    const records = await this.prisma.timeGrant.findMany({
      where: { childId, child: { familyId } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateTimeGrantInput, familyId: string): Promise<TimeGrant> {
    await this.assertChildBelongsToFamily(data.childId, familyId);
    const record = await this.prisma.timeGrant.create({
      data: {
        childId: data.childId,
        grantedBy: data.grantedBy,
        minutes: data.minutes,
        expiresAt: data.expiresAt,
      },
    });
    return this.mapToDomain(record);
  }

  async update(id: string, data: UpdateTimeGrantInput, familyId: string): Promise<TimeGrant> {
    const result = await this.prisma.timeGrant.updateMany({
      where: { id, child: { familyId } },
      data: {
        minutes: data.minutes ?? undefined,
        expiresAt: data.expiresAt ?? undefined,
        isUsed: data.isUsed ?? undefined,
      },
    });
    if (result.count === 0) throw new NotFoundException('Time grant not found');
    const record = await this.prisma.timeGrant.findUniqueOrThrow({ where: { id } });
    return this.mapToDomain(record);
  }

  async delete(id: string, familyId: string): Promise<void> {
    const result = await this.prisma.timeGrant.deleteMany({
      where: { id, child: { familyId } },
    });
    if (result.count === 0) throw new NotFoundException('Time grant not found');
  }

  private async assertChildBelongsToFamily(childId: string, familyId: string): Promise<void> {
    const child = await this.prisma.child.findFirst({
      where: { id: childId, familyId },
      select: { id: true },
    });
    if (!child) throw new NotFoundException('Child not found');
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
export class PrismaUsageSessionRepository implements UsageSessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChild(childId: string, familyId: string): Promise<UsageSession[]> {
    const records = await this.prisma.usageSession.findMany({
      where: { childId, child: { familyId } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string, familyId: string): Promise<UsageSession[]> {
    const records = await this.prisma.usageSession.findMany({
      where: { deviceId, device: { familyId }, child: { familyId } },
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateUsageSessionInput, familyId: string): Promise<UsageSession> {
    await Promise.all([
      this.assertChildBelongsToFamily(data.childId, familyId),
      this.assertDeviceBelongsToFamily(data.deviceId, familyId),
    ]);
    const record = await this.prisma.usageSession.create({
      data: {
        childId: data.childId,
        deviceId: data.deviceId,
        appName: data.appName ?? null,
        startAt: data.startAt,
        endAt: data.endAt ?? null,
        duration: data.duration,
      },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateUsageSessionInput }): Promise<UsageSession> {
    const record = await this.prisma.usageSession.update({
      where: { id: args.where.id },
      data: {
        endAt: args.data.endAt ?? undefined,
        duration: args.data.duration ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): UsageSession {
    return {
      id: record.id,
      childId: record.childId,
      deviceId: record.deviceId,
      appName: record.appName ?? undefined,
      startAt: record.startAt,
      endAt: record.endAt ?? undefined,
      duration: record.duration,
      createdAt: record.createdAt,
    };
  }

  private async assertChildBelongsToFamily(childId: string, familyId: string): Promise<void> {
    const child = await this.prisma.child.findFirst({
      where: { id: childId, familyId },
      select: { id: true },
    });
    if (!child) throw new NotFoundException('Child not found');
  }

  private async assertDeviceBelongsToFamily(deviceId: string, familyId: string): Promise<void> {
    const device = await this.prisma.device.findFirst({
      where: { id: deviceId, familyId },
      select: { id: true },
    });
    if (!device) throw new NotFoundException('Device not found');
  }
}
