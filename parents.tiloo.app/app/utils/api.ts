import type { LoginDto, RegisterDto, AuthResponseDto, RefreshTokenDto, ErrorResponse } from '~/types/api';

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

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const { base, version } = getApiConfig();
  const url = `${base}/api/${version}${path}`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined)
    },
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
  login: (dto: LoginDto) =>
    apiRequest<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  register: (dto: RegisterDto) =>
    apiRequest<AuthResponseDto>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  refresh: (dto: RefreshTokenDto) =>
    apiRequest<AuthResponseDto>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify(dto)
    }),

  logout: (dto: RefreshTokenDto) =>
    apiRequest<void>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify(dto)
    })
};

export { ApiError };
