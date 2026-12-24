import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { FamilyRepository, Family, CreateFamilyInput, UpdateFamilyInput } from '../domain/interfaces.js';
export declare class PrismaFamilyRepository extends BaseRepository implements FamilyRepository {
    constructor();
    findById(id: string): Promise<Family | null>;
    findByGuardian(guardianId: string): Promise<Family | null>;
    create(data: CreateFamilyInput): Promise<Family>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateFamilyInput;
    }): Promise<Family>;
    private mapToDomain;
}
