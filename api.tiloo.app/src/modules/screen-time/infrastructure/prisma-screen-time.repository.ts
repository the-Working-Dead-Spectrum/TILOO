import { Injectable } from '@nestjs/common';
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

  async findByChild(childId: string): Promise<TimeGrant[]> {
    const records = await this.prisma.timeGrant.findMany({ where: { childId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateTimeGrantInput): Promise<TimeGrant> {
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

  async update(args: { where: { id: string }; data: UpdateTimeGrantInput }): Promise<TimeGrant> {
    const record = await this.prisma.timeGrant.update({
      where: { id: args.where.id },
      data: {
        minutes: args.data.minutes ?? undefined,
        expiresAt: args.data.expiresAt ?? undefined,
        isUsed: args.data.isUsed ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.timeGrant.delete({ where: { id } });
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

  async findByChild(childId: string): Promise<UsageSession[]> {
    const records = await this.prisma.usageSession.findMany({ where: { childId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string): Promise<UsageSession[]> {
    const records = await this.prisma.usageSession.findMany({ where: { deviceId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateUsageSessionInput): Promise<UsageSession> {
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
}
