import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PolicyRepository, Policy } from '../domain/interfaces.js';

@Injectable()
export class PolicyService {
  constructor(
    @Inject('PolicyRepository') private readonly policyRepository: PolicyRepository,
  ) {}

  async getCurrentByChild(childId: string, familyId: string): Promise<Policy> {
    const policy = await this.policyRepository.findCurrentByChild(childId, familyId);
    if (!policy) {
      throw new NotFoundException('No policy found for this child');
    }
    return policy;
  }

  async getLatestByChild(childId: string, familyId: string): Promise<Policy> {
    const policy = await this.policyRepository.findLatestByChild(childId, familyId);
    if (!policy) throw new NotFoundException('No policy found for this child');
    return policy;
  }

  async createPolicy(childId: string, familyId: string): Promise<Policy> {
    const existing = await this.policyRepository.findLatestByChild(childId, familyId);
    if (existing) throw new ConflictException('A policy already exists for this child');
    return this.policyRepository.create({ childId, familyId, status: 'DRAFT' });
  }

  async updatePolicy(
    id: string,
    expectedVersion: number,
    data: { status?: string },
    familyId: string,
  ): Promise<Policy> {
    try {
      return await this.policyRepository.updateWithOptimisticLock(
        id,
        expectedVersion,
        data,
        familyId,
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new ConflictException('Policy version conflict - policy was modified by another user');
      }
      throw error;
    }
  }
}
