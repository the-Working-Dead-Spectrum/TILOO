import type { ChildRepository, Child, CreateChildInput, UpdateChildInput } from '../domain/interfaces.js';
export declare class ChildService {
    private readonly childRepository;
    constructor(childRepository: ChildRepository);
    listByFamily(familyId: string): Promise<Child[]>;
    getById(id: string): Promise<Child>;
    create(data: CreateChildInput): Promise<Child>;
    update(id: string, data: UpdateChildInput): Promise<Child>;
    remove(id: string): Promise<void>;
}
