import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { TimeGrantRepository, TimeGrant, CreateTimeGrantInput, UpdateTimeGrantInput, UsageSessionRepository, UsageSession, CreateUsageSessionInput, UpdateUsageSessionInput } from '../domain/interfaces.js';
export declare class PrismaTimeGrantRepository extends BaseRepository implements TimeGrantRepository {
    constructor();
    findByChild(childId: string): Promise<TimeGrant[]>;
    create(data: CreateTimeGrantInput): Promise<TimeGrant>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateTimeGrantInput;
    }): Promise<TimeGrant>;
    delete(id: string): Promise<void>;
    private mapToDomain;
}
export declare class PrismaUsageSessionRepository extends BaseRepository implements UsageSessionRepository {
    constructor();
    findByChild(childId: string): Promise<UsageSession[]>;
    findByDevice(deviceId: string): Promise<UsageSession[]>;
    create(data: CreateUsageSessionInput): Promise<UsageSession>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateUsageSessionInput;
    }): Promise<UsageSession>;
    private mapToDomain;
}
