import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaActivityRepository implements ActivityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChild(childId: string): Promise<Activity[]> {
    const records = await this.prisma.activity.findMany({ where: { childId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string): Promise<Activity[]> {
    const records = await this.prisma.activity.findMany({ where: { deviceId } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateActivityInput): Promise<Activity> {
    const record = await this.prisma.activity.create({
      data: {
        childId: data.childId,
        deviceId: data.deviceId,
        type: data.type,
        occurredAt: data.occurredAt ?? new Date(),
        payload: data.payload,
      },
    });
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
