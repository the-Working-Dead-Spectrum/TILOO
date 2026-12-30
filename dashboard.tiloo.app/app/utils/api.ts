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
  SupportTicketDetailDto,
  CreateTicketMessageDto,
  ServiceAnnouncementDto,
  AuditFilterDto,
  AdminSessionDto,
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
let mfaProof: string | null = null;
let mfaProofExpiresAt: number | null = null;
let tokenProvider: (() => Promise<string | undefined>) | null = null;

export function setTokenProvider(provider: () => Promise<string | undefined>) {
  tokenProvider = provider;
}

interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  allowEmptyResponse?: boolean;
}

export function setIdToken(token: string | null) {
  idToken = token;
}

export function getIdToken(): string | null {
  return idToken;
}

export function setMfaProof(proof: string | null, expiresAt?: string) {
  const parsedExpiry = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  mfaProof = proof && Number.isFinite(parsedExpiry) ? proof : null;
  mfaProofExpiresAt = mfaProof ? parsedExpiry : null;
  if (typeof window !== 'undefined') {
    if (mfaProof && mfaProofExpiresAt) {
      sessionStorage.setItem('mfa_proof', mfaProof);
      sessionStorage.setItem('mfa_proof_expires_at', String(mfaProofExpiresAt));
    } else {
      sessionStorage.removeItem('mfa_proof');
      sessionStorage.removeItem('mfa_proof_expires_at');
    }
  }
}

export function getMfaProof(): string | null {
  if (typeof window !== 'undefined' && !mfaProof) {
    mfaProof = sessionStorage.getItem('mfa_proof');
    const storedExpiry = sessionStorage.getItem('mfa_proof_expires_at');
    mfaProofExpiresAt = storedExpiry ? Number(storedExpiry) : null;
  }
  if (
    mfaProof &&
    (mfaProofExpiresAt === null || !Number.isFinite(mfaProofExpiresAt) || mfaProofExpiresAt <= Date.now())
  ) {
    setMfaProof(null);
  }
  return mfaProof;
}

