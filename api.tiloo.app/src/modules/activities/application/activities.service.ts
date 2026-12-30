import { Injectable, Inject } from '@nestjs/common';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';

@Injectable()
export class ActivitiesService {
  constructor(
    @Inject('ActivityRepository') private readonly activityRepository: ActivityRepository,
  ) {}

  async listByChild(childId: string, familyId: string): Promise<Activity[]> {
    return this.activityRepository.findByChild(childId, familyId);
  }

  async listByDevice(deviceId: string, familyId: string): Promise<Activity[]> {
    return this.activityRepository.findByDevice(deviceId, familyId);
  }

  async create(data: CreateActivityInput & { familyId?: string }): Promise<Activity> {
    return this.activityRepository.create(data);
  }
}
