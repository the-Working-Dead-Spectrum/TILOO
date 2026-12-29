import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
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
    } catch {
      throw new ConflictException('Policy version conflict - policy was modified by another user');
    }
  }
}
