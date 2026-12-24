import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { PolicyRepository, Policy, CreatePolicyInput } from '../domain/interfaces.js';
export declare class PrismaPolicyRepository extends BaseRepository implements PolicyRepository {
    constructor();
    findCurrentByChild(childId: string): Promise<Policy | null>;
    findById(id: string): Promise<Policy | null>;
    create(data: CreatePolicyInput): Promise<Policy>;
    updateWithOptimisticLock(id: string, expectedVersion: number, data: {
        status?: string;
    }): Promise<Policy>;
    private mapToDomain;
}
