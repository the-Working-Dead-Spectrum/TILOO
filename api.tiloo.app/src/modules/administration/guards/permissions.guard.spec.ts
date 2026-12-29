import { vi } from 'vitest';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard.js';
import { AdminPermissionService } from '../application/admin-permission.service.js';
import { MfaProofService } from '../application/mfa-proof.service.js';
import { REQUIRE_PERMISSION, REQUIRE_MFA } from './permissions.guard.js';
import type { AdminPermission } from '../common/permissions.js';

const mockPermissionService = {
  hasPermission: vi.fn(async (_userId: string, _permission: AdminPermission) => true),
  hasPermissionFromRoles: vi.fn(() => true),
  getUserPermissions: vi.fn(async () => ['content:read']),
};

const mockMfaProofService = { verify: vi.fn(async () => false) };

const mockReflector = {
  get: vi.fn(),
};

const buildContext = (overrides: {
  permission?: AdminPermission;
  mfa?: boolean;
  user: any;
  handlerMeta?: Record<string, unknown>;
  classMeta?: Record<string, unknown>;
  proof?: string;
  request?: { user?: any; headers: Record<string, string>; adminAccess?: boolean };
}): ExecutionContext => {
  const handlerMeta = overrides.handlerMeta ?? {};
  const classMeta = overrides.classMeta ?? {};
  const handlerContext = {};
  const classContext = {};
  const request = overrides.request ?? {
    user: overrides.user,
    headers: overrides.proof ? { 'x-mfa-proof': overrides.proof } : {},
  };

  mockReflector.get.mockImplementation((key: string, context: any) => {
    if (context === handlerContext) {
      return handlerMeta[key];
    }
    return classMeta[key];
  });

  return {
    getHandler: () => handlerContext,
    getClass: () => classContext,
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
};

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;
  let permissionService: typeof mockPermissionService;

  beforeEach(() => {
    vi.clearAllMocks();
    mockPermissionService.hasPermission.mockResolvedValue(true);
    mockMfaProofService.verify.mockResolvedValue(false);
    guard = new PermissionsGuard(
      mockPermissionService as unknown as AdminPermissionService,
      mockReflector as unknown as Reflector,
      mockMfaProofService as unknown as MfaProofService,
    );
    permissionService = mockPermissionService;
  });

  describe('canActivate', () => {
    it('should return true when no permission or MFA is required', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com' },
        handlerMeta: {},
        classMeta: {},
      });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(permissionService.hasPermission).not.toHaveBeenCalled();
    });

    it('should return true when the user has the required permission', async () => {
      const request = {
        user: { sub: 'user-1', email: 'admin@example.com' },
        headers: {},
      };
      const context = buildContext({
        user: request.user,
        request,
        handlerMeta: { [REQUIRE_PERMISSION]: 'content:read' },
        classMeta: {},
      });
      permissionService.hasPermission.mockResolvedValue(true);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(permissionService.hasPermission).toHaveBeenCalledWith('user-1', 'content:read');
      expect(request.adminAccess).toBe(true);
    });

    it('should return 403 (not 500) when the user lacks the required permission (M-08)', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'editor@example.com' },
        handlerMeta: { [REQUIRE_PERMISSION]: 'team:invite' },
        classMeta: {},
      });
      permissionService.hasPermission.mockResolvedValue(false);

      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'INSUFFICIENT_PERMISSIONS',
      });
    });

    it('does not grant RLS admin access when the permission check fails', async () => {
      const request = {
        user: { sub: 'user-1', email: 'editor@example.com' },
        headers: {},
      };
      const context = buildContext({
        user: request.user,
        request,
        handlerMeta: { [REQUIRE_PERMISSION]: 'team:invite' },
        classMeta: {},
      });
      permissionService.hasPermission.mockResolvedValue(false);

      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'INSUFFICIENT_PERMISSIONS',
      });
      expect(request.adminAccess).toBeUndefined();
    });

    it('should return 403 when the user is not authenticated', async () => {
      const context = buildContext({
        user: undefined,
        handlerMeta: { [REQUIRE_PERMISSION]: 'content:read' },
        classMeta: {},
      });

      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'USER_NOT_AUTHENTICATED',
      });
    });

    it('should return 403 when MFA is required but not enabled', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com', mfaEnabled: false },
        handlerMeta: {},
        classMeta: { [REQUIRE_MFA]: true },
        proof: 'valid-proof',
      });
      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'MFA_REQUIRED',
      });
    });

    it('should return true when MFA is required and enabled', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com', mfaEnabled: true },
        handlerMeta: {},
        classMeta: { [REQUIRE_MFA]: true },
        proof: 'valid-proof',
      });
      mockMfaProofService.verify.mockResolvedValue(true);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(mockMfaProofService.verify).toHaveBeenCalledWith('valid-proof', 'user-1');
    });

    it('should require a valid short-lived MFA proof for enabled users', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com', mfaEnabled: true },
        handlerMeta: { [REQUIRE_PERMISSION]: 'content:read' },
        classMeta: {},
        proof: 'valid-proof',
      });
      mockMfaProofService.verify.mockResolvedValue(false);

      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'MFA_PROOF_REQUIRED',
      });
    });
  });
});
