import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type {
  AppRuleRepository,
  AppRule,
  CreateAppRuleInput,
  UpdateAppRuleInput,
  InstalledAppRepository,
  InstalledApp,
  UpsertInstalledAppInput,
} from '../domain/interfaces.js';

@Injectable()
export class ApplicationService {
  constructor(
    @Inject('AppRuleRepository') private readonly appRuleRepository: AppRuleRepository,
    @Inject('InstalledAppRepository') private readonly installedAppRepository: InstalledAppRepository,
  ) {}

  async listByChild(childId: string): Promise<AppRule[]> {
    return this.appRuleRepository.findByChild(childId);
  }

  async createAppRule(data: CreateAppRuleInput): Promise<AppRule> {
    return this.appRuleRepository.create(data);
  }

  async updateAppRule(id: string, data: UpdateAppRuleInput): Promise<AppRule> {
    const existing = await this.appRuleRepository.findByChild('');
    if (!existing.find(r => r.id === id)) {
      throw new NotFoundException('App rule not found');
    }
    return this.appRuleRepository.update({ where: { id }, data });
  }

  async deleteAppRule(id: string): Promise<void> {
    await this.appRuleRepository.delete(id);
  }

  async listInstalledApps(deviceId: string): Promise<InstalledApp[]> {
    return this.installedAppRepository.findByDevice(deviceId);
  }

  async upsertInstalledApp(data: UpsertInstalledAppInput): Promise<InstalledApp> {
    return this.installedAppRepository.upsert(data);
  }
}
