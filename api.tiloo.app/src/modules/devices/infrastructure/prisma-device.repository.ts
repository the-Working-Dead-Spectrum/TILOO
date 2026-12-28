import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaDeviceRepository implements DeviceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Device | null> {
    const record = await this.prisma.device.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByFamily(familyId: string): Promise<Device[]> {
    const records = await this.prisma.device.findMany({ where: { familyId } });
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

  async delete(id: string): Promise<void> {
    await this.prisma.device.delete({ where: { id } });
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
