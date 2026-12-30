import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  PermissionRepository,
  Permission,
  CreatePermissionInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaPermissionRepository implements PermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Permission[]> {
    const records = await this.prisma.permission.findMany({
      orderBy: { code: 'asc' },
    });
    return records.map((r) => this.mapToDomain(r));
  }

  async findByCode(code: string): Promise<Permission | null> {
    const record = await this.prisma.permission.findUnique({ where: { code } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findByRoleId(roleId: string): Promise<Permission[]> {
    const records = await this.prisma.permission.findMany({
      where: { roles: { some: { roleId } } },
      select: { id: true, code: true, description: true, createdAt: true },
    });
    return records.map((r) => this.mapToDomain(r));
  }

  async create(data: CreatePermissionInput): Promise<Permission> {
    const record = await this.prisma.permission.create({
      data: { code: data.code, description: data.description },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Permission {
    return {
      id: record.id,
      code: record.code,
      description: record.description,
      createdAt: record.createdAt,
    };
  }
}
