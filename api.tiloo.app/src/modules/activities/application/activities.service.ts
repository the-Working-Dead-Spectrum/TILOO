import { Injectable, Inject } from '@nestjs/common';
import type { ActivityRepository, Activity, CreateActivityInput } from '../domain/interfaces.js';

@Injectable()
export class ActivitiesService {
  constructor(
    @Inject('ActivityRepository') private readonly activityRepository: ActivityRepository,
  ) {}

  async listByChild(childId: string): Promise<Activity[]> {
    return this.activityRepository.findByChild(childId);
  }

  async listByDevice(deviceId: string): Promise<Activity[]> {
    return this.activityRepository.findByDevice(deviceId);
  }

  async create(data: CreateActivityInput): Promise<Activity> {
    return this.activityRepository.create(data);
  }
}
