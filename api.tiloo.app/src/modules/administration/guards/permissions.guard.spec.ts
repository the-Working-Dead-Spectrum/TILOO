import { vi } from 'vitest';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard.js';
import { AdminPermissionService } from '../application/admin-permission.service.js';
import { REQUIRE_PERMISSION, REQUIRE_MFA } from './permissions.guard.js';
import type { AdminPermission } from '../common/permissions.js';

const mockPermissionService = {
  hasPermission: vi.fn(async (_userId: string, _permission: AdminPermission) => true),
  hasPermissionFromRoles: vi.fn(() => true),
  getUserPermissions: vi.fn(async () => ['content:read']),
};

const mockUserRepository = {
  findById: vi.fn(async () => ({ id: 'user-1', mfaEnabled: false })),
};

const mockReflector = {
  get: vi.fn(),
};

const buildContext = (overrides: {
  permission?: AdminPermission;
  mfa?: boolean;
  user: any;
  handlerMeta?: Record<string, unknown>;
  classMeta?: Record<string, unknown>;
}): ExecutionContext => {
  const handlerMeta = overrides.handlerMeta ?? {};
  const classMeta = overrides.classMeta ?? {};
  const handlerContext = {};
  const classContext = {};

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
      getRequest: () => ({
        user: overrides.user,
        headers: {},
      }),
    }),
  } as unknown as ExecutionContext;
};

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;
  let permissionService: typeof mockPermissionService;

  beforeEach(() => {
    vi.clearAllMocks();
    guard = new PermissionsGuard(
      mockPermissionService as unknown as AdminPermissionService,
      mockReflector as unknown as Reflector,
      mockUserRepository as any,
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
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com' },
        handlerMeta: { [REQUIRE_PERMISSION]: 'content:read' },
        classMeta: {},
      });
      permissionService.hasPermission.mockResolvedValue(true);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(permissionService.hasPermission).toHaveBeenCalledWith('user-1', 'content:read');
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
        user: { sub: 'user-1', email: 'admin@example.com' },
        handlerMeta: {},
        classMeta: { [REQUIRE_MFA]: true },
      });
      mockUserRepository.findById.mockResolvedValue({ id: 'user-1', mfaEnabled: false });

      await expect(guard.canActivate(context)).rejects.toMatchObject({
        status: 403,
        code: 'MFA_REQUIRED',
      });
    });

    it('should return true when MFA is required and enabled', async () => {
      const context = buildContext({
        user: { sub: 'user-1', email: 'admin@example.com' },
        handlerMeta: {},
        classMeta: { [REQUIRE_MFA]: true },
      });
      mockUserRepository.findById.mockResolvedValue({ id: 'user-1', mfaEnabled: true });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });
  });
});
