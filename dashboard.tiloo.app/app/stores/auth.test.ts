import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuthStore } from '~/stores/auth';
import { authApi, setIdToken, getIdToken, setMfaProof, ApiError } from '~/utils/api';
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';

// --- Module mocks (hoisted by vitest) ---
vi.mock('~/utils/api', () => ({
  authApi: { sync: vi.fn(), profile: vi.fn(), logout: vi.fn() },
  setIdToken: vi.fn(),
  setMfaProof: vi.fn(),
  getIdToken: vi.fn(() => null),
  ApiError: class ApiError extends Error {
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
  },
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  GoogleAuthProvider: vi.fn(),
  signOut: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('~/plugins/firebase.client', () => ({
  getFirebaseApp: vi.fn(() => ({})),
}));

// --- localStorage shim (Node environment does not provide it) ---
const localStorageStore: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => localStorageStore[key] ?? null),
  setItem: vi.fn((key: string, value: string) => {
    localStorageStore[key] = value;
  }),
  removeItem: vi.fn((key: string) => {
    delete localStorageStore[key];
  }),
  clear: vi.fn(() => {
    Object.keys(localStorageStore).forEach((key) => delete localStorageStore[key]);
  }),
};

beforeEach(() => {
  setActivePinia(createPinia());
  Object.keys(localStorageStore).forEach((key) => delete localStorageStore[key]);
  globalThis.localStorage = localStorageMock;
  vi.clearAllMocks();
});

describe('useAuthStore', () => {
  const firebaseUser = (email: string, idToken: string) => ({
    uid: 'firebase-uid',
    email,
    emailVerified: true,
    getIdToken: vi.fn().mockResolvedValue(idToken),
  });

  it('setTokens and setGuardian update state and getters', () => {
    const store = useAuthStore();
    store.setTokens({ accessToken: 'at', refreshToken: 'rt' });
    expect(store.accessToken).toBe('at');
    expect(store.refreshToken).toBe('rt');

    store.setGuardian({ id: 'u1', email: 'parent@example.com', role: 'user', isActive: true });
    expect(store.guardianEmail).toBe('parent@example.com');
    expect(store.guardianRole).toBe('user');
    expect(store.guardianId).toBe('u1');
    expect(store.isAuthenticated).toBe(true);
  });

  it('clear resets state, calls setIdToken(null) and removes id_token from localStorage', () => {
    const store = useAuthStore();
    store.setTokens({ accessToken: 'at', refreshToken: 'rt' });
    store.setGuardian({ id: 'u1', email: 'parent@example.com', role: 'user', isActive: true });

    store.clear();

    expect(store.accessToken).toBeNull();
    expect(store.refreshToken).toBeNull();
    expect(store.guardian).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(store.error).toBeNull();
    expect(setIdToken).toHaveBeenCalledWith(null);
    expect(setMfaProof).toHaveBeenCalledWith(null);
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('id_token');
  });

  it('login success: persists token, syncs profile, sets guardian', async () => {
    signInWithEmailAndPassword.mockResolvedValue({ user: firebaseUser('parent@example.com', 'firebase-id-token') });
    (authApi.sync as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { id: 'u1', email: 'parent@example.com', role: 'user', status: 'active', mfaEnabled: false },
      isNewUser: false,
    });
    (authApi.profile as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 'u1', email: 'parent@example.com', status: 'active', mfaEnabled: false, roles: ['user'],
    });

    const store = useAuthStore();
    const response = await store.login('parent@example.com', 'password');

    expect(getAuth).toHaveBeenCalled();
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      'parent@example.com',
      'password'
    );
    // Token is persisted via the api util + localStorage (not via setTokens in login)
    expect(setIdToken).toHaveBeenCalledWith('firebase-id-token');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('id_token', 'firebase-id-token');
    expect(authApi.sync).toHaveBeenCalledWith({
      firebaseUid: 'firebase-uid',
      email: 'parent@example.com',
      emailVerified: true,
    });
    expect(store.isAuthenticated).toBe(true);
    expect(store.guardianEmail).toBe('parent@example.com');
    expect(store.guardianRole).toBe('user');
    expect(store.error).toBeNull();
    expect(store.isLoading).toBe(false);
    expect(response.isNewUser).toBe(false);
  });

  it('login with 401 ApiError sets the wrong-credentials message', async () => {
    const error = new ApiError('bad credentials', 401, 'INVALID_CREDENTIALS');
    signInWithEmailAndPassword.mockRejectedValue(error);

    const store = useAuthStore();
    await expect(store.login('parent@example.com', 'wrong')).rejects.toMatchObject({ status: 401 });

    expect(store.error).toBe('E-mail ou mot de passe incorrect.');
    expect(store.isLoading).toBe(false);
  });

  it('loginWithGoogle success', async () => {
    signInWithPopup.mockResolvedValue({ user: firebaseUser('google@example.com', 'google-id-token') });
    (authApi.sync as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { id: 'u2', email: 'google@example.com', role: 'user', status: 'active', mfaEnabled: false },
      isNewUser: true,
    });
    (authApi.profile as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 'u2', email: 'google@example.com', status: 'active', mfaEnabled: false, roles: ['user'],
    });

    const store = useAuthStore();
    const response = await store.loginWithGoogle();

    expect(signInWithPopup).toHaveBeenCalledWith(expect.anything(), expect.any(GoogleAuthProvider));
    expect(setIdToken).toHaveBeenCalledWith('google-id-token');
    expect(store.isAuthenticated).toBe(true);
    expect(store.guardianEmail).toBe('google@example.com');
    expect(response.isNewUser).toBe(true);
    expect(store.isLoading).toBe(false);
  });

  it('refresh without stored token throws', async () => {
    (getIdToken as ReturnType<typeof vi.fn>).mockReturnValue(null);

    const store = useAuthStore();
    await expect(store.refresh()).rejects.toThrow('Aucun token d\'authentification disponible');
    expect(store.isAuthenticated).toBe(false);
  });

  it('refresh success rotates the token', async () => {
    (getIdToken as ReturnType<typeof vi.fn>).mockReturnValue('stored-token');
    const firebaseUserMock = { currentUser: { getIdToken: vi.fn().mockResolvedValue('new-id-token') } };
    (getAuth as ReturnType<typeof vi.fn>).mockReturnValue(firebaseUserMock);

    const store = useAuthStore();
    const response = await store.refresh();

    expect(getIdToken).toHaveBeenCalled();
    expect(setIdToken).toHaveBeenCalledWith('new-id-token');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('id_token', 'new-id-token');
    expect(store.accessToken).toBe('new-id-token');
    expect(store.refreshToken).toBe('new-id-token');
    expect(response).toEqual({ accessToken: 'new-id-token', refreshToken: 'new-id-token' });
  });
});
