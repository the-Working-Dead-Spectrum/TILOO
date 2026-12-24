import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';
export declare class PrismaActivityRepository extends BaseRepository implements ActivityRepository {
    constructor();
    findByChild(childId: string): Promise<Activity[]>;
    findByDevice(deviceId: string): Promise<Activity[]>;
    create(data: CreateActivityInput): Promise<Activity>;
    private mapToDomain;
}
