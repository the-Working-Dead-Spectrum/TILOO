export interface AppRuleRepository {
  findByChild(childId: string, familyId: string): Promise<AppRule[]>;
  findByDevice(deviceId: string, familyId: string): Promise<AppRule[]>;
  create(data: CreateAppRuleInput, familyId: string): Promise<AppRule>;
  update(id: string, data: UpdateAppRuleInput, familyId: string): Promise<AppRule>;
  delete(id: string, familyId: string): Promise<void>;
}

export interface AppRule {
  id: string;
  policyId: string;
  childId: string;
  appName: string;
  packageName?: string;
  state: string;
  dailyLimit?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAppRuleInput {
  policyId: string;
  childId: string;
  appName: string;
  packageName?: string;
  state?: string;
  dailyLimit?: number;
}

export interface UpdateAppRuleInput {
  appName?: string;
  packageName?: string;
  state?: string;
  dailyLimit?: number;
}

export interface InstalledAppRepository {
  findByDevice(deviceId: string, familyId: string): Promise<InstalledApp[]>;
  create(data: CreateInstalledAppInput, familyId: string): Promise<InstalledApp>;
  upsert(data: UpsertInstalledAppInput, familyId: string): Promise<InstalledApp>;
}

export interface InstalledApp {
  id: string;
  deviceId: string;
  appName: string;
  packageName: string;
  isLaunchable: boolean;
  firstSeenAt: Date;
  lastSeenAt: Date;
}

export interface CreateInstalledAppInput {
  deviceId: string;
  appName: string;
  packageName: string;
  isLaunchable?: boolean;
}

export interface UpsertInstalledAppInput {
  deviceId: string;
  appName: string;
  packageName: string;
  isLaunchable?: boolean;
}
