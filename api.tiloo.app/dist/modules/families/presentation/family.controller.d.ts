import { FamilyService } from '../application/family.service.js';
import { FamilyDto, UpdateFamilyDto } from './dtos/family.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class FamilyController {
    private readonly familyService;
    constructor(familyService: FamilyService);
    getCurrent(req: AuthenticatedRequest): Promise<FamilyDto>;
    update(req: AuthenticatedRequest, dto: UpdateFamilyDto): Promise<FamilyDto>;
}
