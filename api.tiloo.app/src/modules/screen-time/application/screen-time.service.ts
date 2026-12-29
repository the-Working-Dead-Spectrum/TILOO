import { Injectable, Inject } from '@nestjs/common';
import type { TimeGrantRepository, TimeGrant, CreateTimeGrantInput, UpdateTimeGrantInput } from '../domain/interfaces.js';
import type { UsageSessionRepository, UsageSession, CreateUsageSessionInput, UpdateUsageSessionInput } from '../domain/interfaces.js';

@Injectable()
export class ScreenTimeService {
  constructor(
    @Inject('TimeGrantRepository') private readonly timeGrantRepository: TimeGrantRepository,
    @Inject('UsageSessionRepository') private readonly usageSessionRepository: UsageSessionRepository,
  ) {}

  async listGrantsByChild(childId: string, familyId: string): Promise<TimeGrant[]> {
    return this.timeGrantRepository.findByChild(childId, familyId);
  }

  async createGrant(data: CreateTimeGrantInput, familyId: string): Promise<TimeGrant> {
    return this.timeGrantRepository.create(data, familyId);
  }

  async updateGrant(id: string, data: UpdateTimeGrantInput, familyId: string): Promise<TimeGrant> {
    return this.timeGrantRepository.update(id, data, familyId);
  }

  async deleteGrant(id: string, familyId: string): Promise<void> {
    await this.timeGrantRepository.delete(id, familyId);
  }

  async listSessionsByChild(childId: string, familyId: string): Promise<UsageSession[]> {
    return this.usageSessionRepository.findByChild(childId, familyId);
  }

  async listSessionsByDevice(deviceId: string, familyId: string): Promise<UsageSession[]> {
    return this.usageSessionRepository.findByDevice(deviceId, familyId);
  }

  async createSession(data: CreateUsageSessionInput, familyId: string): Promise<UsageSession> {
    return this.usageSessionRepository.create(data, familyId);
  }

  async updateSession(id: string, data: UpdateUsageSessionInput): Promise<UsageSession> {
    return this.usageSessionRepository.update({ where: { id }, data });
  }
}
