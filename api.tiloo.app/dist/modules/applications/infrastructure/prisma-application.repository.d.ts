import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { AppRuleRepository, AppRule, CreateAppRuleInput, UpdateAppRuleInput, InstalledAppRepository, InstalledApp, CreateInstalledAppInput, UpsertInstalledAppInput } from '../domain/interfaces.js';
export declare class PrismaAppRuleRepository extends BaseRepository implements AppRuleRepository {
    constructor();
    findByChild(childId: string): Promise<AppRule[]>;
    findByDevice(deviceId: string): Promise<AppRule[]>;
    create(data: CreateAppRuleInput): Promise<AppRule>;
    createInstalledApp(data: CreateInstalledAppInput): Promise<InstalledApp>;
    upsert(data: UpsertInstalledAppInput): Promise<InstalledApp>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateAppRuleInput;
    }): Promise<AppRule>;
    delete(id: string): Promise<void>;
    private mapToDomain;
}
export declare class PrismaInstalledAppRepository extends BaseRepository implements InstalledAppRepository {
    constructor();
    findByDevice(deviceId: string): Promise<InstalledApp[]>;
    create(data: CreateInstalledAppInput): Promise<InstalledApp>;
    upsert(data: UpsertInstalledAppInput): Promise<InstalledApp>;
    private mapToDomain;
}
