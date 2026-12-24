export declare class FamilyDto {
    id: string;
    name?: string;
    timezone: string;
    isSuspended: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class AdminFamilyFilterDto {
    search?: string;
    isSuspended?: boolean;
}
export declare class AuditLogDto {
    id: string;
    familyId?: string;
    guardianId?: string;
    action: string;
    entity?: string;
    entityId?: string;
    details?: any;
    createdAt: Date;
}
export declare class AdminAuditFilterDto {
    familyId?: string;
    guardianId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
}
