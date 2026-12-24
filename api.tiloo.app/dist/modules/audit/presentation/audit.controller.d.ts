import { AuditService } from '../application/audit.service.js';
import { AuditEntryDto, AuditFilterDto, CreateAuditEntryDto } from './dtos/audit.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    findAll(filter: AuditFilterDto): Promise<AuditEntryDto[]>;
    create(dto: CreateAuditEntryDto, req: AuthenticatedRequest): Promise<AuditEntryDto>;
    private toDto;
}
