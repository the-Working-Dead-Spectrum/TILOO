import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { AdminRepository, Family, AdminFamilyFilter, AuditLogEntry, AdminAuditFilter } from '../domain/interfaces.js';
export declare class PrismaAdminRepository extends BaseRepository implements AdminRepository {
    constructor();
    findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]>;
    suspendFamily(familyId: string): Promise<void>;
    findAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]>;
    private mapToFamily;
    private mapToAuditLog;
}
