import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { TimeGrantRepository, TimeGrant, CreateTimeGrantInput, UpdateTimeGrantInput } from '../domain/interfaces.js';
import type { UsageSessionRepository, UsageSession, CreateUsageSessionInput, UpdateUsageSessionInput } from '../domain/interfaces.js';

@Injectable()
export class ScreenTimeService {
  constructor(
    @Inject('TimeGrantRepository') private readonly timeGrantRepository: TimeGrantRepository,
    @Inject('UsageSessionRepository') private readonly usageSessionRepository: UsageSessionRepository,
  ) {}

  async listGrantsByChild(childId: string): Promise<TimeGrant[]> {
    return this.timeGrantRepository.findByChild(childId);
  }

  async createGrant(data: CreateTimeGrantInput): Promise<TimeGrant> {
    return this.timeGrantRepository.create(data);
  }

  async updateGrant(id: string, data: UpdateTimeGrantInput): Promise<TimeGrant> {
    const existing = await this.timeGrantRepository.findByChild('');
    if (!existing.find(g => g.id === id)) {
      throw new NotFoundException('Time grant not found');
    }
    return this.timeGrantRepository.update({ where: { id }, data });
  }

  async deleteGrant(id: string): Promise<void> {
    await this.timeGrantRepository.delete(id);
  }

  async listSessionsByChild(childId: string): Promise<UsageSession[]> {
    return this.usageSessionRepository.findByChild(childId);
  }

  async listSessionsByDevice(deviceId: string): Promise<UsageSession[]> {
    return this.usageSessionRepository.findByDevice(deviceId);
  }

  async createSession(data: CreateUsageSessionInput): Promise<UsageSession> {
    return this.usageSessionRepository.create(data);
  }

  async updateSession(id: string, data: UpdateUsageSessionInput): Promise<UsageSession> {
    return this.usageSessionRepository.update({ where: { id }, data });
  }
}
