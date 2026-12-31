import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import {
  UserNotFoundException,
  InactiveAccountException,
  EmailNotVerifiedException,
} from '../domain/exceptions.js';
import type { SyncUserDto } from './dto/sync-user.dto.js';

const existingUser = {
  id: 'user-1',
  firebaseUid: 'fb-uid-1',
  email: 'parent@example.com',
  emailVerified: true,
  status: 'active',
  accountType: 'parent',
  mfaEnabled: true,
  mfaSecret: 'SECRET-MFA-MUST-NOT-BE-EXPOSED',
  mfaType: 'totp',
  displayName: 'Parent',
  photoUrl: undefined,
  phoneNumber: undefined,
  familyId: 'fam-1',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-02'),
};

const mockUserRepository = {
  findByFirebaseUid: vi.fn(),
  findByEmail: vi.fn(),
  create: vi.fn(),
  findById: vi.fn(),
  update: vi.fn(),
  createWithFamily: vi.fn(),
  linkFirebaseUid: vi.fn(),
  incrementFailedAttempts: vi.fn(),
  resetFailedAttempts: vi.fn(),
};

const mockAuthProviderRepository = {
  findByUserId: vi.fn(),
  findByProviderAndUid: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
};

const mockSessionRepository = {
  create: vi.fn(),
  findById: vi.fn(),
  revoke: vi.fn(),
  revokeAllForUser: vi.fn(),
  findActiveByUser: vi.fn(),
};

const mockDevicePushTokenRepository = {
  findByUserId: vi.fn(),
  findByFcmToken: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  revoke: vi.fn(),
};

describe('AuthService.syncFirebase', () => {
  let service: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: 'UserRepository', useValue: mockUserRepository },
        { provide: 'AuthProviderRepository', useValue: mockAuthProviderRepository },
        { provide: 'SessionRepository', useValue: mockSessionRepository },
        { provide: 'DevicePushTokenRepository', useValue: mockDevicePushTokenRepository },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('should return the public profile when the Firebase UID is linked, without exposing mfaSecret', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue(existingUser);

    const result = await service.syncFirebase({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: true,
    });

    expect(result.isNewUser).toBe(false);
    expect(result.user.id).toBe('user-1');
    expect(result.user.email).toBe('parent@example.com');
    expect(result.user.emailVerified).toBe(true);
    expect(result.user.status).toBe('active');
    expect(result.user.familyId).toBe('fam-1');

    // Sensitive fields must not be exposed.
    const profile = result.user as unknown as SyncUserDto & { mfaSecret?: string; mfaEnabled?: boolean; role?: string; firebaseUid?: string };
    expect(profile.mfaSecret).toBeUndefined();
    expect(profile.mfaEnabled).toBeUndefined();
    expect(profile.role).toBeUndefined();
    expect(profile.firebaseUid).toBeUndefined();

    expect(mockUserRepository.findByFirebaseUid).toHaveBeenCalledWith('fb-uid-1');
    expect(mockUserRepository.create).not.toHaveBeenCalled();
    expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
  });

  it('should reject a deleted account found by Firebase UID', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue({ ...existingUser, status: 'deleted' });

    await expect(
      service.syncFirebase({ firebaseUid: 'fb-uid-1', email: 'parent@example.com', emailVerified: true }),
    ).rejects.toThrow(UserNotFoundException);
  });

  it('should reject a suspended account found by Firebase UID', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue({ ...existingUser, status: 'suspended' });

    await expect(
      service.syncFirebase({ firebaseUid: 'fb-uid-1', email: 'parent@example.com', emailVerified: true }),
    ).rejects.toThrow(InactiveAccountException);
  });

  it('should create a pending account when email is not verified', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue(null);
    mockUserRepository.findByEmail.mockResolvedValue(null);
    const created = { ...existingUser, id: 'user-new', status: 'pending', emailVerified: false };
    mockUserRepository.create.mockResolvedValue(created);

    const result = await service.syncFirebase({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: false,
    });

    expect(result.isNewUser).toBe(true);
    expect(result.user.status).toBe('pending');
    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('parent@example.com');
    expect(mockUserRepository.create).toHaveBeenCalledWith({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: false,
      status: 'pending',
      accountType: 'parent',
    });
  });

  it('should re-attach by email only when the email is verified, without exposing mfaSecret', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue(null);
    mockUserRepository.findByEmail.mockResolvedValue(existingUser);
    mockUserRepository.linkFirebaseUid.mockResolvedValue({
      ...existingUser,
      firebaseUid: 'fb-uid-new',
    });

    const result = await service.syncFirebase({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: true,
    });

    expect(result.isNewUser).toBe(false);
    expect(result.user.id).toBe('user-1');
    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('parent@example.com');
    expect(mockUserRepository.linkFirebaseUid).toHaveBeenCalledWith('user-1', 'fb-uid-1');
    expect(mockUserRepository.create).not.toHaveBeenCalled();

    const profile = result.user as unknown as SyncUserDto & { mfaSecret?: string; role?: string; firebaseUid?: string };
    expect(profile.mfaSecret).toBeUndefined();
    expect(profile.role).toBeUndefined();
  });

  it('should create a new account from the verified token without assigning any admin role', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue(null);
    mockUserRepository.findByEmail.mockResolvedValue(null);
    const created = { ...existingUser, id: 'user-new' };
    mockUserRepository.create.mockResolvedValue(created);

    const result = await service.syncFirebase({
      firebaseUid: 'fb-uid-1',
      email: 'new-parent@example.com',
      emailVerified: true,
    });

    expect(result.isNewUser).toBe(true);
    expect(result.user.id).toBe('user-new');
    expect(mockUserRepository.create).toHaveBeenCalledWith({
      firebaseUid: 'fb-uid-1',
      email: 'new-parent@example.com',
      emailVerified: true,
      status: 'active',
      accountType: 'parent',
    });

    const profile = result.user as unknown as SyncUserDto & { mfaSecret?: string; role?: string; firebaseUid?: string };
    expect(profile.mfaSecret).toBeUndefined();
    expect(profile.role).toBeUndefined();
  });

  it('should refuse to link an existing account by an unverified email', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue(null);
    mockUserRepository.findByEmail.mockResolvedValue(existingUser);

    await expect(
      service.syncFirebase({ firebaseUid: 'fb-other', email: 'parent@example.com', emailVerified: false }),
    ).rejects.toThrow(EmailNotVerifiedException);
    expect(mockUserRepository.linkFirebaseUid).not.toHaveBeenCalled();
  });

  it('should activate a pending account once the email is verified', async () => {
    mockUserRepository.findByFirebaseUid.mockResolvedValue({ ...existingUser, status: 'pending' });
    mockUserRepository.update.mockResolvedValue(existingUser);

    const result = await service.syncFirebase({
      firebaseUid: 'fb-uid-1',
      email: 'parent@example.com',
      emailVerified: true,
    });

    expect(result.user.status).toBe('active');
    expect(mockUserRepository.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { status: 'active', emailVerified: true },
    });
  });
});
