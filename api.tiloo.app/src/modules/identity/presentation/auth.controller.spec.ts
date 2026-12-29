import { vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from '../application/auth.service.js';
import { FirebaseAdminService } from '../infrastructure/firebase-admin.service.js';
import { SyncFirebaseOutput } from '../application/dto/sync-user.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

const mockAuthService = {
  syncFirebase: vi.fn(),
};

const mockFirebaseAdminService = {
  revokeRefreshTokens: vi.fn(),
};

const mockUserAdminRoleRepository = {
  findRolesByUserId: vi.fn(),
};

const authenticatedUser = {
  sub: 'user-1',
  firebaseUid: 'fb-uid-1',
  email: 'parent@example.com',
  emailVerified: true,
  role: 'user',
  familyId: 'fam-1',
  type: 'firebase',
};

const publicOutput: SyncFirebaseOutput = {
  user: {
    id: 'user-1',
    email: 'parent@example.com',
    emailVerified: true,
    status: 'active',
    displayName: 'Parent',
    familyId: 'fam-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  },
  isNewUser: false,
};

describe('AuthController.syncFirebase', () => {
  let controller: AuthController;
  let authService: typeof mockAuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new AuthController(
      mockAuthService as unknown as AuthService,
      mockFirebaseAdminService as unknown as FirebaseAdminService,
      mockUserAdminRoleRepository,
    );
    authService = mockAuthService;
  });

  it('should extract identity from the token and return the filtered public profile', async () => {
    const req = { user: authenticatedUser } as AuthenticatedRequest;
    authService.syncFirebase.mockResolvedValue(publicOutput);

    const result = await controller.syncFirebase(req, undefined);

    expect(authService.syncFirebase).toHaveBeenCalledWith({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: true,
    });
    expect(result).toEqual(publicOutput);
  });

  it('should reject a body email that differs from the token (403)', async () => {
    const req = { user: authenticatedUser } as AuthenticatedRequest;
    authService.syncFirebase.mockResolvedValue(publicOutput);

    await expect(
      controller.syncFirebase(req, { email: 'attacker@example.com' }),
    ).rejects.toMatchObject({
      status: 403,
      code: 'IDENTITY_MISMATCH',
    });

    // No account must be created or modified.
    expect(authService.syncFirebase).not.toHaveBeenCalled();
  });

  it('should reject a body firebaseUid that differs from the token (403)', async () => {
    const req = { user: authenticatedUser } as AuthenticatedRequest;

    await expect(
      controller.syncFirebase(req, { firebaseUid: 'attacker-uid' }),
    ).rejects.toMatchObject({
      status: 403,
      code: 'IDENTITY_MISMATCH',
    });

    expect(authService.syncFirebase).not.toHaveBeenCalled();
  });

  it('should accept a body that repeats the token identity', async () => {
    const req = { user: authenticatedUser } as AuthenticatedRequest;
    authService.syncFirebase.mockResolvedValue(publicOutput);

    const result = await controller.syncFirebase(req, {
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
    });

    expect(result).toEqual(publicOutput);
    expect(authService.syncFirebase).toHaveBeenCalledWith({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: true,
    });
  });

  it('should throw when no authenticated user is present', async () => {
    const req = {} as AuthenticatedRequest;

    await expect(controller.syncFirebase(req, undefined)).rejects.toThrow(
      Rfc9457Exception,
    );
  });

  it('revokes Firebase refresh tokens on logout', async () => {
    const req = { user: authenticatedUser } as AuthenticatedRequest;

    await controller.logout(req);

    expect(mockFirebaseAdminService.revokeRefreshTokens).toHaveBeenCalledWith('fb-uid-1');
  });
});
