export interface AdminRepository {
    findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]>;
    suspendFamily(familyId: string): Promise<void>;
    findAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]>;
}
export interface Family {
    id: string;
    name?: string;
    timezone: string;
    isSuspended: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface AdminFamilyFilter {
    search?: string;
    isSuspended?: boolean;
}
export interface AuditLogEntry {
    id: string;
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
    createdAt: Date;
}
export interface AdminAuditFilter {
    familyId?: string;
    guardianId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
}
