import type {
  KpiDto,
  HealthStatusDto,
  SyncStatusDto,
  NotificationStatusDto,
  BackupStatusDto,
  RestoreTestDto,
  DeviceVersionDto,
  CompatibleDeviceDto,
  ErrorResponse,
  EducationContentDto,
  FamilyDto,
  TeamMemberDto,
  SiteDto,
  SupportTicketDto,
} from '~/types/api';

import { useRuntimeConfig } from '#app';

class ApiError extends Error {
  status: number;
  code: string;
  traceId?: string;

  constructor(message: string, status: number, code: string, traceId?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.traceId = traceId;
  }
}

function getApiConfig(): { base: string; version: string } {
  const runtimeConfig = useRuntimeConfig();
  return {
    base: String(runtimeConfig.public.apiBase),
    version: String(runtimeConfig.public.apiVersion)
  };
}

let idToken: string | null = null;

export function setIdToken(token: string | null) {
  idToken = token;
}

export function getIdToken(): string | null {
  return idToken;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { base, version } = getApiConfig();
  const url = `${base}/api/${version}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };

  // Inject Firebase ID Token as Bearer for authenticated endpoints
  if (idToken) {
    headers['Authorization'] = `Bearer ${idToken}`;
  }

  const response = await fetch(url, {
    headers,
    ...options
  });

  console.log(response);

  if (!response.ok) {
    let errorData: ErrorResponse = {
      type: 'https://api.tiloo.app/errors/unknown',
      title: 'Error',
      status: response.status,
      detail: 'Une erreur est survenue.',
      code: 'UNKNOWN'
    };

    try {
      errorData = await response.json();
    } catch {
      // Ignore parsing errors
    }

    throw new ApiError(
      errorData.detail || 'Une erreur est survenue.',
      errorData.status,
      errorData.code,
      errorData.traceId
    );
  }

  return response.json() as Promise<T>;
}

export const dashboardApi = {
  // KPI (décision)
  getAllKPIs: () => apiRequest<KpiDto[]>('/admin/dashboard/kpis'),
  getKPI: (indicator: string) => apiRequest<KpiDto>(`/admin/dashboard/kpis/${encodeURIComponent(indicator)}`),

  // Opérations
  getHealthStatus: () => apiRequest<HealthStatusDto[]>('/admin/operations/health'),
  getSyncStatus: () => apiRequest<SyncStatusDto[]>('/admin/operations/sync'),
  getNotificationStatus: () => apiRequest<NotificationStatusDto[]>('/admin/operations/notifications'),
  getBackups: () => apiRequest<BackupStatusDto[]>('/admin/operations/backups'),
  getRestoreTests: () => apiRequest<RestoreTestDto[]>('/admin/operations/restore-tests'),
  getDeviceVersions: () => apiRequest<DeviceVersionDto[]>('/admin/operations/versions'),
  getCompatibleDevices: () => apiRequest<CompatibleDeviceDto[]>('/admin/operations/compatible-devices'),

  // Audit
  getAuditLogs: () => apiRequest<{ id: string; action: string; auteurEmail: string; cible: string; createdAt: string; ip?: string }[]>('/admin/audit'),

  // Conformité
  getComplianceRequests: () => apiRequest<{ id: string; type: string; requesterEmail: string; status: string; identityVerified: boolean; createdAt: string }[]>('/admin/compliance/requests'),

  // Éducation
  getEducationContents: () => apiRequest<EducationContentDto[]>('/admin/education'),
  createEducationContent: (dto: EducationContentDto) => apiRequest<EducationContentDto>('/admin/education', { method: 'POST', body: JSON.stringify(dto) }),
  publishEducationContent: (contentId: string) => apiRequest<EducationContentDto>(`/admin/education/${encodeURIComponent(contentId)}/publish`, { method: 'POST', body: JSON.stringify({ rightsProof: '' }) }),
  withdrawEducationContent: (contentId: string) => apiRequest<EducationContentDto>(`/admin/education/${encodeURIComponent(contentId)}/withdraw`, { method: 'POST' }),

  // Familles
  searchFamilies: (search: string) => apiRequest<FamilyDto[]>('/admin/families/search', { method: 'GET', params: { search } }),
  suspendFamily: (familyId: string) => apiRequest<FamilyDto>(`/admin/families/${encodeURIComponent(familyId)}/suspend`, { method: 'PATCH', body: JSON.stringify({ motif: 'Suspension administrateur' }) }),
  reactivateFamily: (familyId: string) => apiRequest<FamilyDto>(`/admin/families/${encodeURIComponent(familyId)}/reactivate`, { method: 'PATCH', body: JSON.stringify({ motif: 'Réactivation administrateur' }) }),

  // Sites
  getSites: () => apiRequest<SiteDto[]>('/admin/sites'),

  // Support
  getSupportTickets: () => apiRequest<SupportTicketDto[]>('/admin/support/tickets'),

  // Équipe
  getTeamMembers: () => apiRequest<TeamMemberDto[]>('/admin/team'),
  inviteTeamMember: (dto: { email: string; roles: string[] }) => apiRequest<TeamMemberDto>('/admin/team/invitations', { method: 'POST', body: JSON.stringify(dto) }),
  deactivateTeamMember: (memberId: string) => apiRequest<TeamMemberDto>(`/admin/team/${encodeURIComponent(memberId)}/deactivate`, { method: 'PATCH' }),
  reactivateTeamMember: (memberId: string) => apiRequest<TeamMemberDto>(`/admin/team/${encodeURIComponent(memberId)}/reactivate`, { method: 'PATCH' }),
};

export const authApi = {
  // Synchroniser l'utilisateur Firebase avec TILOO (remplace login)
  sync: (dto: {
    firebaseUid: string;
    email: string;
    emailVerified?: boolean;
  }) =>
    apiRequest<{
      user: { id: string; email: string; firebaseUid: string; status: string; mfaEnabled: boolean };
      isNewUser: boolean;
    }>('/auth/sync', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  // Récupérer les fournisseurs d'authentification associés
  getProviders: () =>
    apiRequest<{ userId: string; provider: string; providerUid: string; email?: string; linkedAt: string }[]>(
      '/auth/providers',
      { method: 'GET' }
    ),

  // Lier un fournisseur d'authentification
  linkProvider: (dto: {
    provider: 'password' | 'google.com';
    providerUid: string;
    email?: string;
  }) =>
    apiRequest<{ userId: string; provider: string; providerUid: string }>(
      '/auth/providers/link',
      { method: 'POST', body: JSON.stringify(dto) }
    ),

  // Dissocier un fournisseur
  unlinkProvider: (provider: 'password' | 'google.com') =>
    apiRequest<void>(`/auth/providers/${provider}`, { method: 'DELETE' }),

  // Déconnexion (révoquer les sessions)
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),

  // MFA
  mfaSetup: (dto: { email: string }) => apiRequest<{ qrCodeUrl: string; secret: string }>('/admin/mfa/setup', { method: 'POST', body: JSON.stringify(dto) }),
  mfaEnable: (dto: { userId: string; secret: string; token: string }) => apiRequest<{ success: boolean }>('/admin/mfa/enable', { method: 'POST', body: JSON.stringify(dto) }),

  // Enregistrer un token FCM
  registerPushToken: (dto: {
    fcmToken: string;
    platform: 'android' | 'ios' | 'web';
    deviceId?: string;
  }) =>
    apiRequest<void>('/devices/push-tokens', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  // Révoquer un token FCM
  revokePushToken: (fcmToken: string) =>
    apiRequest<void>(`/devices/push-tokens/${encodeURIComponent(fcmToken)}`, {
      method: 'DELETE'
    })
};

export { ApiError };
