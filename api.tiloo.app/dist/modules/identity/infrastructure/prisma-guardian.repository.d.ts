import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { GuardianRepository, Guardian, CreateGuardianInput, UpdateGuardianInput } from '../domain/interfaces.js';
export declare class PrismaGuardianRepository extends BaseRepository implements GuardianRepository {
    constructor();
    findByEmail(email: string): Promise<Guardian | null>;
    findById(id: string): Promise<Guardian | null>;
    create(data: CreateGuardianInput): Promise<Guardian>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateGuardianInput;
    }): Promise<Guardian>;
    incrementFailedAttempts(id: string): Promise<void>;
    resetFailedAttempts(id: string): Promise<void>;
    private mapToDomain;
}
