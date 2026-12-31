import { getFirebaseAuth } from '~/plugins/firebase.client';
import type {
  SyncFirebaseInput, SyncFirebaseOutput, ErrorResponse, DashboardDto, ReportDto,
  ChildDto, ChildRequestDto, DeviceDto, TimeGrantDto, AppRuleDto, FamilyDto,
} from '~/types/api';

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code: string, readonly traceId?: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { apiBase, apiVersion } = useRuntimeConfig().public;
  // getIdToken() renews the Firebase token when it is about to expire.
  const token = await getFirebaseAuth().currentUser?.getIdToken();

  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/${apiVersion}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ApiError('Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.', 0, 'NETWORK');
  }

  const text = await response.text();
  if (!response.ok) {
    let error: Partial<ErrorResponse> = {};
    try { error = JSON.parse(text); } catch { /* non JSON error body */ }
    const message = response.status === 429
      ? 'Trop de requêtes. Patientez un instant puis réessayez.'
      : error.detail || 'Une erreur est survenue.';
    throw new ApiError(message, response.status, error.code ?? 'UNKNOWN', error.traceId);
  }
  return (text ? JSON.parse(text) : undefined) as T;
}

const send = <T = void>(method: string, path: string, body?: unknown) =>
  apiRequest<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });

export const authApi = {
  sync: (dto: SyncFirebaseInput) => send<SyncFirebaseOutput>('POST', '/auth/parent/sync', dto),
};

export const parentApi = {
  dashboard: () => apiRequest<DashboardDto>('/parents/dashboard'),
  report: (childId: string, from: string, to: string) =>
    apiRequest<ReportDto>(`/parents/children/${childId}/report?from=${from}&to=${to}`),
  family: () => apiRequest<FamilyDto>('/family'),

  child: (id: string) => apiRequest<ChildDto>(`/children/${id}`),
  createChild: (body: { pseudonym: string; ageBand: string; language: string; dailyLimitMinutes: number }) =>
    send<ChildDto>('POST', '/children', body),
  updateChild: (id: string, body: Partial<Pick<ChildDto, 'pseudonym' | 'ageBand' | 'language' | 'dailyLimitMinutes' | 'isActive'>>) =>
    send<ChildDto>('PATCH', `/children/${id}`, body),

  grants: (childId: string) => apiRequest<TimeGrantDto[]>(`/children/${childId}/screen-time/grants`),
  createGrant: (childId: string, minutes: number, expiresAt: string) =>
    send('POST', `/children/${childId}/screen-time/grants`, { childId, minutes, expiresAt }),
  deleteGrant: (childId: string, grantId: string) => send('DELETE', `/children/${childId}/screen-time/grants/${grantId}`),

  appRules: (childId: string) => apiRequest<AppRuleDto[]>(`/children/${childId}/apps`),
  updateAppRule: (childId: string, ruleId: string, state: string) =>
    send('PATCH', `/children/${childId}/apps/${ruleId}`, { state }),

  requests: () => apiRequest<ChildRequestDto[]>('/requests'),
  decide: (id: string, decision: 'APPROVED' | 'DENIED') => send('PATCH', `/requests/${id}/decision`, { decision }),

  createPairingCode: () => send<{ code: string; expiresAt: string }>('POST', '/devices/pairing-codes'),
  linkDeviceChild: (deviceId: string, childId: string) => send('PUT', `/devices/${deviceId}/children/${childId}`),
  unlinkDeviceChild: (deviceId: string, childId: string) => send('DELETE', `/devices/${deviceId}/children/${childId}`),
  removeDevice: (id: string) => send('DELETE', `/devices/${id}`),
  command: (deviceId: string, type: 'LOCK' | 'UNLOCK') =>
    send('POST', '/commands', { deviceId, type, expiresAt: new Date(Date.now() + 86_400_000).toISOString() }),

  markRead: (id: string) => send('PATCH', `/notifications/${id}/read`),
};
