// Types générés à partir de l'OpenAPI du backend (api.tiloo.app)
// Cf. api.tiloo.app/api_guideline.md

export interface GuardianDto {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  guardian: GuardianDto;
}

export interface SyncFirebaseInput {
  firebaseUid: string;
  email: string;
  emailVerified?: boolean;
}

export interface SyncFirebaseOutput {
  user: {
    id: string;
    email: string;
    firebaseUid: string;
    status: string;
    mfaEnabled: boolean;
  };
  isNewUser: boolean;
}

export interface RegisterDto {
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface ErrorResponse {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  traceId?: string;
}

export interface ChildDto {
  id: string;
  pseudonym: string;
  avatar?: string;
  ageBand: string;
  language: string;
  profileCode?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PolicyDto {
  id: string;
  childId: string;
  familyId: string;
  version: number;
  status: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeviceDto {
  id: string;
  name: string;
  deviceToken: string;
  isActive: boolean;
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppRuleDto {
  id: string;
  childId: string;
  appName: string;
  packageName?: string;
  state: string;
  dailyLimit?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeGrantDto {
  id: string;
  childId: string;
  grantedBy: string;
  minutes: number;
  expiresAt: Date;
  isUsed: boolean;
  createdAt: Date;
}

export interface UsageSessionDto {
  id: string;
  childId: string;
  deviceId: string;
  appName?: string;
  startAt: Date;
  endAt?: Date;
  duration: number;
  createdAt: Date;
}

export interface CommandDto {
  id: string;
  deviceId: string;
  type: string;
  status: string;
  result?: string;
  expiresAt: Date;
  policyVersion?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SyncEventDto {
  id: string;
  deviceId: string;
  type: string;
  occurredAt: Date;
  schemaVersion: string;
  payload: any;
  processedAt?: Date;
  createdAt: Date;
}

export interface ActivityDto {
  id: string;
  childId: string;
  deviceId: string;
  type: string;
  occurredAt: Date;
  payload: any;
  createdAt: Date;
}

export interface NotificationDto {
  id: string;
  guardianId?: string;
  deviceId?: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: Date;
}

export interface ContentDto {
  id: string;
  title: string;
  description?: string;
  category: string;
  ageBand: string;
  language: string;
  url: string;
  rightsProof?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditEntryDto {
  id: string;
  familyId?: string;
  guardianId?: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: any;
  createdAt: Date;
}

export interface FamilyDto {
  id: string;
  name?: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}
