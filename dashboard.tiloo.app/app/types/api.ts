// Types générés à partir de l'OpenAPI du backend (api.tiloo.app)
// Cf. api_administration.md — le backend est le seul décideur des données affichées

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
