export interface TimeGrantRepository {
    findByChild(childId: string): Promise<TimeGrant[]>;
    create(data: CreateTimeGrantInput): Promise<TimeGrant>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateTimeGrantInput;
    }): Promise<TimeGrant>;
    delete(id: string): Promise<void>;
}
export interface TimeGrant {
    id: string;
    childId: string;
    grantedBy: string;
    minutes: number;
    expiresAt: Date;
    isUsed: boolean;
    createdAt: Date;
}
export interface CreateTimeGrantInput {
    childId: string;
    grantedBy: string;
    minutes: number;
    expiresAt: Date;
}
export interface UpdateTimeGrantInput {
    minutes?: number;
    expiresAt?: Date;
    isUsed?: boolean;
}
export interface UsageSessionRepository {
    findByChild(childId: string): Promise<UsageSession[]>;
    findByDevice(deviceId: string): Promise<UsageSession[]>;
    create(data: CreateUsageSessionInput): Promise<UsageSession>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateUsageSessionInput;
    }): Promise<UsageSession>;
}
export interface UsageSession {
    id: string;
    childId: string;
    deviceId: string;
    appName?: string;
    startAt: Date;
    endAt?: Date;
    duration: number;
    createdAt: Date;
}
export interface CreateUsageSessionInput {
    childId: string;
    deviceId: string;
    appName?: string;
    startAt: Date;
    endAt?: Date;
    duration: number;
}
export interface UpdateUsageSessionInput {
    endAt?: Date;
    duration?: number;
}
