import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { PolicyRepository, Policy, CreatePolicyInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaPolicyRepository implements PolicyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCurrentByChild(childId: string): Promise<Policy | null> {
    const record = await this.prisma.policy.findFirst({
      where: { childId, status: 'PUBLISHED' },
      orderBy: { version: 'desc' },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findById(id: string): Promise<Policy | null> {
    const record = await this.prisma.policy.findUnique({ where: { id } });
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
  ): Promise<Policy> {
    const record = await this.prisma.policy.update({
      where: { id, version: expectedVersion },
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
