import { Injectable, Inject } from '@nestjs/common';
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

  async listByChild(childId: string, familyId: string): Promise<AppRule[]> {
    return this.appRuleRepository.findByChild(childId, familyId);
  }

  async createAppRule(data: CreateAppRuleInput, familyId: string): Promise<AppRule> {
    return this.appRuleRepository.create(data, familyId);
  }

  async updateAppRule(id: string, data: UpdateAppRuleInput, familyId: string): Promise<AppRule> {
    return this.appRuleRepository.update(id, data, familyId);
  }

  async deleteAppRule(id: string, familyId: string): Promise<void> {
    await this.appRuleRepository.delete(id, familyId);
  }

  async listInstalledApps(deviceId: string, familyId: string): Promise<InstalledApp[]> {
    return this.installedAppRepository.findByDevice(deviceId, familyId);
  }

  async upsertInstalledApp(data: UpsertInstalledAppInput, familyId: string): Promise<InstalledApp> {
    return this.installedAppRepository.upsert(data, familyId);
  }
}
