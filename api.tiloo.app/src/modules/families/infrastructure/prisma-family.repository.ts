import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  FamilyRepository,
  Family,
  CreateFamilyInput,
  UpdateFamilyInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaFamilyRepository implements FamilyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Family | null> {
    const record = await this.prisma.family.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByGuardian(guardianId: string): Promise<Family | null> {
    const record = await this.prisma.family.findFirst({
      where: { guardians: { some: { id: guardianId } } },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreateFamilyInput): Promise<Family> {
    const record = await this.prisma.family.create({
      data: {
        name: data.name ?? null,
        timezone: data.timezone,
      },
    });
    return this.mapToDomain(record);
  }

  async update(args: { where: { id: string }; data: UpdateFamilyInput }): Promise<Family> {
    const record = await this.prisma.family.update({
      where: { id: args.where.id },
      data: {
        name: args.data.name ?? undefined,
        timezone: args.data.timezone ?? undefined,
      },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Family {
    return {
      id: record.id,
      name: record.name ?? undefined,
      timezone: record.timezone,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
