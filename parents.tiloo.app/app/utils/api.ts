import type { SyncFirebaseInput, SyncFirebaseOutput, ErrorResponse } from '~/types/api';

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

export const authApi = {
  // Synchroniser l'utilisateur Firebase avec TILOO (remplace login/register)
  sync: (dto: SyncFirebaseInput) =>
    apiRequest<SyncFirebaseOutput>('/auth/parent/sync', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  profile: () =>
    apiRequest<{
      id: string;
      email: string;
      status: string;
      mfaEnabled: boolean;
      roles: string[];
    }>('/auth/profile'),

  sendParentOtp: () =>
    apiRequest<{ sent: boolean }>('/auth/parent/otp/send', {
      method: 'POST',
      body: '{}',
    }),

  verifyParentOtp: (token: string) =>
    apiRequest<SyncFirebaseOutput>('/auth/parent/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  activateParent: (supabaseAccessToken: string) =>
    apiRequest<SyncFirebaseOutput>('/auth/parent/activate', {
      method: 'POST',
      body: JSON.stringify({ supabaseAccessToken }),
    }),

  // Déconnexion (révoquer les sessions)
  logout: () =>
    apiRequest<void>('/auth/logout', { method: 'POST' }),
};

export { ApiError };
