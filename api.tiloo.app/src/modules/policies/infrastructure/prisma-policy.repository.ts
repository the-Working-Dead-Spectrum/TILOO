import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { PolicyRepository, Policy, CreatePolicyInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaPolicyRepository implements PolicyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCurrentByChild(childId: string, familyId?: string): Promise<Policy | null> {
    const where: any = { childId, status: 'PUBLISHED' };
    if (familyId) where.familyId = familyId;
    const record = await this.prisma.policy.findFirst({
      where,
      orderBy: { version: 'desc' },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string, familyId?: string): Promise<Policy | null> {
    const where: any = { id };
    if (familyId) where.familyId = familyId;
    const record = await this.prisma.policy.findUnique({ where });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreatePolicyInput): Promise<Policy> {
    const record = await this.prisma.policy.create({
      data: {
        childId: data.childId,
        familyId: data.familyId,
        status: data.status ?? 'DRAFT',
        version: 1,
      },
    });
    return this.mapToDomain(record);
  }

  async updateWithOptimisticLock(
    id: string,
    expectedVersion: number,
    data: { status?: string },
    familyId?: string,
  ): Promise<Policy> {
    const where: any = { id, version: expectedVersion };
    if (familyId) where.familyId = familyId;
    const record = await this.prisma.policy.update({
      where,
      data: {
        ...(data.status !== undefined && { status: data.status }),
        version: { increment: 1 },
      },
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): Policy {
    return {
      id: record.id,
      childId: record.childId,
      familyId: record.familyId,
      version: record.version,
      status: record.status,
      publishedAt: record.publishedAt ?? undefined,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
