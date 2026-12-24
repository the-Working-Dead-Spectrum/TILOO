export interface AuditRepository {
    findAll(filters: AuditFilter): Promise<AuditEntry[]>;
    create(data: CreateAuditEntryInput): Promise<AuditEntry>;
    countByAction(action: string): Promise<number>;
}
export interface AuditEntry {
    id: string;
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
    createdAt: Date;
}
export interface AuditFilter {
    familyId?: string;
    guardianId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
}
export interface CreateAuditEntryInput {
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
}
