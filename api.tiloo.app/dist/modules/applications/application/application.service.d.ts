import type { AppRuleRepository, AppRule, CreateAppRuleInput, UpdateAppRuleInput, InstalledAppRepository, InstalledApp, UpsertInstalledAppInput } from '../domain/interfaces.js';
export declare class ApplicationService {
    private readonly appRuleRepository;
    private readonly installedAppRepository;
    constructor(appRuleRepository: AppRuleRepository, installedAppRepository: InstalledAppRepository);
    listByChild(childId: string): Promise<AppRule[]>;
    createAppRule(data: CreateAppRuleInput): Promise<AppRule>;
    updateAppRule(id: string, data: UpdateAppRuleInput): Promise<AppRule>;
    deleteAppRule(id: string): Promise<void>;
    listInstalledApps(deviceId: string): Promise<InstalledApp[]>;
    upsertInstalledApp(data: UpsertInstalledAppInput): Promise<InstalledApp>;
}
