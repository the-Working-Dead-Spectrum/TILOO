import { vi } from 'vitest';
import { FirebaseAuthGuard } from './firebase-auth.guard.js';
import { FirebaseAdminService } from './firebase-admin.service.js';
import type { UserRepository } from '../domain/interfaces.js';
import type { SessionRepository } from '../domain/interfaces.js';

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

const mockSessionRepository = {
  findAllByUser: vi.fn(),
  findActiveByUser: vi.fn(),
};

describe('FirebaseAuthGuard', () => {
  let guard: FirebaseAuthGuard;
  let userRepository: typeof mockUserRepository;
  let sessionRepository: typeof mockSessionRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    guard = new FirebaseAuthGuard(
      mockFirebaseAdmin as unknown as FirebaseAdminService,
      mockUserRepository as unknown as UserRepository,
      mockSessionRepository as unknown as SessionRepository,
    );
    userRepository = mockUserRepository;
    sessionRepository = mockSessionRepository;
  });

  const buildRequest = (user: any) => ({
    headers: { authorization: 'Bearer valid-token' },
    user,
    switchToHttp: () => ({
      getRequest: () => ({ headers: { authorization: 'Bearer valid-token' }, user }),
    }),
  } as any);

  describe('canActivate', () => {
    it('should allow access when the user has active sessions', async () => {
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
        mfaEnabled: false,
        mfaSecret: undefined,
        familyId: 'fam-1',
      });
      sessionRepository.findAllByUser.mockResolvedValue([
        { id: 'session-1', guardianId: 'user-1', revokedAt: null },
      ]);
      sessionRepository.findActiveByUser.mockResolvedValue([
        { id: 'session-1', guardianId: 'user-1', revokedAt: null },
      ]);

      const result = await guard.canActivate({
        switchToHttp: () => ({ getRequest: () => req }),
      } as any);

      expect(result).toBe(true);
    });

    it('should allow access when the user has no sessions yet', async () => {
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
        mfaEnabled: false,
        mfaSecret: undefined,
        familyId: 'fam-1',
      });
      sessionRepository.findAllByUser.mockResolvedValue([]);

      const result = await guard.canActivate({
        switchToHttp: () => ({ getRequest: () => req }),
      } as any);

      expect(result).toBe(true);
      expect(sessionRepository.findActiveByUser).not.toHaveBeenCalled();
    });

    it('should deny access when all sessions are revoked (S2-02)', async () => {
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
        mfaEnabled: false,
        mfaSecret: undefined,
        familyId: 'fam-1',
      });
      sessionRepository.findAllByUser.mockResolvedValue([
        { id: 'session-1', guardianId: 'user-1', revokedAt: new Date() },
      ]);
      sessionRepository.findActiveByUser.mockResolvedValue([]);

      await expect(
        guard.canActivate({
          switchToHttp: () => ({ getRequest: () => req }),
        } as any),
      ).rejects.toMatchObject({
        status: 403,
        code: 'NO_ACTIVE_SESSION',
      });
    });
  });
});
