import { vi } from 'vitest';
import { MfaService } from '../application/mfa.service.js';

vi.mock('speakeasy', () => {
  const totp = vi.fn(() => '123456') as ReturnType<typeof vi.fn> & { verify: ReturnType<typeof vi.fn> };
  totp.verify = vi.fn(() => true);
  return {
    generateSecret: vi.fn(() => ({
      secret: 'old-secret-field',
      base32: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
    })),
    totp,
  };
});

import * as speakeasy from 'speakeasy';

describe('MfaService', () => {
  let service: MfaService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new MfaService();
  });

  describe('generateSecret', () => {
    it('should return base32, not the legacy secret field', () => {
      const result = service.generateSecret();

      expect(speakeasy.generateSecret).toHaveBeenCalledWith({ length: 20 });
      expect(result).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
      expect(result).not.toBe('old-secret-field');
    });
  });

  describe('generateToken', () => {
    it('should generate a TOTP token with base32 encoding', () => {
      const result = service.generateToken('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');

      expect(speakeasy.totp).toHaveBeenCalledWith({
        secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
        encoding: 'base32',
      });
      expect(result).toBe('123456');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid TOTP token', () => {
      vi.mocked(speakeasy.totp.verify).mockReturnValueOnce(true);

      const result = service.verifyToken('123456', 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');

      expect(speakeasy.totp.verify).toHaveBeenCalledWith({
        secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
        encoding: 'base32',
        token: '123456',
        window: 1,
      });
      expect(result).toBe(true);
    });

    it('should return false for an invalid TOTP token', () => {
      vi.mocked(speakeasy.totp.verify).mockReturnValueOnce(false);

      const result = service.verifyToken('000000', 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');

      expect(result).toBe(false);
    });
  });

  describe('generateQrCodeUrl', () => {
    it('should build an otpauth URL with issuer and email', () => {
      const url = service.generateQrCodeUrl('parent@example.com', 'SECRET123', 'TILOO');

      expect(url).toContain('otpauth://totp/');
      expect(url).toContain('TILOO:parent%40example.com');
      expect(url).toContain('secret=SECRET123');
      expect(url).toContain('issuer=TILOO');
    });
  });
});
