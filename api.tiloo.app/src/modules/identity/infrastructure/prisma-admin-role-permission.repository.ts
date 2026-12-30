import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { AdminRolePermissionRepository } from '../domain/interfaces.js';

@Injectable()
export class PrismaAdminRolePermissionRepository implements AdminRolePermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async assign(roleId: string, permissionId: string): Promise<void> {
    // NOTE: ON CONFLICT DO NOTHING equivalent — ignore if already assigned.
    try {
      await this.prisma.adminRolePermission.create({
        data: { roleId, permissionId },
      });
    } catch {
      // already assigned, no-op
    }
  }

  async remove(roleId: string, permissionId: string): Promise<void> {
    await this.prisma.adminRolePermission.deleteMany({
      where: { roleId, permissionId },
    });
  }

  async findPermissionsByRoleId(roleId: string): Promise<string[]> {
    const records = await this.prisma.adminRolePermission.findMany({
      where: { roleId },
      include: { permission: true },
    });
    return records.map((r) => r.permission.code);
  }
}