async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { base, version } = getApiConfig();
  const { params, allowEmptyResponse, ...requestOptions } = options;
  const url = new URL(`${base}/api/${version}${path}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const headers = new Headers(requestOptions.headers);
  if (requestOptions.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Firebase renouvelle le jeton s'il a expiré
  const freshToken = await tokenProvider?.();
  if (freshToken) idToken = freshToken;

  // Inject Firebase ID Token as Bearer for authenticated endpoints
  if (idToken) {
    headers.set('Authorization', `Bearer ${idToken}`);
  }
  const proof = getMfaProof();
  if (proof) headers.set('X-MFA-Proof', proof);

  const response = await fetch(url, {
    ...requestOptions,
    headers
  });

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

    if (errorData.code === 'MFA_PROOF_REQUIRED') {
      setMfaProof(null);
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/dashbord')) {
        const redirect = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
        window.location.assign(`/mfa-verification?redirect=${redirect}`);
      }
    }

    throw new ApiError(
      errorData.detail || 'Une erreur est survenue.',
      errorData.status,
      errorData.code,
      errorData.traceId
    );
  }

  const responseText = await response.text();
  if (!responseText) {
    if (allowEmptyResponse || response.status === 204 || response.status === 205) {
      return undefined as T;
    }
    throw new ApiError(
      'Le serveur a renvoyé une réponse vide inattendue.',
      response.status,
      'EMPTY_RESPONSE',
    );
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new ApiError(
      'Le serveur a renvoyé une réponse JSON invalide.',
      response.status,
      'INVALID_RESPONSE',
    );
  }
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
  publishEducationContent: (contentId: string) => apiRequest<EducationContentDto>(`/admin/education/${encodeURIComponent(contentId)}/publish`, { method: 'POST' }),
  withdrawEducationContent: (contentId: string) => apiRequest<EducationContentDto>(`/admin/education/${encodeURIComponent(contentId)}/withdraw`, { method: 'POST' }),

  // Familles
  searchFamilies: (search: string) => apiRequest<FamilyDto[]>('/admin/families', { method: 'GET', params: { search: search.trim() || undefined } }),
  suspendFamily: (familyId: string) => apiRequest<void>(`/admin/families/${encodeURIComponent(familyId)}/suspend`, { method: 'PATCH', body: JSON.stringify({ motif: 'Suspension administrateur' }), allowEmptyResponse: true }),
  reactivateFamily: (familyId: string) => apiRequest<void>(`/admin/families/${encodeURIComponent(familyId)}/reactivate`, { method: 'PATCH', body: JSON.stringify({ motif: 'Réactivation administrateur' }), allowEmptyResponse: true }),

  // Sites
  getSites: () => apiRequest<SiteDto[]>('/admin/sites'),

  // Support
  getSupportTickets: () => apiRequest<SupportTicketDto[]>('/admin/support/tickets'),

  // Équipe
  getTeamMembers: () => apiRequest<TeamMemberDto[]>('/admin/team'),
  inviteTeamMember: (dto: { email: string; roles: string[] }) => apiRequest<TeamMemberDto>('/admin/team/invitations', { method: 'POST', body: JSON.stringify(dto) }),
  deactivateTeamMember: (memberId: string) => apiRequest<void>(`/admin/team/${encodeURIComponent(memberId)}/deactivate`, { method: 'PATCH', allowEmptyResponse: true }),
  reactivateTeamMember: (memberId: string) => apiRequest<void>(`/admin/team/${encodeURIComponent(memberId)}/reactivate`, { method: 'PATCH', allowEmptyResponse: true }),
  getAdminSessions: () => apiRequest<AdminSessionDto[]>('/admin/sessions'),
  revokeAdminSession: (sessionId: string) => apiRequest<void>(`/admin/sessions/${encodeURIComponent(sessionId)}/revoke`, { method: 'DELETE', allowEmptyResponse: true }),

  // Familles — appareil
  revokeDevice: (familyId: string, deviceId: string) => apiRequest<void>(`/admin/families/${encodeURIComponent(familyId)}/devices/${encodeURIComponent(deviceId)}/revoke`, { method: 'DELETE', allowEmptyResponse: true }),

  // Familles — accès motivé
  requestFamilyAccess: (dto: { familyId: string; motif: string; numeroDemande?: string }) => apiRequest<{ accessGranted: boolean; expiresAt: string }>('/admin/families/access-request', { method: 'POST', body: JSON.stringify(dto) }),

  // Conformité — actions sur les demandes
  processComplianceRequest: (requestId: string, dto: { action: 'traiter' | 'rejeter' | 'effacer' | 'exporter'; notes?: string }) => apiRequest<void>(`/admin/compliance/requests/${encodeURIComponent(requestId)}/process`, { method: 'POST', body: JSON.stringify(dto) }),
  getComplianceRequestDetail: (requestId: string) => apiRequest<{ id: string; type: string; requesterEmail: string; status: string; identityVerified: boolean; createdAt: string; treatedAt?: string; treatedBy?: string; notes?: string; exportUrl?: string }>(`/admin/compliance/requests/${encodeURIComponent(requestId)}`),

  // Éducation — aperçu et retrait urgent
  previewEducationContent: (contentId: string) => apiRequest<{ previewUrl: string; expiresAt: string }>(`/admin/education/${encodeURIComponent(contentId)}/preview`, { method: 'POST' }),
  withdrawEducationContentUrgent: (contentId: string, motif: string) => apiRequest<EducationContentDto>(`/admin/education/${encodeURIComponent(contentId)}/withdraw-urgent`, { method: 'POST', body: JSON.stringify({ motif }) }),

  // Support — ticket détail et réponse
  getSupportTicketDetail: (ticketId: string) => apiRequest<SupportTicketDetailDto>(`/admin/support/tickets/${encodeURIComponent(ticketId)}`),
  createTicketMessage: (dto: CreateTicketMessageDto) => apiRequest<SupportMessageDto>('/admin/support/messages', { method: 'POST', body: JSON.stringify(dto) }),
  updateTicketStatus: (ticketId: string, status: string) => apiRequest<SupportTicketDto>(`/admin/support/tickets/${encodeURIComponent(ticketId)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Annonces de service
  getServiceAnnouncements: () => apiRequest<ServiceAnnouncementDto[]>('/admin/announcements'),
  createServiceAnnouncement: (dto: { title: string; message: string; expiresAt?: string; targetRoles?: string[] }) => apiRequest<ServiceAnnouncementDto>('/admin/announcements', { method: 'POST', body: JSON.stringify(dto) }),
  deleteServiceAnnouncement: (announcementId: string) => apiRequest<void>(`/admin/announcements/${encodeURIComponent(announcementId)}`, { method: 'DELETE', allowEmptyResponse: true }),

  // Audit — avec filtres
  getAuditLogsFiltered: (filters: AuditFilterDto) => apiRequest<{ id: string; action: string; auteurEmail: string; cible: string; createdAt: string; ip?: string }[]>('/admin/audit', { params: filters }),
};

export const authApi = {
  // Synchroniser l'utilisateur Firebase avec TILOO (remplace login)
  sync: (dto: {
    firebaseUid: string;
    email: string;
    emailVerified?: boolean;
  }) =>
    apiRequest<{
      user: { id: string; email: string; status: string };
      isNewUser: boolean;
    }>('/auth/admin/sync', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  profile: () =>
    apiRequest<{
      id: string;
      email: string;
      familyId?: string;
      status: string;
      mfaEnabled: boolean;
      roles: string[];
    }>('/auth/profile'),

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
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST', allowEmptyResponse: true }),

  // MFA
  mfaSetup: () => apiRequest<{ qrCodeUrl: string; secret: string }>('/admin/mfa/setup', { method: 'POST' }),
  mfaVerify: (dto: { token: string }) => apiRequest<{ valid: boolean; proof?: string; expiresAt?: string }>('/admin/mfa/verify', { method: 'POST', body: JSON.stringify(dto) }),
  mfaEnable: (dto: { token: string }) => apiRequest<{ mfaEnabled: boolean; proof: string; expiresAt: string }>('/admin/mfa/enable', { method: 'POST', body: JSON.stringify(dto) }),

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
      method: 'DELETE',
      allowEmptyResponse: true
    })
};

export { ApiError };
