export interface TimeGrantRepository {
  findByChild(childId: string, familyId: string): Promise<TimeGrant[]>;
  create(data: CreateTimeGrantInput, familyId: string): Promise<TimeGrant>;
  update(id: string, data: UpdateTimeGrantInput, familyId: string): Promise<TimeGrant>;
  delete(id: string, familyId: string): Promise<void>;
}

export interface TimeGrant {
  id: string;
  childId: string;
  grantedBy: string;
  minutes: number;
  expiresAt: Date;
  isUsed: boolean;
  createdAt: Date;
}

export interface CreateTimeGrantInput {
  childId: string;
  grantedBy: string;
  minutes: number;
  expiresAt: Date;
}

export interface UpdateTimeGrantInput {
  minutes?: number;
  expiresAt?: Date;
  isUsed?: boolean;
}

export interface UsageSessionRepository {
  findByChild(childId: string, familyId: string): Promise<UsageSession[]>;
  findByDevice(deviceId: string, familyId: string): Promise<UsageSession[]>;
  create(data: CreateUsageSessionInput, familyId: string): Promise<UsageSession>;
  update(args: { where: { id: string }; data: UpdateUsageSessionInput }): Promise<UsageSession>;
}

export interface UsageSession {
  id: string;
  childId: string;
  deviceId: string;
  appName?: string;
  startAt: Date;
  endAt?: Date;
  duration: number;
  createdAt: Date;
}

export interface CreateUsageSessionInput {
  childId: string;
  deviceId: string;
  appName?: string;
  startAt: Date;
  endAt?: Date;
  duration: number;
}

export interface UpdateUsageSessionInput {
  endAt?: Date;
  duration?: number;
}
