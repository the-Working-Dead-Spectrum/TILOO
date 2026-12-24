import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { AuditRepository, AuditEntry, AuditFilter, CreateAuditEntryInput } from '../domain/interfaces.js';
export declare class PrismaAuditRepository extends BaseRepository implements AuditRepository {
    constructor();
    findAll(filters: AuditFilter): Promise<AuditEntry[]>;
    create(data: CreateAuditEntryInput): Promise<AuditEntry>;
    countByAction(action: string): Promise<number>;
    private mapToDomain;
}
