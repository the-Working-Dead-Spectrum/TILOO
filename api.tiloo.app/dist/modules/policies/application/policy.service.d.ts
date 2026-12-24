import type { PolicyRepository, Policy } from '../domain/interfaces.js';
export declare class PolicyService {
    private readonly policyRepository;
    constructor(policyRepository: PolicyRepository);
    getCurrentByChild(childId: string): Promise<Policy>;
    updatePolicy(id: string, expectedVersion: number, data: {
        status?: string;
    }): Promise<Policy>;
}
