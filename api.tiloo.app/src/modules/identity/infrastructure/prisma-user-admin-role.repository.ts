import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { UserAdminRoleRepository } from '../domain/interfaces.js';

@Injectable()
export class PrismaUserAdminRoleRepository implements UserAdminRoleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findRolesByUserId(userId: string): Promise<string[]> {
    const records = await this.prisma.userAdminRole.findMany({
      where: { userId },
      include: { role: true },
    });
    return records.map((r) => r.role.name);
  }

  async assign(userId: string, roleId: string): Promise<void> {
    // NOTE: ON CONFLICT DO NOTHING equivalent — ignore if already assigned.
    try {
      await this.prisma.userAdminRole.create({ data: { userId, roleId } });
    } catch {
      // already assigned, no-op
    }
  }

  async remove(userId: string, roleId: string): Promise<void> {
    await this.prisma.userAdminRole.deleteMany({ where: { userId, roleId } });
  }
}
