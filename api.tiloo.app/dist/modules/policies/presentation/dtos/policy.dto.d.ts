export declare class PolicyDto {
    id: string;
    childId: string;
    familyId: string;
    version: number;
    status: string;
    publishedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare class UpdatePolicyDto {
    status?: string;
}
