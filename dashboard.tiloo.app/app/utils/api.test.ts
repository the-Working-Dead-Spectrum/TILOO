import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setIdToken, getIdToken, ApiError, authApi, dashboardApi } from '~/utils/api';

// useRuntimeConfig is resolved via the #app alias -> mocks/nuxt-app.ts
const fetchSpy = vi.spyOn(globalThis, 'fetch');

function mockJsonResponse(body: unknown, status = 200, statusText = 'OK') {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

beforeEach(() => {
  fetchSpy.mockClear();
  fetchSpy.mockResolvedValue(mockJsonResponse({}));
  setIdToken(null);
});

afterEach(() => {
  fetchSpy.mockReset();
});

describe('setIdToken / getIdToken', () => {
  it('stores and returns the token, then clears it', () => {
    setIdToken('test-id-token');
    expect(getIdToken()).toBe('test-id-token');
    setIdToken(null);
    expect(getIdToken()).toBeNull();
  });
});

describe('Bearer token injection', () => {
  it('injects Authorization header when a token is set', async () => {
    setIdToken('test-id-token');
    fetchSpy.mockResolvedValue(mockJsonResponse({ user: { id: 'u1' } }));

    await authApi.sync({
      firebaseUid: 'firebase-uid',
      email: 'parent@example.com',
      emailVerified: true,
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toContain('/auth/sync');
    expect(init?.headers).toMatchObject({
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-id-token',
    });
  });

  it('does not inject Authorization header when no token is set', async () => {
    setIdToken(null);
    fetchSpy.mockResolvedValue(mockJsonResponse({}));

    await dashboardApi.getAllKPIs();

    const [, init] = fetchSpy.mock.calls[0];
    expect(init?.headers?.Authorization).toBeUndefined();
  });
});

describe('ApiError handling', () => {
  it('throws an ApiError carrying status, code and detail on error response', async () => {
    setIdToken(null);
    fetchSpy.mockResolvedValue(
      mockJsonResponse(
        {
          type: 'https://api.tiloo.app/errors/account-locked',
          title: 'Error',
          status: 403,
          detail: 'Trop de tentatives de connexion.',
          code: 'ACCOUNT_LOCKED',
        },
        403
      )
    );

    await expect(
      authApi.sync({
        firebaseUid: 'firebase-uid',
        email: 'parent@example.com',
        emailVerified: true,
      })
    ).rejects.toMatchObject({
      status: 403,
      code: 'ACCOUNT_LOCKED',
      message: 'Trop de tentatives de connexion.',
    });
  });

  it('the thrown error is an instance of ApiError', async () => {
    setIdToken(null);
    fetchSpy.mockResolvedValue(
      mockJsonResponse({ detail: 'Unexpected error', status: 500, code: 'UNKNOWN' }, 500)
    );

    try {
      await authApi.sync({
        firebaseUid: 'firebase-uid',
        email: 'parent@example.com',
        emailVerified: true,
      });
      throw new Error('expected apiRequest to throw');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.name).toBe('ApiError');
      expect(err.status).toBe(500);
      expect(err.message).toBe('Unexpected error');
    }
  });

  it('returns parsed JSON on successful response', async () => {
    setIdToken(null);
    const kpis = [{ indicator: 'screen-time', value: 120, masked: false, periodeCalcul: 'day', dateDerniereActualisation: '2026-01-01' }];
    fetchSpy.mockResolvedValue(mockJsonResponse(kpis));

    const data = await dashboardApi.getAllKPIs();
    expect(data).toEqual(kpis);
  });
});
