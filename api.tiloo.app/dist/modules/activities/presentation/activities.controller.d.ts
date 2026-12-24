import { ActivitiesService } from '../application/activities.service.js';
import { ActivityDto, CreateActivityDto } from './dtos/activities.dto.js';
export declare class ActivitiesController {
    private readonly activitiesService;
    constructor(activitiesService: ActivitiesService);
    listByChild(childId: string): Promise<ActivityDto[]>;
    listByDevice(deviceId: string): Promise<ActivityDto[]>;
    create(dto: CreateActivityDto): Promise<ActivityDto>;
    private toDto;
}
