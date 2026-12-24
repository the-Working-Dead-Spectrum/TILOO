import { ApplicationService } from '../application/application.service.js';
import { AppRuleDto, CreateAppRuleDto, UpdateAppRuleDto, InstalledAppDto, UpsertInstalledAppDto } from './dtos/application.dto.js';
export declare class ApplicationsController {
    private readonly applicationService;
    constructor(applicationService: ApplicationService);
    listByChild(childId: string): Promise<AppRuleDto[]>;
    create(childId: string, dto: CreateAppRuleDto): Promise<AppRuleDto>;
    update(ruleId: string, dto: UpdateAppRuleDto): Promise<AppRuleDto>;
    remove(ruleId: string): Promise<void>;
    private toDto;
}
export declare class DeviceAppsController {
    private readonly applicationService;
    constructor(applicationService: ApplicationService);
    listInstalled(deviceId: string): Promise<InstalledAppDto[]>;
    upsert(deviceId: string, dto: UpsertInstalledAppDto): Promise<InstalledAppDto>;
    private toDto;
}
