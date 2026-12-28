import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  AdminRoleRepository,
  AdminRole,
  CreateAdminRoleInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRoleRepository implements AdminRoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<AdminRole[]> {
    const records = await this.prisma.adminRole.findMany({
      orderBy: { name: 'asc' },
    });
    return records.map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<AdminRole | null> {
    const record = await this.prisma.adminRole.findUnique({ where: { id } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByName(name: string): Promise<AdminRole | null> {
    const record = await this.prisma.adminRole.findUnique({ where: { name } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByUserId(userId: string): Promise<AdminRole[]> {
    const records = await this.prisma.userAdminRole.findMany({
      where: { userId },
      include: { role: true },
    });
    return records.map((r) => this.mapToDomain(r.role));
  }

  async create(data: CreateAdminRoleInput): Promise<AdminRole> {
    const record = await this.prisma.adminRole.create({
      data: { name: data.name, description: data.description },
    });
    return this.mapToDomain(record);
  }

  async assignToUser(userId: string, roleId: string): Promise<void> {
    // NOTE: ON CONFLICT DO NOTHING equivalent — ignore if already assigned.
    try {
      await this.prisma.userAdminRole.create({ data: { userId, roleId } });
    } catch {
      // already assigned, no-op
    }
  }

  async removeFromUser(userId: string, roleId: string): Promise<void> {
    await this.prisma.userAdminRole.deleteMany({ where: { userId, roleId } });
  }

  private mapToDomain(record: any): AdminRole {
    return {
      id: record.id,
      name: record.name,
      description: record.description,
      createdAt: record.createdAt,
    };
  }
}
