import type { AdminRepository, Family, AdminFamilyFilter, AuditLogEntry, AdminAuditFilter } from '../domain/interfaces.js';
export declare class AdministrationService {
    private readonly adminRepository;
    constructor(adminRepository: AdminRepository);
    findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]>;
    suspendFamily(familyId: string): Promise<void>;
    findAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]>;
}
