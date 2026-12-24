export interface ChildRepository {
    findById(id: string): Promise<Child | null>;
    findByFamily(familyId: string): Promise<Child[]>;
    create(data: CreateChildInput): Promise<Child>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateChildInput;
    }): Promise<Child>;
    delete(id: string): Promise<void>;
}
export interface Child {
    id: string;
    familyId: string;
    pseudonym: string;
    avatar?: string;
    ageBand: string;
    language: string;
    profileCode?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateChildInput {
    familyId: string;
    pseudonym: string;
    avatar?: string;
    ageBand: string;
    language: string;
}
export interface UpdateChildInput {
    pseudonym?: string;
    avatar?: string;
    ageBand?: string;
    language?: string;
    isActive?: boolean;
}
