import { vi } from 'vitest';
import { MfaController } from './mfa.controller.js';
import { MfaService } from '../application/mfa.service.js';
import type { UserRepository } from '../../identity/domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

const authenticatedUser = {
  sub: 'user-1',
  firebaseUid: 'fb-uid-1',
  email: 'parent@example.com',
  emailVerified: true,
  role: 'user',
  familyId: 'fam-1',
  type: 'firebase',
};

const mockMfaService = {
  generateSecret: vi.fn(() => 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'),
  generateToken: vi.fn(() => '123456'),
  verifyToken: vi.fn(() => true),
  generateQrCodeUrl: vi.fn((email: string, secret: string) =>
    `otpauth://totp/TILOO:${email}?secret=${secret}&issuer=TILOO`,
  ),
};

const mockUserRepository = {
  update: vi.fn(async ({ data }: { data: any }) => ({
    id: 'user-1',
    ...data,
  })),
};

describe('MfaController', () => {
  let controller: MfaController;
  let mfaService: typeof mockMfaService;
  let userRepository: typeof mockUserRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new MfaController(
      mockMfaService as unknown as MfaService,
      mockUserRepository as unknown as UserRepository,
    );
    mfaService = mockMfaService;
    userRepository = mockUserRepository;
  });

  describe('setup', () => {
    it('should generate secret and QR code from the authenticated user, not the body', async () => {
      const req = { user: authenticatedUser } as AuthenticatedRequest;

      const result = await controller.setup(req);

      expect(mfaService.generateSecret).toHaveBeenCalled();
      expect(mfaService.generateQrCodeUrl).toHaveBeenCalledWith(
        'parent@example.com',
        'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      );
      expect(result.secret).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
      expect(result.qrCodeUrl).toContain('otpauth://totp/');
      // The verification token must NOT be returned.
      expect((result as { verificationToken?: string }).verificationToken).toBeUndefined();
      // The secret must be persisted as pending on the user record.
      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { mfaSecret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ' },
      });
    });

    it('should not accept email from the request body', async () => {
      const req = { user: authenticatedUser } as AuthenticatedRequest;

      // Calling setup with no body argument at all (email comes from req.user)
      const result = await controller.setup(req);

      expect(result.qrCodeUrl).toContain('parent@example.com');
      expect(result.qrCodeUrl).not.toContain('attacker@example.com');
    });
  });

  describe('verify', () => {
    it('should verify a TOTP token against the provided secret', async () => {
      mfaService.verifyToken.mockReturnValueOnce(true);

      const result = await controller.verify({
        token: '123456',
        secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      });

      expect(mfaService.verifyToken).toHaveBeenCalledWith(
        '123456',
        'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      );
      expect(result).toEqual({ valid: true });
    });

    it('should return false for an invalid token', async () => {
      mfaService.verifyToken.mockReturnValueOnce(false);

      const result = await controller.verify({
        token: '000000',
        secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      });

      expect(result).toEqual({ valid: false });
    });
  });

  describe('enable', () => {
    it('should enable MFA on the authenticated user (not a body userId)', async () => {
      const req = { user: authenticatedUser } as AuthenticatedRequest;

      const result = await controller.enable(req, {
        secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
        token: '123456',
      });

      expect(mfaService.verifyToken).toHaveBeenCalledWith(
        '123456',
        'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      );
      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { mfaEnabled: true, mfaSecret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ' },
      });
      expect(result).toEqual({ mfaEnabled: true });
    });

    it('should reject an invalid token', async () => {
      mfaService.verifyToken.mockReturnValueOnce(false);
      const req = { user: authenticatedUser } as AuthenticatedRequest;

      await expect(
        controller.enable(req, {
          secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
          token: '000000',
        }),
      ).rejects.toMatchObject({
        status: 400,
        code: 'INVALID_TOKEN',
      });
    });
  });

  describe('disable', () => {
    it('should disable MFA and clear the secret on the authenticated user', async () => {
      const req = { user: authenticatedUser } as AuthenticatedRequest;

      const result = await controller.disable(req);

      expect(userRepository.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { mfaEnabled: false, mfaSecret: null },
      });
      expect(result).toEqual({ mfaEnabled: false });
    });
  });
});
