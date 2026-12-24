import type { TimeGrantRepository, TimeGrant, CreateTimeGrantInput, UpdateTimeGrantInput } from '../domain/interfaces.js';
import type { UsageSessionRepository, UsageSession, CreateUsageSessionInput, UpdateUsageSessionInput } from '../domain/interfaces.js';
export declare class ScreenTimeService {
    private readonly timeGrantRepository;
    private readonly usageSessionRepository;
    constructor(timeGrantRepository: TimeGrantRepository, usageSessionRepository: UsageSessionRepository);
    listGrantsByChild(childId: string): Promise<TimeGrant[]>;
    createGrant(data: CreateTimeGrantInput): Promise<TimeGrant>;
    updateGrant(id: string, data: UpdateTimeGrantInput): Promise<TimeGrant>;
    deleteGrant(id: string): Promise<void>;
    listSessionsByChild(childId: string): Promise<UsageSession[]>;
    listSessionsByDevice(deviceId: string): Promise<UsageSession[]>;
    createSession(data: CreateUsageSessionInput): Promise<UsageSession>;
    updateSession(id: string, data: UpdateUsageSessionInput): Promise<UsageSession>;
}
