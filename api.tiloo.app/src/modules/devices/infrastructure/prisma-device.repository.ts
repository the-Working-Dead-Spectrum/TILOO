import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaDeviceRepository implements DeviceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string, familyId?: string): Promise<Device | null> {
    const where: any = { id };
    if (familyId) where.familyId = familyId;
    const record = await this.prisma.device.findUnique({ where });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByFamily(familyId: string): Promise<Device[]> {
    const records = await this.prisma.device.findMany({ where: { familyId, isActive: true } });
    return records.map((record) => this.mapToDomain(record));
  }

  async create(data: CreateDeviceInput): Promise<Device> {
    const record = await this.prisma.device.create({
      data: {
        familyId: data.familyId,
        name: data.name,
        deviceToken: data.deviceToken,
      },
    });
    return this.mapToDomain(record);
  }

  async delete(id: string, familyId?: string): Promise<void> {
    const where: any = { id };
    if (familyId) where.familyId = familyId;
    // Soft delete: usage history and commands still reference the device.
    await this.prisma.device.updateMany({ where, data: { isActive: false } });
  }

  private mapToDomain(record: any): Device {
    return {
      id: record.id,
      familyId: record.familyId,
      name: record.name,
      deviceToken: record.deviceToken,
      isActive: record.isActive,
      lastSyncAt: record.lastSyncAt ?? undefined,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
