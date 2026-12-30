import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type {
  TeamRepository,
  TeamMember,
  TeamFilter,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaTeamRepository implements TeamRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: TeamFilter): Promise<TeamMember[]> {
    const records = await this.prisma.guardian.findMany({
      where: {
        userAdminRoles: { some: {} },
        ...(filters.isActive !== undefined && {
          status: filters.isActive ? 'active' : { not: 'active' },
        }),
      },
      include: { userAdminRoles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 50,
      skip: filters.offset ?? 0,
    });
    return records.map((record) => this.mapToDomain(record));
  }

  async findById(id: string): Promise<TeamMember | null> {
    const record = await this.prisma.guardian.findUnique({
      where: { id },
      include: { userAdminRoles: { include: { role: true } } },
    });
    return record?.userAdminRoles.length ? this.mapToDomain(record) : null;
  }

  async findByEmail(email: string): Promise<TeamMember | null> {
    const record = await this.prisma.guardian.findFirst({
      where: { email },
      include: { userAdminRoles: { include: { role: true } } },
    });
    return record ? this.mapToDomain(record) : null;
  }

  async create(data: CreateTeamMemberInput): Promise<TeamMember> {
    const roleIds = await this.resolveRoleIds(data.roles);
    const record = await this.prisma.$transaction(async (transaction) => {
      const user = await transaction.guardian.create({
        data: { email: data.email, emailVerified: false, status: 'active', accountType: 'admin' },
      });
      if (roleIds.length > 0) {
        await transaction.userAdminRole.createMany({
          data: roleIds.map((roleId) => ({ userId: user.id, roleId })),
        });
      }
      return transaction.guardian.findUniqueOrThrow({
        where: { id: user.id },
        include: { userAdminRoles: { include: { role: true } } },
      });
    });
    return this.mapToDomain(record);
  }

  async update(id: string, data: UpdateTeamMemberInput): Promise<TeamMember> {
    const roleIds = data.roles === undefined ? undefined : await this.resolveRoleIds(data.roles);
    const record = await this.prisma.$transaction(async (transaction) => {
      const user = await transaction.guardian.update({
        where: { id },
        data: {
          ...(data.isActive !== undefined && { status: data.isActive ? 'active' : 'suspended' }),
          ...(data.mfaEnabled !== undefined && { mfaEnabled: data.mfaEnabled }),
          ...(data.mfaSecret !== undefined && { mfaSecret: data.mfaSecret }),
          ...(data.accountType !== undefined && { accountType: data.accountType }),
        },
      });
      if (roleIds !== undefined) {
        await transaction.userAdminRole.deleteMany({ where: { userId: id } });
        if (roleIds.length > 0) {
          await transaction.userAdminRole.createMany({
            data: roleIds.map((roleId) => ({ userId: id, roleId })),
          });
        }
      }
      return transaction.guardian.findUniqueOrThrow({
        where: { id: user.id },
        include: { userAdminRoles: { include: { role: true } } },
      });
    });
    return this.mapToDomain(record);
  }

  async deactivate(id: string): Promise<void> {
    await this.prisma.guardian.update({ where: { id }, data: { status: 'suspended' } });
  }

  async reactivate(id: string): Promise<void> {
    await this.prisma.guardian.update({ where: { id }, data: { status: 'active' } });
  }

  private async resolveRoleIds(roles: string[]): Promise<string[]> {
    const records = await this.prisma.adminRole.findMany({
      where: { name: { in: roles } },
      select: { id: true, name: true },
    });
    if (records.length !== new Set(roles).size) {
      const found = new Set(records.map((role) => role.name));
      const unknownRoles = roles.filter((role) => !found.has(role));
      throw new BadRequestException(`Unknown admin role(s): ${unknownRoles.join(', ')}`);
    }
    return records.map((role) => role.id);
  }

  private mapToDomain(record: any): TeamMember {
    return {
      id: record.id,
      email: record.email,
      roles: record.userAdminRoles.map((assignment: { role: { name: string } }) => assignment.role.name),
      isActive: record.status === 'active',
      accountType: record.accountType,
      mfaEnabled: record.mfaEnabled,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
