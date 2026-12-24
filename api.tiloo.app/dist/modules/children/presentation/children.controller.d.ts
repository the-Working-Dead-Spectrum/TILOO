import { ChildService } from '../application/child.service.js';
import { ChildDto, CreateChildDto, UpdateChildDto } from './dtos/child.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class ChildrenController {
    private readonly childService;
    constructor(childService: ChildService);
    list(req: AuthenticatedRequest): Promise<ChildDto[]>;
    create(req: AuthenticatedRequest, dto: CreateChildDto): Promise<ChildDto>;
    getById(childId: string): Promise<ChildDto>;
    update(childId: string, dto: UpdateChildDto): Promise<ChildDto>;
    remove(childId: string): Promise<void>;
    private toDto;
}
