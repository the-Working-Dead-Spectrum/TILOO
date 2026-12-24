import type { AuditRepository, AuditEntry, AuditFilter, CreateAuditEntryInput } from '../domain/interfaces.js';
export declare class AuditService {
    private readonly auditRepository;
    constructor(auditRepository: AuditRepository);
    findAll(filters: AuditFilter): Promise<AuditEntry[]>;
    create(data: CreateAuditEntryInput): Promise<AuditEntry>;
    countByAction(action: string): Promise<number>;
}
