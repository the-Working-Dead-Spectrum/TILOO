import { ScreenTimeService } from '../application/screen-time.service.js';
import { TimeGrantDto, CreateTimeGrantDto, UpdateTimeGrantDto, UsageSessionDto, CreateUsageSessionDto } from './dtos/screen-time.dto.js';
export declare class ScreenTimeController {
    private readonly screenTimeService;
    constructor(screenTimeService: ScreenTimeService);
    listGrants(childId: string): Promise<TimeGrantDto[]>;
    createGrant(childId: string, dto: CreateTimeGrantDto): Promise<TimeGrantDto>;
    updateGrant(grantId: string, dto: UpdateTimeGrantDto): Promise<TimeGrantDto>;
    deleteGrant(grantId: string): Promise<void>;
    listSessions(childId: string): Promise<UsageSessionDto[]>;
    createSession(dto: CreateUsageSessionDto): Promise<UsageSessionDto>;
    private toGrantDto;
    private toSessionDto;
}
