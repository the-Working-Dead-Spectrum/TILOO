import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { ChildRepository, Child, CreateChildInput, UpdateChildInput } from '../domain/interfaces.js';
export declare class PrismaChildRepository extends BaseRepository implements ChildRepository {
    constructor();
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
    private mapToDomain;
}
