export interface PolicyRepository {
    findCurrentByChild(childId: string): Promise<Policy | null>;
    findById(id: string): Promise<Policy | null>;
    create(data: CreatePolicyInput): Promise<Policy>;
    updateWithOptimisticLock(id: string, expectedVersion: number, data: UpdatePolicyInput): Promise<Policy>;
}
export interface Policy {
    id: string;
    childId: string;
    familyId: string;
    version: number;
    status: string;
    publishedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreatePolicyInput {
    childId: string;
    familyId: string;
    status?: string;
}
export interface UpdatePolicyInput {
    status?: string;
}
