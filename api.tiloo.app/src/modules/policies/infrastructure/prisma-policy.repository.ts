import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import type { PolicyRepository, Policy, CreatePolicyInput } from '../domain/interfaces.js';

@Injectable()
export class PrismaPolicyRepository implements PolicyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCurrentByChild(childId: string, familyId: string): Promise<Policy | null> {
    const record = await this.prisma.policy.findFirst({
      where: { childId, familyId, status: 'PUBLISHED' },
      orderBy: { version: 'desc' },
    });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async findLatestByChild(childId: string, familyId: string): Promise<Policy | null> {
    const record = await this.prisma.policy.findFirst({
      where: { childId, familyId },
      orderBy: { version: 'desc' },
    });
    return record ? this.mapToDomain(record) : null;
  }

  async findById(id: string, familyId: string): Promise<Policy | null> {
    const record = await this.prisma.policy.findFirst({ where: { id, familyId } });
    if (!record) return null;
    return this.mapToDomain(record);
  }

  async create(data: CreatePolicyInput): Promise<Policy> {
    const child = await this.prisma.child.findFirst({
      where: { id: data.childId, familyId: data.familyId },
      select: { id: true },
    });
    if (!child) throw new NotFoundException('Child not found');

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
    familyId: string,
  ): Promise<Policy> {
    const where = { id, version: expectedVersion, familyId };
    const record = await this.prisma.policy.update({
      where,
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.status === 'PUBLISHED' && { publishedAt: new Date() }),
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
