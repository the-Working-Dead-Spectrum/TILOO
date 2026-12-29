import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaActivityRepository implements ActivityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByChild(childId: string, familyId?: string): Promise<Activity[]> {
    const where: any = { childId };
    if (familyId) {
      where.child = { familyId };
    }
    const records = await this.prisma.activity.findMany({ where });
    return records.map((record) => this.mapToDomain(record));
  }

  async findByDevice(deviceId: string, familyId?: string): Promise<Activity[]> {
    const where: any = { deviceId };
    if (familyId) {
      where.device = { familyId };
    }
    const records = await this.prisma.activity.findMany({ where });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateActivityInput & { familyId?: string }): Promise<Activity> {
    // Verify the child belongs to the family before creating an activity
    if (data.familyId) {
      const child = await this.prisma.child.findUnique({
        where: { id: data.childId, familyId: data.familyId },
      });
      if (!child) {
        throw new Error('Child not found or does not belong to this family');
      }
    }
    if (data.familyId && data.deviceId) {
      const owned = await this.prisma.device.findFirst({
        where: { id: data.deviceId, familyId: data.familyId },
        select: { id: true },
      });
      if (!owned) throw new NotFoundException('Device not found');
    }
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
