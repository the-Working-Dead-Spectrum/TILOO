export declare class AuditEntryDto {
    id: string;
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
    createdAt: Date;
}
export declare class AuditFilterDto {
    familyId?: string;
    guardianId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
}
export declare class CreateAuditEntryDto {
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
}
