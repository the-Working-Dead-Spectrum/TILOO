// Types générés à partir de l'OpenAPI du backend (api.tiloo.app)
// Cf. api_administration.md — le backend est le seul décideur des données affichées

export interface GuardianDto {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
  mfaEnabled?: boolean;
  roles?: string[];
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  guardian: GuardianDto;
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

// --- Tableau de bord (décision) ---

export interface KpiDto {
  indicator: string;
  value: number;
  masked: boolean;
  periodeCalcul: string;
  dateDerniereActualisation: Date;
}

// --- Tableau de bord (opération) ---

export interface HealthStatusDto {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTimeMs: number;
  lastChecked: Date;
}

export interface SyncStatusDto {
  deviceId: string;
  lastSyncAt: Date;
  pendingEvents: number;
  errors: number;
}

export interface NotificationStatusDto {
  provider: string;
  status: 'healthy' | 'degraded' | 'down';
  lastSentAt?: Date;
}

export interface BackupStatusDto {
  id: string;
  type: 'full' | 'incremental';
  status: 'success' | 'failed' | 'in_progress';
  startedAt: Date;
  completedAt?: Date;
  sizeBytes?: number;
}

export interface RestoreTestDto {
  id: string;
  status: 'success' | 'failed';
  testedAt: Date;
  notes?: string;
}

export interface DeviceVersionDto {
  version: string;
  deviceCount: number;
  isMinimumRequired: boolean;
}

export interface CompatibleDeviceDto {
  model: string;
  osVersion: string;
  supported: boolean;
}

export interface AnnouncementDto {
  id: string;
  title: string;
  message: string;
  publishedAt: Date;
  expiresAt?: Date;
}

// --- Éducation ---

export interface EducationContentDto {
  id: string;
  title: string;
  category: string;
  ageBand: string;
  language: string;
  url: string;
  rightsProof: string;
  status: 'publie' | 'brouillon' | 'relecture' | 'retire';
}

// --- Familles ---

export interface DeviceDto {
  id: string;
  name: string;
  version: string;
}

export interface FamilyDto {
  id: string;
  emailMasked: string;
  accountState: 'active' | 'suspended';
  devices: DeviceDto[];
}

// --- Équipe ---

export interface TeamMemberDto {
  id: string;
  email: string;
  roles: string[];
  isActive: boolean;
  mfaEnabled: boolean;
  lastLoginAt: string | null;
}

// --- Sites ---

export interface SiteDto {
  id: string;
  name: string;
  url: string;
}

// --- Support ---

export interface SupportTicketDto {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  familyId?: string;
}

export interface SupportTicketDetailDto extends SupportTicketDto {
  description: string;
  assigneeId?: string;
  createdById?: string;
  updatedAt: string;
  resolvedAt?: string;
  messages: SupportMessageDto[];
}

export interface SupportMessageDto {
  id: string;
  ticketId: string;
  authorEmail: string;
  authorRole: string;
  content: string;
  createdAt: string;
  internal: boolean;
}

export interface CreateTicketMessageDto {
  ticketId: string;
  content: string;
  internal?: boolean;
}

// --- Annonces de service ---

export interface ServiceAnnouncementDto {
  id: string;
  title: string;
  message: string;
  publishedAt: Date;
  expiresAt?: Date;
  targetRoles?: string[];
}

// --- Audit filtres ---

export interface AuditFilterDto {
  auteur?: string;
  action?: string;
  cible?: string;
  dateFrom?: string;
  dateTo?: string;
}

// --- Appareils ---

export interface DeviceDetailDto {
  id: string;
  name: string;
  version: string;
  familyId?: string;
  lastSyncAt?: string;
  isActive: boolean;
}

// --- Sessions admin ---

export interface AdminSessionDto {
  id: string;
  userId: string;
  email: string;
  ip?: string;
  userAgent?: string;
  createdAt: string;
  lastActivityAt: string;
  isCurrent: boolean;
}
