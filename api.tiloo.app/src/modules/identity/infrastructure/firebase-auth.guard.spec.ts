import { vi } from 'vitest';
import { FirebaseAuthGuard } from './firebase-auth.guard.js';
import { FirebaseAdminService } from './firebase-admin.service.js';
import type { UserRepository } from '../domain/interfaces.js';

const mockFirebaseAdmin = {
  verifyIdToken: vi.fn(async (_token: string) => ({
    uid: 'fb-uid-1',
    email: 'parent@example.com',
    email_verified: true,
  })),
};

const mockUserRepository = {
  findByFirebaseUid: vi.fn(),
  linkFirebaseUid: vi.fn(),
};

describe('FirebaseAuthGuard', () => {
  let guard: FirebaseAuthGuard;
  let userRepository: typeof mockUserRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    guard = new FirebaseAuthGuard(
      mockFirebaseAdmin as unknown as FirebaseAdminService,
      mockUserRepository as unknown as UserRepository,
    );
    userRepository = mockUserRepository;
  });

  const buildRequest = (user: any) => ({
    headers: { authorization: 'Bearer valid-token' },
    user,
    switchToHttp: () => ({
      getRequest: () => ({ headers: { authorization: 'Bearer valid-token' }, user }),
    }),
  } as any);

  describe('canActivate', () => {
    it('should allow access for an active linked Firebase user', async () => {
      const req = buildRequest({ firebaseUid: 'fb-uid-1', email: 'parent@example.com' });

      mockFirebaseAdmin.verifyIdToken.mockResolvedValue({
        uid: 'fb-uid-1',
        email: 'parent@example.com',
        email_verified: true,
      });
      userRepository.findByFirebaseUid.mockResolvedValue({
        id: 'user-1',
        firebaseUid: 'fb-uid-1',
        email: 'parent@example.com',
        status: 'active',
        accountType: 'parent',
        mfaEnabled: false,
        mfaSecret: undefined,
        familyId: 'fam-1',
      });
      const result = await guard.canActivate({
        switchToHttp: () => ({ getRequest: () => req }),
      } as any);

      expect(result).toBe(true);
    });

    it('should reject Firebase tokens that have been revoked', async () => {
      const req = buildRequest({ firebaseUid: 'fb-uid-1', email: 'parent@example.com' });
      mockFirebaseAdmin.verifyIdToken.mockRejectedValue(new Error('Token revoked'));

      await expect(
        guard.canActivate({
          switchToHttp: () => ({ getRequest: () => req }),
        } as any),
      ).rejects.toMatchObject({
        status: 401,
        code: 'TOKEN_INVALID',
      });
    });
  });
});
