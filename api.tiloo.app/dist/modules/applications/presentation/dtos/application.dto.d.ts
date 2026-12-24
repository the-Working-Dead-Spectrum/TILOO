export declare class AppRuleDto {
    id: string;
    childId: string;
    appName: string;
    packageName?: string;
    state: string;
    dailyLimit?: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateAppRuleDto {
    childId: string;
    policyId: string;
    appName: string;
    packageName?: string;
    state?: string;
    dailyLimit?: number;
}
export declare class UpdateAppRuleDto {
    appName?: string;
    packageName?: string;
    state?: string;
    dailyLimit?: number;
}
export declare class InstalledAppDto {
    id: string;
    deviceId: string;
    appName: string;
    packageName: string;
    isLaunchable: boolean;
    firstSeenAt: Date;
    lastSeenAt: Date;
}
export declare class UpsertInstalledAppDto {
    deviceId: string;
    appName: string;
    packageName: string;
    isLaunchable?: boolean;
}
