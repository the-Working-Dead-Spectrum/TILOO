import { AdministrationService } from '../application/administration.service.js';
import { FamilyDto, AdminFamilyFilterDto, AuditLogDto, AdminAuditFilterDto } from './dtos/administration.dto.js';
export declare class AdministrationController {
    private readonly administrationService;
    constructor(administrationService: AdministrationService);
    findAllFamilies(filter: AdminFamilyFilterDto): Promise<FamilyDto[]>;
    suspendFamily(familyId: string): Promise<void>;
    findAuditLogs(filter: AdminAuditFilterDto): Promise<AuditLogDto[]>;
    private toFamilyDto;
    private toAuditLogDto;
}
