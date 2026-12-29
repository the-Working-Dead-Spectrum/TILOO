import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setIdToken, getIdToken, setMfaProof, getMfaProof, ApiError, authApi, dashboardApi } from '~/utils/api';

// useRuntimeConfig is resolved via the #app alias -> mocks/nuxt-app.ts
const fetchSpy = vi.spyOn(globalThis, 'fetch');

function mockJsonResponse(body: unknown, status = 200, statusText = 'OK') {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(JSON.stringify(body)),
  } as unknown as Response;
}

beforeEach(() => {
  fetchSpy.mockClear();
  fetchSpy.mockResolvedValue(mockJsonResponse({}));
  setIdToken(null);
  setMfaProof(null);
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
  it('injects an MFA proof when one is active', async () => {
    setMfaProof('mfa-proof', new Date(Date.now() + 60_000).toISOString());
    await dashboardApi.getAllKPIs();

    const [, init] = fetchSpy.mock.calls[0];
    expect(new Headers(init?.headers).get('X-MFA-Proof')).toBe('mfa-proof');
    expect(getMfaProof()).toBe('mfa-proof');
  });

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
    expect(String(url)).toContain('/auth/sync');
    const headers = new Headers(init?.headers);
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(headers.get('Authorization')).toBe('Bearer test-id-token');
  });

  it('does not inject Authorization header when no token is set', async () => {
    setIdToken(null);
    fetchSpy.mockResolvedValue(mockJsonResponse({}));

    await dashboardApi.getAllKPIs();

    const [, init] = fetchSpy.mock.calls[0];
    expect(new Headers(init?.headers).get('Authorization')).toBeNull();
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

  it('serializes query parameters', async () => {
    await dashboardApi.searchFamilies('parent@example.com');

    const [url] = fetchSpy.mock.calls[0];
    expect(String(url)).toContain('/admin/families?search=parent%40example.com');
  });

  it('handles expected empty responses', async () => {
    fetchSpy.mockResolvedValue({
      ok: true,
      status: 204,
      text: vi.fn().mockResolvedValue(''),
    } as unknown as Response);

    await expect(dashboardApi.suspendFamily('family-1')).resolves.toBeUndefined();
  });
});
