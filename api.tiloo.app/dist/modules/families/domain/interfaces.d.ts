export interface FamilyRepository {
    findById(id: string): Promise<Family | null>;
    findByGuardian(guardianId: string): Promise<Family | null>;
    create(data: CreateFamilyInput): Promise<Family>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateFamilyInput;
    }): Promise<Family>;
}
export interface Family {
    id: string;
    name?: string;
    timezone: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateFamilyInput {
    name?: string;
    timezone: string;
}
export interface UpdateFamilyInput {
    name?: string;
    timezone?: string;
}
