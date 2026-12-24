import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';
export declare class ActivitiesService {
    private readonly activityRepository;
    constructor(activityRepository: ActivityRepository);
    listByChild(childId: string): Promise<Activity[]>;
    listByDevice(deviceId: string): Promise<Activity[]>;
    create(data: CreateActivityInput): Promise<Activity>;
}
