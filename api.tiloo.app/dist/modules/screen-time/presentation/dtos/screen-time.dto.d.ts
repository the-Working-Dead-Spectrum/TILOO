export declare class TimeGrantDto {
    id: string;
    childId: string;
    grantedBy: string;
    minutes: number;
    expiresAt: Date;
    isUsed: boolean;
    createdAt: Date;
}
export declare class CreateTimeGrantDto {
    childId: string;
    grantedBy: string;
    minutes: number;
    expiresAt: Date;
}
export declare class UpdateTimeGrantDto {
    minutes?: number;
    expiresAt?: Date;
    isUsed?: boolean;
}
export declare class UsageSessionDto {
    id: string;
    childId: string;
    deviceId: string;
    appName?: string;
    startAt: Date;
    endAt?: Date;
    duration: number;
    createdAt: Date;
}
export declare class CreateUsageSessionDto {
    childId: string;
    deviceId: string;
    appName?: string;
    startAt: Date;
    endAt?: Date;
    duration: number;
}
export declare class UpdateUsageSessionDto {
    endAt?: Date;
    duration?: number;
}
