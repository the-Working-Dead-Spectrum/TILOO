export interface AppRuleRepository {
    findByChild(childId: string): Promise<AppRule[]>;
    findByDevice(deviceId: string): Promise<AppRule[]>;
    create(data: CreateAppRuleInput): Promise<AppRule>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateAppRuleInput;
    }): Promise<AppRule>;
    delete(id: string): Promise<void>;
}
export interface AppRule {
    id: string;
    policyId: string;
    childId: string;
    appName: string;
    packageName?: string;
    state: string;
    dailyLimit?: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface CreateAppRuleInput {
    policyId: string;
    childId: string;
    appName: string;
    packageName?: string;
    state?: string;
    dailyLimit?: number;
}
export interface UpdateAppRuleInput {
    appName?: string;
    packageName?: string;
    state?: string;
    dailyLimit?: number;
}
export interface InstalledAppRepository {
    findByDevice(deviceId: string): Promise<InstalledApp[]>;
    create(data: CreateInstalledAppInput): Promise<InstalledApp>;
    upsert(data: UpsertInstalledAppInput): Promise<InstalledApp>;
}
export interface InstalledApp {
    id: string;
    deviceId: string;
    appName: string;
    packageName: string;
    isLaunchable: boolean;
    firstSeenAt: Date;
    lastSeenAt: Date;
}
export interface CreateInstalledAppInput {
    deviceId: string;
    appName: string;
    packageName: string;
    isLaunchable?: boolean;
}
export interface UpsertInstalledAppInput {
    deviceId: string;
    appName: string;
    packageName: string;
    isLaunchable?: boolean;
}
